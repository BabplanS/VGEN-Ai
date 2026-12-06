import json
import secrets
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from sqlalchemy import select

from backend.app.config import get_settings
from backend.app.database import SessionLocal
from backend.app.models import CharacterAssetRecord, GenerationJob, Project, StoryVersion
from backend.app.services.errors import user_facing_generation_error

CHARACTER_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "characters": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "name": {"type": "string"}, "thai_name": {"type": "string"},
                    "role": {"type": "string"}, "narrative_function": {"type": "string"},
                    "personality": {"type": "string"}, "traits": {"type": "array", "items": {"type": "string"}},
                    "goal": {"type": "string"}, "flaw": {"type": "string"},
                    "character_arc": {"type": "string"}, "relationship_to_protagonist": {"type": "string"},
                    "appearance": {"type": "string"}, "costume": {"type": "string"},
                    "continuity_notes": {"type": "string"}, "primary_color": {"type": "string", "pattern": "^#[0-9A-Fa-f]{6}$"},
                    "accent_color": {"type": "string", "pattern": "^#[0-9A-Fa-f]{6}$"},
                    "archetype": {"type": "string", "enum": ["wukong", "jade", "erlang", "tang", "custom"]},
                },
                "required": [
                    "name", "thai_name", "role", "narrative_function", "personality", "traits", "goal", "flaw",
                    "character_arc", "relationship_to_protagonist", "appearance", "costume", "continuity_notes",
                    "primary_color", "accent_color", "archetype",
                ],
            },
        }
    },
    "required": ["characters"],
}


class CharacterItem(BaseModel):
    name: str = Field(min_length=1, max_length=180)
    thai_name: str = Field(min_length=1, max_length=180)
    role: str = Field(min_length=2, max_length=120)
    narrative_function: str = Field(min_length=2, max_length=600)
    personality: str = Field(min_length=2, max_length=1200)
    traits: list[str] = Field(min_length=2, max_length=8)
    goal: str = Field(min_length=2, max_length=500)
    flaw: str = Field(min_length=2, max_length=500)
    character_arc: str = Field(min_length=2, max_length=800)
    relationship_to_protagonist: str = Field(min_length=2, max_length=500)
    appearance: str = Field(min_length=2, max_length=1000)
    costume: str = Field(min_length=2, max_length=1000)
    continuity_notes: str = Field(min_length=2, max_length=800)
    primary_color: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")
    accent_color: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")
    archetype: str


class CharacterResponse(BaseModel):
    characters: list[CharacterItem]


def _generate(client: genai.Client, project: Project, story: StoryVersion, snapshot: dict[str, Any]) -> tuple[list[CharacterItem], str]:
    operation = snapshot["operation"]
    if operation == "cast":
        requested_count = snapshot.get("count")
        if requested_count:
            task = (
                f"Create exactly {requested_count} story-specific characters for this film. Prioritize the most important "
                "characters who actually appear in the supplied story."
            )
        else:
            task = (
                "Build a complete cast inventory from the entire supplied story, with no preset cast-size limit. Read every "
                "chapter, not only the synopsis or opening chapters. Include every distinct named character who appears, "
                "speaks, drives an event, or recurs in the story: protagonist, antagonists, allies, family, mentors, "
                "supporting and named episodic characters. Merge aliases and titles that refer to the same person into one "
                "entry, but keep distinct people separate. Exclude unnamed crowds, places, organizations, and people only "
                "mentioned as background if they never participate in the story. Do not invent an unrelated ensemble. "
                "Return one entry per character, in order of first appearance, and ensure characters from later chapters "
                "are not omitted."
            )
        current = None
    elif operation == "single":
        requested_count = 1
        task = "Create exactly one character who fits the existing story and does not duplicate the listed cast."
        current = None
    else:
        requested_count = 1
        task = "Revise exactly this character according to the user's request. Preserve their identity, story role, established facts and continuity unless explicitly asked to change them."
        current = snapshot["current_character"]

    prompt = (
        "You are VGEN AI's character development director. Generate production-ready character bibles in the project's language. "
        "Keep visual design coherent with the selected visual style, genre, story world, and continuity across the film. "
        "Focus on a complete written character roster: name, story role, distinct personality, physical appearance, "
        "and clothing/costume. Do not generate, request, or describe an image. Keep appearance and costume grounded in "
        "the story's time period, world, genre, and selected visual style. "
        "In appearance, describe visible traits such as age range, build, face, hair, skin/fur, species, and distinguishing "
        "features when supported by the story. In costume, specify garments, materials, colors, accessories, and wear. "
        "Do not let optional user direction reduce or omit the complete in-story cast. Use concise, specific details rather "
        "than generic personality adjectives. Return valid JSON only.\n\n"
        f"Task: {task}\nUser direction: {snapshot.get('prompt') or 'Infer the best cast from the story.'}\n"
        f"Requested character name: {snapshot.get('name') or 'AI determines from story'}\n"
        f"Existing cast to avoid duplicating: {json.dumps(snapshot.get('existing_characters', []), ensure_ascii=False)}\n"
        f"Character to revise: {json.dumps(current, ensure_ascii=False) if current else 'None'}\n"
        f"Project: {json.dumps({'name': project.name, 'genre': project.genre, 'visual_style': project.visual_style, 'language': project.language, 'runtime_minutes': project.duration_minutes}, ensure_ascii=False)}\n"
        f"Story: {json.dumps({'title': story.title, 'synopsis': story.synopsis, 'conflict': story.conflict, 'acts': story.acts}, ensure_ascii=False)}"
    )
    settings = get_settings()
    response = None
    model_used = settings.gemini_model
    models_to_try = list(dict.fromkeys((settings.gemini_model, settings.gemini_character_fallback_model)))
    last_unavailable_error: Optional[Exception] = None
    for model_index, model_name in enumerate(models_to_try):
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(response_mime_type="application/json", response_json_schema=CHARACTER_SCHEMA),
                )
                model_used = model_name
                break
            except Exception as error:
                message = str(error).lower()
                transient_unavailable = any(marker in message for marker in ("503", "502", "504", "service unavailable", "high demand"))
                if not transient_unavailable:
                    raise
                last_unavailable_error = error
                if attempt == 0:
                    time.sleep(1)
        if response is not None:
            break
        if model_index == len(models_to_try) - 1 and last_unavailable_error is not None:
            raise last_unavailable_error
    if not response.text:
        raise ValueError("Gemini returned an empty character response")
    result = CharacterResponse.model_validate_json(response.text).characters
    if requested_count is not None and len(result) != requested_count:
        raise ValueError(f"Gemini must return exactly {requested_count} characters")
    if operation == "cast" and not result:
        raise ValueError("Gemini did not find any characters in the approved story")
    if operation == "single" and snapshot.get("name"):
        result[0].name = snapshot["name"]
        result[0].thai_name = snapshot["name"]
    return result, model_used


