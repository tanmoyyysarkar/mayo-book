"""Database engine, session factory and the per-request session dependency."""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

# Store the SQLite file at backend/var/mayobook.db (created if missing).
DB_PATH = Path(__file__).resolve().parent.parent / "var" / "mayobook.db"
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

# `check_same_thread=False` lets FastAPI worker threads share the engine.
engine = create_engine(
    f"sqlite:///{DB_PATH.as_posix()}",
    connect_args={"check_same_thread": False},
)

# Session factory used to create one short-lived session per request.
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    """Declarative base class that all ORM models inherit from."""


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
