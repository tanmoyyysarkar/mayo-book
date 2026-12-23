"""PDF upload validation and reading helpers.

The router stays focused on HTTP concerns while these helpers handle the
binary details: filename checks, PDF signature verification, size limits and
hashing.
"""

import hashlib
from pathlib import Path
from typing import BinaryIO

from fastapi import HTTPException, UploadFile

from ..config import CHUNK_SIZE, MAX_UPLOAD_BYTES, PDF_HEADER


def normalize_pdf_filename(filename: str | None) -> str:
    """Return a safe PDF filename or raise a 400 if the extension is wrong."""
    # Strip any directory components supplied by the client.
    safe_name = Path(filename or "document.pdf").name
    if Path(safe_name).suffix.lower() != ".pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")
    return safe_name


async def write_validated_pdf(upload: UploadFile, destination: BinaryIO) -> tuple[int, str]:
    """Stream an uploaded PDF into `destination` while validating it.

    Returns `(size_bytes, sha256_hex)`. Raises HTTPException for a bad file
    signature (400) or when the file exceeds the upload limit (413).
    """
    digest = hashlib.sha256()
    size = 0

    # First check the PDF magic bytes ("%PDF-" at the start of the file).
    head = await upload.read(len(PDF_HEADER))
    if head != PDF_HEADER:
        raise HTTPException(status_code=400, detail="File is not a valid PDF.")
    destination.write(head)
    digest.update(head)
    size += len(head)

    # Copy the rest in chunks so large uploads never sit fully in memory.
    while chunk := await upload.read(CHUNK_SIZE):
        size += len(chunk)
        if size > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="File is too large.")
        destination.write(chunk)
        digest.update(chunk)

    return size, digest.hexdigest()
