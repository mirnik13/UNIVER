"""Точка входа FastAPI."""

import os
import uuid
from collections import deque
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from core.rag import RAGManager
from core.security import decrypt_text, encrypt_text
from database import create_db_and_tables, get_session
from models import (
    ChatLogEntry,
    ChatRequest,
    ChatResponse,
    MonitoringResponse,
    Project,
    ProjectCreate,
    ProjectRead,
    ProjectUpdate,
    UploadResponse,
)

APP_VERSION = "0.3.0"
UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

WIDGET_DIR = Path(__file__).resolve().parent.parent / "widget"
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

SessionDep = Annotated[Session, Depends(get_session)]
rag_manager = RAGManager()
chat_logs: deque[ChatLogEntry] = deque(maxlen=50)


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="Nexus AI",
    description="Универсальный AI-агент для встраивания в любой проект",
    version=APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_project(session: Session, project_id: int) -> Project:
    project = session.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Проект не найден")
    return project


def _log_question(project_id: int, question: str) -> None:
    chat_logs.appendleft(
        ChatLogEntry(
            project_id=project_id,
            question=question,
            timestamp=datetime.now(timezone.utc).isoformat(),
        )
    )


def _ask_project_question(session: Session, project_id: int, question: str) -> str:
    from openai import APIError, AuthenticationError, NotFoundError, RateLimitError

    project = _get_project(session, project_id)
    api_key = decrypt_text(project.encrypted_api_key)
    _log_question(project_id, question)

    try:
        return rag_manager.ask_question(
            question,
            project_id,
            api_key,
            model_id=project.model_id,
            system_prompt=project.system_prompt,
        )
    except AuthenticationError as exc:
        raise HTTPException(status_code=401, detail=f"Неверный API-ключ OpenRouter: {exc}") from exc
    except NotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail=(
                f"Модель недоступна: {project.model_id}. "
                "Создайте новый проект с другой моделью, например "
                "meta-llama/llama-3.3-70b-instruct:free или openrouter/free"
            ),
        ) from exc
    except RateLimitError as exc:
        raise HTTPException(
            status_code=429,
            detail=(
                "Лимит запросов OpenRouter. Для free-моделей обычно "
                "20 запросов/мин и ~50/день. Подождите минуту или смените model_id / "
                f"попробуйте openrouter/free. Детали: {exc}"
            ),
        ) from exc
    except APIError as exc:
        raise HTTPException(status_code=502, detail=f"Ошибка OpenRouter: {exc}") from exc


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "version": APP_VERSION}


@app.get("/monitoring", response_model=MonitoringResponse)
def monitoring(session: SessionDep) -> MonitoringResponse:
    active = len(session.execute(select(Project)).scalars().all())
    return MonitoringResponse(
        version=APP_VERSION,
        chromadb_status=rag_manager.chromadb_status(),
        active_projects=active,
        recent_questions=list(chat_logs)[:5],
    )


@app.get("/projects", response_model=list[ProjectRead])
def list_projects(session: SessionDep) -> list[Project]:
    return list(session.execute(select(Project).order_by(Project.id.desc())).scalars().all())


@app.get("/projects/{project_id}", response_model=ProjectRead)
def get_project(project_id: int, session: SessionDep) -> Project:
    return _get_project(session, project_id)


@app.post("/projects", response_model=ProjectRead, status_code=201)
def create_project(payload: ProjectCreate, session: SessionDep) -> Project:
    project = Project(
        name=payload.name,
        encrypted_api_key=encrypt_text(payload.api_key),
        system_prompt=payload.system_prompt,
        model_id=payload.model_id,
    )
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@app.patch("/projects/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    session: SessionDep,
) -> Project:
    project = _get_project(session, project_id)

    if payload.name is not None:
        project.name = payload.name
    if payload.system_prompt is not None:
        project.system_prompt = payload.system_prompt
    if payload.model_id is not None:
        project.model_id = payload.model_id
    if payload.api_key is not None:
        project.encrypted_api_key = encrypt_text(payload.api_key)

    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@app.delete("/projects/{project_id}", status_code=204)
def delete_project(project_id: int, session: SessionDep) -> None:
    project = _get_project(session, project_id)
    rag_manager.delete_project_data(project_id)
    session.delete(project)
    session.commit()


@app.post("/projects/{project_id}/upload", response_model=UploadResponse)
async def upload_document(
    project_id: int,
    file: UploadFile,
    session: SessionDep,
) -> UploadResponse:
    project = _get_project(session, project_id)
    api_key = decrypt_text(project.encrypted_api_key)

    suffix = Path(file.filename or "upload.txt").suffix
    temp_path = Path(UPLOAD_DIR) / f"{project_id}_{uuid.uuid4().hex}{suffix}"

    try:
        temp_path.write_bytes(await file.read())
        chunks_indexed = rag_manager.ingest_file(temp_path, project_id, api_key)
    finally:
        temp_path.unlink(missing_ok=True)

    return UploadResponse(
        project_id=project_id,
        filename=file.filename or "upload",
        chunks_indexed=chunks_indexed,
    )


@app.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, session: SessionDep) -> ChatResponse:
    answer = _ask_project_question(session, payload.project_id, payload.question)
    return ChatResponse(answer=answer)


@app.post("/api/projects/{project_id}/query", response_model=ChatResponse)
def widget_query(project_id: int, payload: ChatRequest, session: SessionDep) -> ChatResponse:
    """Совместимость с виджетом: принимает вопрос для конкретного проекта."""
    answer = _ask_project_question(session, project_id, payload.question)
    return ChatResponse(answer=answer)


if WIDGET_DIR.exists():
    app.mount("/widget", StaticFiles(directory=str(WIDGET_DIR)), name="widget")

if FRONTEND_DIR.exists():
    app.mount("/frontend", StaticFiles(directory=str(FRONTEND_DIR)), name="frontend")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
