from typing import Any


QUOTA_EXHAUSTED_MESSAGE = "โควตา AI หมดแล้ว กรุณารอให้โควตารีเซ็ตแล้วลองอีกครั้ง"
MODEL_UNAVAILABLE_MESSAGE = "Gemini กำลังมีผู้ใช้งานหนาแน่น จึงยังสร้างตัวละครไม่ได้ ลองกดวิเคราะห์ตัวละครจากทุกบทอีกครั้งในอีกสักครู่"


def user_facing_generation_error(error: Any) -> str:
    """Replace provider quota payloads with a concise, localized message."""
    message = str(error)
    normalized = message.lower()
    quota_markers = (
        "resource_exhausted",
        "quota exceeded",
        "exceeded your current quota",
        "quota limit",
        "generate_content_free_tier_requests",
    )
    if any(marker in normalized for marker in quota_markers):
        return QUOTA_EXHAUSTED_MESSAGE
    if any(marker in normalized for marker in ("503", "502", "504", "service unavailable", "high demand")):
        return MODEL_UNAVAILABLE_MESSAGE
    return message[:1000]