def _record_data(item: CharacterItem, prompt: str, seed: int) -> dict[str, Any]:
    return {
        **item.model_dump(),
        "prompt": prompt,
        "seed": seed,
        "voice_id": "th-male-heroic",
    }


def run_character_generation(job_id: str) -> None:
    settings = get_settings()
    with SessionLocal() as session:
        job = session.get(GenerationJob, job_id)
        if job is None:
            return
        job.status = "running"
        job.started_at = datetime.now(timezone.utc)
        session.commit()
        try:
            if not settings.gemini_api_key:
                raise RuntimeError("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน backend/.env")
            project = session.get(Project, job.project_id)
            story = session.scalar(
                select(StoryVersion).where(StoryVersion.project_id == job.project_id)
                .order_by(StoryVersion.version_number.desc()).limit(1)
            )
            if project is None or story is None:
                raise ValueError("ต้องสร้างโครงเรื่องด้วย AI ก่อน จึงจะสร้างชุดตัวละครจากเนื้อเรื่องได้")
            if story.status != "approved":
                raise ValueError("กรุณาตรวจและอนุมัติโครงเรื่องเวอร์ชันล่าสุดก่อน เพื่อให้ชุดตัวละครอิงเนื้อหาที่ตกลงแล้ว")

            client = genai.Client(api_key=settings.gemini_api_key)
            generated, model_used = _generate(client, project, story, job.input_snapshot)
            job.model = model_used
            operation = job.input_snapshot["operation"]
            timestamp = datetime.now(timezone.utc).isoformat()
            if operation == "cast":
                session.query(CharacterAssetRecord).filter(
                    CharacterAssetRecord.project_id == project.id,
                    CharacterAssetRecord.is_current.is_(True),
                ).update({"is_current": False}, synchronize_session=False)
            records: list[CharacterAssetRecord] = []
            existing_count = session.query(CharacterAssetRecord).filter(CharacterAssetRecord.project_id == project.id).count()
            if operation == "refine":
                record_id = job.input_snapshot.get("character_id")
                record = session.get(CharacterAssetRecord, record_id) if record_id else None
                item = generated[0]
                seed = secrets.randbelow(90000) + 10000
                if record is None:
                    existing_count = session.query(CharacterAssetRecord).filter(CharacterAssetRecord.project_id == project.id).count()
                    record = CharacterAssetRecord(
                        id=str(uuid.uuid4()), project_id=project.id,
                        code=job.input_snapshot.get("current_code") or f"CHR-{existing_count + 1:03d}",
                        name=item.name, status="awaiting_approval",
                        data=_record_data(item, job.input_snapshot.get("prompt", ""), seed),
                        versions=[], last_job_id=job.id, is_current=True,
                    )
                    session.add(record)
                else:
                    record.data = _record_data(item, job.input_snapshot.get("prompt", ""), seed)
                    record.name = item.name
                    record.status = "awaiting_approval"
                    record.last_job_id = job.id
                    record.updated_at = datetime.now(timezone.utc)
                record.versions = [{"label": f"v1.{len(record.versions)}", "timestamp": timestamp, "seed": seed, "prompt": job.input_snapshot.get("prompt", "")}, *record.versions]
                records.append(record)
            else:
                for offset, item in enumerate(generated, start=1):
                    seed = secrets.randbelow(90000) + 10000
                    record_id = str(uuid.uuid4())
                    prompt_text = job.input_snapshot.get("prompt", "")
                    records.append(CharacterAssetRecord(
                        id=record_id,
                        project_id=project.id,
                        code=f"CHR-{existing_count + offset:03d}",
                        name=item.name,
                        status="awaiting_approval",
                        data=_record_data(item, prompt_text, seed),
                        versions=[{"label": "v1.0", "timestamp": timestamp, "seed": seed, "prompt": prompt_text}],
                        last_job_id=job.id,
                        is_current=True,
                    ))
                session.add_all(records)
            job.status = "succeeded"
            job.completed_at = datetime.now(timezone.utc)
            session.commit()
        except Exception as error:
            session.rollback()
            failed_job = session.get(GenerationJob, job_id)
            if failed_job is not None:
                failed_job.status = "failed"
                failed_job.error_message = user_facing_generation_error(error)
                failed_job.completed_at = datetime.now(timezone.utc)
                session.commit()
