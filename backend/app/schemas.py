from typing import Any, Literal, Optional

from pydantic import BaseModel, Field, ConfigDict


class ProjectInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=180)
    genre: str = Field(min_length=1, max_length=120)
    auto_genre: bool = False
    visual_style: Literal["Cinematic Realistic", "Anime", "3D Animation", "Fantasy", "Illustration"]
    language: Literal["Thai", "English"]
    aspect_ratio: Literal["16:9", "2.39:1", "9:16", "1:1"]
    duration_minutes: int = Field(ge=1, le=90)
    input_method: Literal["prompt", "character_genre"] = "prompt"
    initial_prompt: str = Field(default="", max_length=5000)


class ProjectCreate(ProjectInput):
    id: Optional[str] = Field(default=None, max_length=64)


class StoryGenerationRequest(ProjectCreate):
    revision_context: Optional[str] = Field(default=None, max_length=16000)


class ProjectRead(ProjectInput):
    id: str
    created_at: str
    updated_at: str
    latest_story: Optional["StoryRead"] = None
    characters: list[dict[str, Any]] = Field(default_factory=list)


class StoryActOutput(BaseModel):
    act_number: int = Field(ge=1, le=30)
    title: str = Field(min_length=2, max_length=180)
    summary: str = Field(min_length=10, max_length=1500)
    content: str = Field(min_length=30, max_length=5000)


class StoryOutput(BaseModel):
    title: str = Field(min_length=2, max_length=240)
    synopsis: str = Field(min_length=30, max_length=5000)
    structure: str = Field(min_length=2, max_length=120)
    conflict: str = Field(min_length=10, max_length=1500)
    acts: list[StoryActOutput] = Field(min_length=3, max_length=30)
    story_dna: dict[str, Any]


class StoryRead(BaseModel):
    id: str
    version_number: int
    status: str
    title: str
    synopsis: str
    genre: str
    structure: str
    conflict: str
    prompt: str
    acts: list[dict[str, Any]]
    similarity_score: Optional[float]
    similarity_note: Optional[str]
    created_at: str


ProjectRead.model_rebuild()


class JobCreated(BaseModel):
    id: str
    status: str


class JobRead(BaseModel):
    id: str
    status: str
    error_message: Optional[str] = None
    story: Optional[StoryRead] = None
    characters: list["CharacterAssetRead"] = Field(default_factory=list)


class StoryEdit(BaseModel):
    title: str = Field(min_length=2, max_length=240)
    synopsis: str = Field(min_length=30, max_length=5000)
    conflict: str = Field(min_length=10, max_length=1500)
    acts: list[dict[str, Any]]


class CharacterGenerationRequest(BaseModel):
    mode: Literal["cast", "single"] = "cast"
    count: Optional[int] = Field(default=None, ge=1, le=60)
    name: Optional[str] = Field(default=None, max_length=180)
    prompt: str = Field(default="", max_length=4000)


class CharacterRefinementRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    character_id: Optional[str] = None
    current_character: Optional[dict[str, Any]] = None


class CharacterAssetRead(BaseModel):
    id: str
    project_id: str
    code: str
    name: str
    status: str
    data: dict[str, Any]
    versions: list[dict[str, Any]]
    seed: int
    created_at: str
    image_url: Optional[str] = None


JobRead.model_rebuild()

