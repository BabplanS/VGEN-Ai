from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://vgen:vgen@localhost:5432/vgen"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash"
    gemini_character_fallback_model: str = "gemini-3.5-flash-lite"
    gemini_image_model: str = "gemini-3.1-flash-image"
    frontend_origin: str = "http://localhost:5173"
    story_prompt_version: str = "story-v1"
    similarity_review_threshold: int = 72

    model_config = SettingsConfigDict(env_file=("backend/.env", ".env"), extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()

