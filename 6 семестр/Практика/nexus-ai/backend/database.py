"""Настройка БД (SQLite + SQLAlchemy)."""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DATABASE_URL = "sqlite:///./nexus_ai.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def create_db_and_tables() -> None:
    from models import DEFAULT_MODEL_ID, Project  # noqa: F401
    from sqlalchemy import text

    Base.metadata.create_all(bind=engine)

    # Миграция: добавить model_id в существующую SQLite-таблицу
    with engine.connect() as connection:
        columns = {
            row[1]
            for row in connection.execute(text("PRAGMA table_info(projects)")).fetchall()
        }
        if "model_id" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE projects "
                    f"ADD COLUMN model_id VARCHAR(255) NOT NULL DEFAULT '{DEFAULT_MODEL_ID}'"
                )
            )
            connection.commit()

        # Старые бесплатные модели могут пропасть с OpenRouter
        connection.execute(
            text(
                "UPDATE projects SET model_id = :new_id "
                "WHERE model_id = 'meta-llama/llama-3.1-8b-instruct:free'"
            ),
            {"new_id": DEFAULT_MODEL_ID},
        )
        connection.commit()


def get_session() -> Generator[Session, None, None]:
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
