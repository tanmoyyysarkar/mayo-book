"""Document endpoints: list, upload, delete and stream PDF files."""

import tempfile
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Document
from ..services.pdf import normalize_pdf_filename, write_validated_pdf
from ..services.storage import Storage, get_storage
from ..services.ingestion import index_document

router = APIRouter()


class DocumentOut(BaseModel):
    """Public shape of a stored document returned by the API."""

    id: str
    original_name: str
    size_bytes: int
    created_at: datetime

    # Allows building this schema directly from SQLAlchemy model instances.
    model_config = ConfigDict(from_attributes=True)


@router.get("/api/documents", response_model=list[DocumentOut])
def list_documents(db: Session = Depends(get_db)):
    """Return all uploaded documents, newest first."""
    documents = db.scalars(
        select(Document).order_by(Document.created_at.desc())
    ).all()
    return documents


@router.post("/api/documents", status_code=201, response_model=DocumentOut)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    storage: Storage = Depends(get_storage),
):
    """Validate, store and record a newly uploaded PDF document."""
    # 1. Make sure the filename ends in .pdf before reading the body.
    filename = normalize_pdf_filename(file.filename)

    # 2. Choose identifiers used for both the database row and storage key.
    doc_id = str(uuid.uuid4())
    storage_key = f"{doc_id}.pdf"

    # 3. Buffer the validated bytes in a temporary file (outside the DB).
    with tempfile.TemporaryFile() as tmp:
        size, sha256 = await write_validated_pdf(file, tmp)

        # 4. Rewind and persist the buffered file through the storage backend.
        tmp.seek(0)
        storage.save(storage_key, tmp)

        # 5. Save the metadata row. On failure remove the stored file so the
        #    database and filesystem stay consistent.
        document = Document(
            id=doc_id,
            original_name=filename,
            size_bytes=size,
            sha256=sha256,
            storage_key=storage_key,
        )

        try:
            db.add(document)
            db.commit()
            db.refresh(document)
        except Exception:
            db.rollback()
            storage.delete(storage_key)
            raise

        index_document(db, document, storage)
        return document


@router.delete("/api/documents/{document_id}", status_code=204)
def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    storage: Storage = Depends(get_storage),
):
    """Delete a document row and its stored PDF file."""
    # 1. Look up the document, returning 404 when it does not exist.
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")

    # 2. Remove the database row first, then the stored file.
    db.delete(document)
    db.commit()
    storage.delete(document.storage_key)
    return Response(status_code=204)


@router.get("/api/documents/{document_id}/file")
def get_document_file(
    document_id: str,
    db: Session = Depends(get_db),
    storage: Storage = Depends(get_storage),
):
    """Stream the stored PDF bytes so the frontend PDF viewer can load it."""
    # 1. Resolve the document metadata (404 when missing).
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")

    # 2. Open the file from storage and stream it inline as application/pdf.
    file_obj = storage.open(document.storage_key)
    return StreamingResponse(
        file_obj,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{document.original_name}"'},
    )
