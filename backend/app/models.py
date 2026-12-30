"""SQLAlchemy ORM models."""

from datetime import datetime, timezone

from sqlalchemy import DateTime, String, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column
from pgvector.sqlalchemy import Vector

from .db import Base


class Document(Base):
    """Metadata for one uploaded PDF file.

    The actual bytes live in `storage_key` via the storage service.
    """

    __tablename__ = "documents"

    # UUID generated when the upload starts.
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    # Original filename shown in the UI.
    original_name: Mapped[str] = mapped_column(String(255))
    # MIME type of the uploaded file.
    content_type: Mapped[str] = mapped_column(String(100), default="application/pdf")
    # Byte size of the uploaded file.
    size_bytes: Mapped[int]
    # SHA-256 of the file bytes, computed during upload.
    sha256: Mapped[str] = mapped_column(String(64))
    # Key used by the storage service to locate the file.
    storage_key: Mapped[str] = mapped_column(String(255), unique=True)
    # UTC timestamp used for ordering documents (newest first).
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )

class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    document_id: Mapped[str] = mapped_column(
        ForeignKey("documents.id", ondelete="CASCADE"),
        index=True,
    )
    page_number: Mapped[int] = mapped_column(Integer)
    chunk_index: Mapped[int] = mapped_column(Integer)
    text: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list[float]] = mapped_column(Vector(1024))
