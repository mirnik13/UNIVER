"""Схемы данных и ORM-модели."""

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base
from pydantic import BaseModel, ConfigDict

DEFAULT_MODEL_ID = "meta-llama/llama-3.3-70b-instruct:free"


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    encrypted_api_key: Mapped[str] = mapped_column(Text, nullable=False)
    system_prompt: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    model_id: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        default=DEFAULT_MODEL_ID,
    )


class ProjectCreate(BaseModel):
    name: str
    api_key: str
    model_id: str = DEFAULT_MODEL_ID
    system_prompt: str | None = (
        "Ты дружелюбный AI-помощник. Отвечай на любые вопросы пользователя "
        "понятно и полезно. При необходимости используй контекст из базы знаний проекта."
    )


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    model_id: str
    system_prompt: str | None


class ProjectUpdate(BaseModel):
    name: str | None = None
    system_prompt: str | None = None
    model_id: str | None = None
    api_key: str | None = None


class ChatRequest(BaseModel):
    project_id: int
    question: str


class ChatResponse(BaseModel):
    answer: str


class UploadResponse(BaseModel):
    project_id: int
    filename: str
    chunks_indexed: int


class ChatLogEntry(BaseModel):
    project_id: int
    question: str
    timestamp: str


class MonitoringResponse(BaseModel):
    version: str
    chromadb_status: str
    active_projects: int
    recent_questions: list[ChatLogEntry]
