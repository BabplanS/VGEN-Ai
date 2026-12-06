import uuid
from datetime import datetime, timezone
from typing import Literal, Optional
from fastapi import BackgroundTasks, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, select, text
from sqlalchemy.orm import Session

from backend.app.config import get_settings
from backend.app.database import Base, SessionLocal, engine
from backend.app.models import CharacterAssetRecord, CharacterImageRecord, GenerationJob, Project, StoryVersion
from backend.app.schemas import CharacterGenerationRequest, CharacterRefinementRequest, JobCreated, JobRead, ProjectCreate, ProjectRead, StoryEdit, StoryGenerationRequest, StoryRead
from backend.app.services.character_generation import run_character_generation
from backend.app.services.character_image_generation import run_character_image_generation
from backend.app.services.story_generation import run_story_generation

settings = get_settings()
app = FastAPI(title="VGEN API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=list({settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"}),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.on_event("startup")
def create_initial_tables() -> None:
    Base.metadata.create_all(bind=engine)
    character_columns = {column["name"] for column in inspect(engine).get_columns("character_assets")}
    if "is_current" not in character_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE character_assets ADD COLUMN is_current BOOLEAN NOT NULL DEFAULT TRUE"))


def as_project_read(project: Project, latest_story: Optional[StoryVersion] = None) -> ProjectRead:
    with SessionLocal() as session:
        characters = session.scalars(
            select(CharacterAssetRecord).where(
                CharacterAssetRecord.project_id == project.id,
                CharacterAssetRecord.is_current.is_(True),
            ).order_by(CharacterAssetRecord.created_at.asc())
        ).all()
    return ProjectRead(
        id=project.id,
        name=project.name,
        genre=project.genre,
        auto_genre=project.auto_genre,
        visual_style=project.visual_style,
        language=project.language,
        aspect_ratio=project.aspect_ratio,
        duration_minutes=project.duration_minutes,
        input_method=project.input_method,
        initial_prompt=project.initial_prompt,
        created_at=project.created_at.isoformat(),
        updated_at=project.updated_at.isoformat(),
        latest_story=as_story_read(latest_story) if latest_story else None,
        characters=[as_character_read(character) for character in characters],
    )


def as_character_read(character: CharacterAssetRecord) -> dict:
    data = character.data
    return {
        "id": character.id,
        "project_id": character.project_id,
        "code": character.code,
        "name": character.name,
        "status": character.status,
        "data": data,
        "versions": character.versions,
        "seed": data.get("seed", 0),
        "created_at": character.created_at.isoformat(),
        "image_url": data.get("image_url"),
    }


def as_story_read(story: StoryVersion) -> StoryRead:
    return StoryRead(
        id=story.id,
        version_number=story.version_number,
        status=story.status,
        title=story.title,
        synopsis=story.synopsis,
        genre=story.genre,
        structure=story.structure,
        conflict=story.conflict,
        prompt=story.prompt,
        acts=story.acts,
        similarity_score=story.similarity_score,
        similarity_note=story.similarity_note,
        created_at=story.created_at.isoformat(),
    )


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/v1/projects", response_model=list[ProjectRead])
def list_projects() -> list[ProjectRead]:
    with SessionLocal() as session:
        projects = session.scalars(select(Project).order_by(Project.updated_at.desc())).all()
        result = []
        for project in projects:
            latest_story = session.scalar(
                select(StoryVersion)
                .where(StoryVersion.project_id == project.id)
                .order_by(StoryVersion.version_number.desc())
                .limit(1)
            )
            result.append(as_project_read(project, latest_story))
        return result


@app.post("/api/v1/projects", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate) -> ProjectRead:
    project_id = payload.id or "PRJ-{}".format(uuid.uuid4().hex[:10].upper())
    now = datetime.now(timezone.utc)
    with SessionLocal() as session:
        if session.get(Project, project_id) is not None:
            raise HTTPException(status_code=409, detail="รหัสโปรเจกต์นี้มีอยู่แล้ว")
        project = Project(id=project_id, **payload.model_dump(exclude={"id"}), created_at=now, updated_at=now)
        session.add(project)
        session.commit()
        session.refresh(project)
        return as_project_read(project)


@app.delete("/api/v1/projects/{project_id}", response_model=dict)
def delete_project(project_id: str) -> dict[str, object]:
    with SessionLocal() as session:
        project = session.get(Project, project_id)
        if project is None:
            raise HTTPException(status_code=404, detail="ไม่พบโปรเจกต์ที่ต้องการลบ")
        session.delete(project)
        session.commit()
    return {"id": project_id, "deleted": True}


