import base64
import json
from datetime import datetime, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen
import uuid

from sqlalchemy import select

from backend.app.config import get_settings
from backend.app.database import SessionLocal
from backend.app.models import CharacterAssetRecord, CharacterImageRecord, GenerationJob, Project
from backend.app.services.errors import user_facing_generation_error


def _generate_image(prompt: str, api_key: str, model: str, image_size: str) -> tuple[bytes, str]:
    url = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent?key={}".format(
        quote(model, safe=""), quote(api_key, safe="")
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": "4:3", "imageSize": image_size},
        },
    }
    request = Request(url, data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urlopen(request, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        try:
            message = json.loads(detail).get("error", {}).get("message", detail)
        except json.JSONDecodeError:
            message = detail
        raise RuntimeError("Gemini Image API ตอบกลับ {}: {}".format(error.code, str(message)[:500])) from error
    except URLError as error:
        raise RuntimeError("เชื่อมต่อ Gemini Image API ไม่ได้: {}".format(error.reason)) from error

    for candidate in result.get("candidates", []):
        for part in candidate.get("content", {}).get("parts", []):
            image = part.get("inlineData") or part.get("inline_data")
            if image and image.get("data"):
                return base64.b64decode(image["data"]), image.get("mimeType") or image.get("mime_type") or "image/png"
    block_reason = result.get("promptFeedback", {}).get("blockReason")
    if block_reason:
        raise RuntimeError("Gemini ไม่สร้างภาพนี้เนื่องจากระบบความปลอดภัย: {}".format(block_reason))
    raise RuntimeError("Gemini ตอบกลับมาแต่ไม่มีไฟล์ภาพ")


def run_character_image_generation(job_id: str) -> None:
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
            character = session.scalar(select(CharacterAssetRecord).where(
                CharacterAssetRecord.id == job.input_snapshot["character_id"],
                CharacterAssetRecord.project_id == job.project_id,
                CharacterAssetRecord.is_current.is_(True),
            ))
            project = session.get(Project, job.project_id)
            if character is None or project is None:
                raise ValueError("ไม่พบตัวละครหรือโปรเจกต์ที่ต้องการสร้างภาพ")

            data = character.data
            prompt = (
                "Create a polished film character turnaround reference sheet as ONE image, landscape 4:3 canvas, "
                "arranged in a precise 2-by-2 grid with four equally sized panels. Show the exact same character "
                "with identical face, body, hair, accessories and costume in every panel: top-left full-body FRONT VIEW, "
                "top-right full-body SIDE PROFILE, bottom-left full-body BACK VIEW, bottom-right close-up portrait. "
                "Keep anatomy and costume construction coherent across views; use clean neutral studio background, "
                "subtle panel separators, no text, no watermark, no extra people, no cropped limbs. Render in the project's "
                "visual style.\n\nProject style: {style}\nCharacter: {name} ({thai_name})\nRole: {role}\n"
                "Personality: {personality}\nTraits: {traits}\nAppearance: {appearance}\nCostume: {costume}\n"
                "Colors: primary {primary_color}, accent {accent_color}\nContinuity details: {continuity_notes}\n"
                "Story relationship: {relationship}"
            ).format(
                style=project.visual_style,
                name=character.name,
                thai_name=data.get("thai_name", character.name),
                role=data.get("role", ""),
                personality=data.get("personality", ""),
                traits=", ".join(data.get("traits", [])),
                appearance=data.get("appearance", ""),
                costume=data.get("costume", ""),
                primary_color=data.get("primary_color", ""),
                accent_color=data.get("accent_color", ""),
                continuity_notes=data.get("continuity_notes", ""),
                relationship=data.get("relationship_to_protagonist", ""),
            )
            image_size = job.input_snapshot.get("image_size", "1K")
            image_bytes, mime_type = _generate_image(
                prompt, settings.gemini_api_key, settings.gemini_image_model, image_size
            )
            session.query(CharacterImageRecord).filter(
                CharacterImageRecord.character_id == character.id,
                CharacterImageRecord.is_current.is_(True),
            ).update({"is_current": False}, synchronize_session=False)
            session.add(CharacterImageRecord(
                id=str(uuid.uuid4()),
                character_id=character.id,
                generation_job_id=job.id,
                mime_type=mime_type,
                image_bytes=image_bytes,
                model=settings.gemini_image_model,
                prompt=prompt,
                is_current=True,
            ))
            character_data = dict(character.data)
            character_data["image_url"] = "/api/v1/character-assets/{}/image".format(character.id)
            character.data = character_data
            character.last_job_id = job.id
            character.updated_at = datetime.now(timezone.utc)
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
