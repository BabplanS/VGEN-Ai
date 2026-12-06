import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from google import genai
from google.genai import types
from sqlalchemy import select

from backend.app.config import get_settings
from backend.app.database import SessionLocal
from backend.app.models import GenerationJob, Project, StoryVersion
from backend.app.schemas import StoryOutput
from backend.app.services.errors import user_facing_generation_error

PROMPT_PATH = Path(__file__).resolve().parents[1] / "prompts" / "story_v1.md"
STORY_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "title": {"type": "string"},
        "synopsis": {"type": "string"},
        "structure": {"type": "string"},
        "conflict": {"type": "string"},
        "acts": {
            "type": "array",
            "minItems": 3,
            "maxItems": 30,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "act_number": {"type": "integer"},
                    "title": {"type": "string"},
                    "summary": {"type": "string"},
                    "content": {"type": "string"},
                },
                "required": ["act_number", "title", "summary", "content"],
            },
        },
        "story_dna": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "premise": {"type": "string"},
                "category": {"type": "string"},
                "distinctive_angle": {"type": "string"},
                "protagonist_goal": {"type": "string"},
                "opposing_force": {"type": "string"},
                "causal_beats": {"type": "array", "items": {"type": "string"}},
                "world_mechanism": {"type": "string"},
                "turning_point": {"type": "string"},
                "resolution": {"type": "string"},
                "theme": {"type": "string"},
            },
            "required": [
                "premise", "category", "distinctive_angle", "protagonist_goal", "opposing_force", "causal_beats",
                "world_mechanism", "turning_point", "resolution", "theme",
            ],
        },
    },
    "required": ["title", "synopsis", "structure", "conflict", "acts", "story_dna"],
}
CATEGORY_ORIGINALITY_SCHEMA: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "category": {"type": "string"},
        "score": {"type": "integer"},
        "dimensions": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "premise_distinctiveness": {"type": "integer"},
                "character_motivation": {"type": "integer"},
                "causal_beats": {"type": "integer"},
                "world_mechanism": {"type": "integer"},
                "turning_point_and_resolution": {"type": "integer"},
            },
            "required": ["premise_distinctiveness", "character_motivation", "causal_beats", "world_mechanism", "turning_point_and_resolution"],
        },
        "explanation": {"type": "string"},
    },
    "required": ["category", "score", "dimensions", "explanation"],
}


def _response_json(client: genai.Client, instructions: str, payload: dict[str, Any], schema_name: str, schema: dict[str, Any]) -> dict[str, Any]:
    settings = get_settings()
    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=json.dumps(payload, ensure_ascii=False),
        config=types.GenerateContentConfig(
            system_instruction=instructions,
            response_mime_type="application/json",
            response_json_schema=schema,
        ),
    )
    output = response.text
    if not output:
        raise ValueError("Gemini returned an empty response for {}".format(schema_name))
    return json.loads(output)


def _normalize_structure(value: Any) -> str:
    """Keep the optional display label from breaking an otherwise valid story."""
    if isinstance(value, dict):
        value = next(
            (value[key] for key in ("label", "name", "title", "type") if value.get(key)),
            None,
        )
    if not isinstance(value, str):
        value = "Chapter-based narrative"

    structure = " ".join(value.split())
    if len(structure) < 2:
        return "Chapter-based narrative"
    if len(structure) > 120:
        shortened = structure[:117].rsplit(" ", 1)[0].rstrip(" ,;:-")
        structure = (shortened if len(shortened) >= 2 else structure[:119]) + "…"
    return structure or "Chapter-based narrative"


def _generate_candidate(client: genai.Client, project: Project, feedback: Optional[str] = None) -> StoryOutput:
    instructions = PROMPT_PATH.read_text(encoding="utf-8")
    requested_chapter_count = min(30, max(5, project.duration_minutes))
    payload = {
        "project": {
            "name": project.name,
            "genre": project.genre,
            "language": project.language,
            "runtime_minutes": project.duration_minutes,
            "visual_style_metadata_only": project.visual_style,
            "premise_and_user_prompt": project.initial_prompt,
        },
        "revision_feedback": feedback,
        "requested_chapter_count": requested_chapter_count,
        "chapter_requirements": f"Return exactly {requested_chapter_count} consecutive story chapters, numbered 1 through {requested_chapter_count}. Each chapter must have its own title, concise summary, and substantial story content. Develop the complete narrative across all chapters, keep causal continuity between adjacent chapters, and resolve the main conflict by the final chapter.",
    }
    result = _response_json(client, instructions, payload, "vgen_story_draft", STORY_SCHEMA)
    result["structure"] = _normalize_structure(result.get("structure"))
    story = StoryOutput.model_validate(result)
    expected_act_numbers = list(range(1, requested_chapter_count + 1))
    if sorted(act.act_number for act in story.acts) != expected_act_numbers:
        raise ValueError(f"The model must return exactly {requested_chapter_count} consecutive chapters")
    return story