@app.post("/api/v1/projects/{project_id}/story-generations", response_model=JobCreated, status_code=status.HTTP_202_ACCEPTED)
def create_story_generation(project_id: str, payload: StoryGenerationRequest, background_tasks: BackgroundTasks) -> JobCreated:
    if payload.id and payload.id != project_id:
        raise HTTPException(status_code=422, detail="project id ใน path และข้อมูลไม่ตรงกัน")
    project_values = payload.model_dump(exclude={"id", "revision_context"})
    if len(payload.initial_prompt.strip()) < 8:
        raise HTTPException(status_code=422, detail="กรุณาเขียนแนวคิดเรื่องอย่างน้อย 8 ตัวอักษร")
    with SessionLocal() as session:
        project = session.get(Project, project_id)
        now = datetime.now(timezone.utc)
        if project is None:
            project = Project(id=project_id, **project_values, created_at=now, updated_at=now)
            session.add(project)
        else:
            for key, value in project_values.items():
                setattr(project, key, value)
            project.updated_at = now

        job = GenerationJob(
            id=str(uuid.uuid4()),
            project_id=project_id,
            status="queued",
            provider="gemini",
            model=settings.gemini_model,
            prompt_version=settings.story_prompt_version,
            input_snapshot={**project_values, "revision_context": payload.revision_context},
        )
        session.add(job)
        session.commit()
        background_tasks.add_task(run_story_generation, job.id)
        return JobCreated(id=job.id, status=job.status)


@app.get("/api/v1/generation-jobs/{job_id}", response_model=JobRead)
def get_generation_job(job_id: str) -> JobRead:
    with SessionLocal() as session:
        job = session.get(GenerationJob, job_id)
        if job is None:
            raise HTTPException(status_code=404, detail="ไม่พบงานสร้างนี้")
        story = session.scalar(select(StoryVersion).where(StoryVersion.generation_job_id == job.id))
        characters = session.scalars(select(CharacterAssetRecord).where(CharacterAssetRecord.last_job_id == job.id)).all()
        return JobRead(
            id=job.id,
            status=job.status,
            error_message=job.error_message,
            story=as_story_read(story) if story else None,
            characters=[as_character_read(character) for character in characters],
        )


@app.post("/api/v1/projects/{project_id}/character-generations", response_model=JobCreated, status_code=status.HTTP_202_ACCEPTED)
def create_character_generation(
    project_id: str,
    payload: CharacterGenerationRequest,
    background_tasks: BackgroundTasks,
) -> JobCreated:
    with SessionLocal() as session:
        project = session.get(Project, project_id)
        if project is None:
            raise HTTPException(status_code=404, detail="ไม่พบโปรเจกต์นี้ในฐานข้อมูล — สร้างหรือบันทึกโครงเรื่องก่อน")
        story = session.scalar(
            select(StoryVersion).where(StoryVersion.project_id == project_id)
            .order_by(StoryVersion.version_number.desc()).limit(1)
        )
        if story is None:
            raise HTTPException(status_code=409, detail="กรุณาสร้างโครงเรื่องด้วย AI ก่อนสร้างตัวละครจากเรื่อง")
        current = session.scalars(select(CharacterAssetRecord).where(
            CharacterAssetRecord.project_id == project_id,
            CharacterAssetRecord.is_current.is_(True),
        )).all()
        existing_characters = [
            {"name": c.name, "role": c.data.get("role", ""), "relationship": c.data.get("relationship_to_protagonist", "")}
            for c in current
        ]
        snapshot = {
            "operation": payload.mode,
            "count": payload.count,
            "name": payload.name,
            "prompt": payload.prompt,
            "existing_characters": existing_characters,
        }
        job = GenerationJob(
            id=str(uuid.uuid4()), project_id=project_id, status="queued", provider="gemini",
            model=settings.gemini_model, prompt_version="character-v1", input_snapshot=snapshot,
        )
        session.add(job)
        session.commit()
        background_tasks.add_task(run_character_generation, job.id)
        return JobCreated(id=job.id, status=job.status)