def _check_category_originality(client: genai.Client, project: Project, candidate: StoryOutput) -> tuple[float, str]:
    judged = _response_json(
        client,
        "You are VGEN AI's AI Director originality reviewer. Evaluate whether the candidate relies on overly familiar or formulaic story patterns within the category/topic selected by the user. This is a category-level editorial judgment, NOT a comparison against saved stories, past users, or any database. Infer the relevant source/topic category from the user's prompt, selected genre, and candidate story DNA (for example, a Sun Wukong myth category); state that category. Score repetition risk from 0 (fresh, distinctive treatment for this category) to 100 (strongly follows the most predictable category formula). Review premise distinctiveness, character motivation, causal beats, world mechanism, and turning point/resolution. A shared genre, visual style, or expected canon detail alone is not repetition. Assess whether the causal combination and dramatic angle feel predictable within the category. Do not claim global uniqueness. Explain the main familiar pattern and give a concrete direction to make it more distinctive.",
        {
            "selected_category_context": {
                "user_topic": project.initial_prompt,
                "selected_genre": project.genre,
                "story_category": candidate.story_dna.get("category"),
            },
            "candidate": {
                "title": candidate.title,
                "synopsis": candidate.synopsis,
                "story_dna": candidate.story_dna,
            },
        },
        "vgen_category_originality_review",
        CATEGORY_ORIGINALITY_SCHEMA,
    )
    score = max(0, min(100, int(judged.get("score", 0))))
    category = judged.get("category") or candidate.story_dna.get("category") or project.genre
    note = "หมวด/หัวข้อ ‘{}’: {}".format(category, judged.get("explanation", "ประเมินรูปแบบพล็อตในหมวดที่เลือกแล้ว"))
    return float(score), note


def run_story_generation(job_id: str) -> None:
    settings = get_settings()
    with SessionLocal() as session:
        job = session.get(GenerationJob, job_id)
        if job is None:
            return
        project = session.get(Project, job.project_id)
        if project is None:
            job.status = "failed"
            job.error_message = "ไม่พบโปรเจกต์ที่ต้องการสร้างเรื่อง"
            job.completed_at = datetime.now(timezone.utc)
            session.commit()
            return

        job.status = "running"
        job.started_at = datetime.now(timezone.utc)
        session.commit()

        try:
            if not settings.gemini_api_key:
                raise RuntimeError("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน backend/.env")

            client = genai.Client(api_key=settings.gemini_api_key)
            candidate = _generate_candidate(client, project, job.input_snapshot.get("revision_context"))
            score, note = _check_category_originality(client, project, candidate)

            if score is not None and score >= settings.similarity_review_threshold:
                candidate = _generate_candidate(
                    client,
                    project,
                    "Revise for lower category-level repetition risk. Keep the user's selected topic/category, genre, and visual style constraints, but change the predictable premise, character motivation, causal chain, and/or turning point identified here. Do not merely rename characters or rephrase. Category review: {}".format(note),
                )
                score, note = _check_category_originality(client, project, candidate)

            version_number = session.scalar(
                select(StoryVersion.version_number)
                .where(StoryVersion.project_id == project.id)
                .order_by(StoryVersion.version_number.desc())
                .limit(1)
            )
            version_number = (version_number or 0) + 1
            story_id = str(uuid.uuid4())
            acts = [
                {"id": "{}-act-{}".format(story_id, act.act_number), **act.model_dump()}
                for act in candidate.acts
            ]
            story_version = StoryVersion(
                id=story_id,
                project_id=project.id,
                generation_job_id=job.id,
                version_number=version_number,
                status="awaiting_approval",
                title=candidate.title,
                synopsis=candidate.synopsis,
                genre=project.genre,
                structure=candidate.structure,
                conflict=candidate.conflict,
                prompt=project.initial_prompt,
                acts=acts,
                story_dna=candidate.story_dna,
                similarity_score=score,
                similarity_note=note,
            )
            session.add(story_version)
            session.flush()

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