@app.post("/api/v1/projects/{project_id}/characters/{character_id}/refinements", response_model=JobCreated, status_code=status.HTTP_202_ACCEPTED)
def refine_character(
    project_id: str,
    character_id: str,
    payload: CharacterRefinementRequest,
    background_tasks: BackgroundTasks,
) -> JobCreated:
    with SessionLocal() as session:
        character = session.scalar(select(CharacterAssetRecord).where(
            CharacterAssetRecord.id == (payload.character_id or character_id),
            CharacterAssetRecord.project_id == project_id,
            CharacterAssetRecord.is_current.is_(True),
        ))
        if character is None and payload.current_character is None:
            raise HTTPException(status_code=404, detail="ไม่พบตัวละครที่ต้องการปรับ")
        current_character = character.data if character else payload.current_character
        job = GenerationJob(
            id=str(uuid.uuid4()), project_id=project_id, status="queued", provider="gemini",
            model=settings.gemini_model, prompt_version="character-v1",
            input_snapshot={
                "operation": "refine",
                "character_id": character.id if character else None,
                "current_character": current_character,
                "current_code": character.code if character else None,
                "prompt": payload.prompt,
            },
        )
        session.add(job)
        session.commit()
        background_tasks.add_task(run_character_generation, job.id)
        return JobCreated(id=job.id, status=job.status)


@app.post("/api/v1/projects/{project_id}/characters/{character_id}/approve", response_model=dict)
def approve_character(project_id: str, character_id: str) -> dict:
    with SessionLocal() as session:
        character = session.scalar(select(CharacterAssetRecord).where(
            CharacterAssetRecord.id == character_id,
            CharacterAssetRecord.project_id == project_id,
            CharacterAssetRecord.is_current.is_(True),
        ))
        if character is None:
            raise HTTPException(status_code=404, detail="ไม่พบตัวละครนี้")
        character.status = "approved"
        session.commit()
        return as_character_read(character)


@app.post("/api/v1/projects/{project_id}/characters/{character_id}/image-generations", response_model=JobCreated, status_code=status.HTTP_202_ACCEPTED)
def create_character_image_generation(
    project_id: str,
    character_id: str,
    background_tasks: BackgroundTasks,
    image_size: Literal["1K", "2K", "4K"] = "1K",
) -> JobCreated:
    with SessionLocal() as session:
        character = session.scalar(select(CharacterAssetRecord).where(
            CharacterAssetRecord.id == character_id,
            CharacterAssetRecord.project_id == project_id,
            CharacterAssetRecord.is_current.is_(True),
        ))
        if character is None:
            raise HTTPException(status_code=404, detail="ไม่พบตัวละครที่บันทึกไว้ ต้องสร้างหรือปรับตัวละครด้วย AI ก่อน")
        job = GenerationJob(
            id=str(uuid.uuid4()), project_id=project_id, status="queued", provider="gemini",
            model=settings.gemini_image_model, prompt_version="character-image-v1",
            input_snapshot={"operation": "character_image", "character_id": character.id, "image_size": image_size},
        )
        session.add(job)
        session.commit()
        background_tasks.add_task(run_character_image_generation, job.id)
        return JobCreated(id=job.id, status=job.status)


@app.get("/api/v1/character-assets/{character_id}/image")
def get_character_image(character_id: str) -> Response:
    with SessionLocal() as session:
        image = session.scalar(select(CharacterImageRecord).where(
            CharacterImageRecord.character_id == character_id,
            CharacterImageRecord.is_current.is_(True),
        ).order_by(CharacterImageRecord.created_at.desc()).limit(1))
        if image is None:
            raise HTTPException(status_code=404, detail="ยังไม่มีภาพตัวละครนี้")
        return Response(
            content=image.image_bytes,
            media_type=image.mime_type,
            headers={"Cache-Control": "private, max-age=300"},
        )


@app.put("/api/v1/projects/{project_id}/story-versions/{version_id}", response_model=StoryRead)
def update_story(project_id: str, version_id: str, payload: StoryEdit) -> StoryRead:
    with SessionLocal() as session:
        story = session.scalar(
            select(StoryVersion).where(StoryVersion.id == version_id, StoryVersion.project_id == project_id)
        )
        if story is None:
            raise HTTPException(status_code=404, detail="ไม่พบเวอร์ชันเรื่องนี้")
        story.title = payload.title
        story.synopsis = payload.synopsis
        story.conflict = payload.conflict
        story.acts = payload.acts
        session.commit()
        session.refresh(story)
        return as_story_read(story)


@app.post("/api/v1/projects/{project_id}/story-versions/{version_id}/approve", response_model=StoryRead)
def approve_story(project_id: str, version_id: str, payload: StoryEdit) -> StoryRead:
    with SessionLocal() as session:
        story = session.scalar(
            select(StoryVersion).where(StoryVersion.id == version_id, StoryVersion.project_id == project_id)
        )
        if story is None:
            raise HTTPException(status_code=404, detail="ไม่พบเวอร์ชันเรื่องนี้")
        story.title = payload.title
        story.synopsis = payload.synopsis
        story.conflict = payload.conflict
        story.acts = payload.acts
        story.status = "approved"
        session.commit()
        session.refresh(story)
        return as_story_read(story)

