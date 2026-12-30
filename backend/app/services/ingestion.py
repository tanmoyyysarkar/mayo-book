import json
import uuid
from typing import TypedDict
from urllib.request import Request, urlopen

import pymupdf
import tiktoken
from sqlalchemy.orm import Session

from ..config import CLOUDFLARE_ACC_ID, CLOUDFLARE_API_TOKEN
from ..models import Document, DocumentChunk
from .storage import Storage

TOKENIZER = tiktoken.get_encoding("o200k_harmony")
CHUNK_TOKENS = 700
OVERLAP_TOKENS = 100
EMBEDDING_MODEL = "@cf/qwen/qwen3-embedding-0.6b"
EMBEDDING_BATCH_SIZE = 32
VECTOR_DIMENSIONS = 1024

class TextChunk(TypedDict):
    page_number: int
    text: str
    token_count: int

def extract_pages(pdf_bytes: bytes) -> list[tuple[int, str]]:
    pages: list[tuple[int, str]] = []

    with pymupdf.open(stream=pdf_bytes, filetype="pdf") as pdf:
        for page_index, page in enumerate(pdf):
            text = page.get_text("text").strip()
            if text:
                pages.append((page_index + 1, text))

    return pages


def chunk_pages(pages: list[tuple[int, str]]) -> list[TextChunk]:
    chunks: list[TextChunk] = []
    step = CHUNK_TOKENS - OVERLAP_TOKENS

    for page_number, text in pages:
        tokens = TOKENIZER.encode(text)

        for start in range(0, len(tokens), step):
            token_slice = tokens[start : start + CHUNK_TOKENS]
            if not token_slice:
                break

            chunks.append({
                "page_number": page_number,
                "text": TOKENIZER.decode(token_slice),
                "token_count": len(token_slice)
            })
    return chunks


def embed_batch(texts: list[str]) -> list[list[float]]:
    payload = json.dumps({"text": texts}).encode("utf-8")
    url = f"https://api.cloudflare.com/client/v4/accounts/{CLOUDFLARE_ACC_ID}/ai/run/{EMBEDDING_MODEL}"
    request = Request(
        url,
        data=payload,
        headers={
            "Authorization": f"Bearer {CLOUDFLARE_API_TOKEN}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urlopen(request) as response:
        result = json.load(response)

    vectors: list[list[float]] = result["result"]["data"]

    if len(vectors) != len(texts):
         raise ValueError("Cloudflare returned a different number of vectors than inputs")

    if any(len(vector) != VECTOR_DIMENSIONS for vector in vectors):
        raise ValueError("Cloudflare returned vectors with an unexpected dimension")

    return vectors


def embed_texts(texts: list[str]) -> list[list[float]]:
    vectors: list[list[float]] = []

    for start in range(0, len(texts), EMBEDDING_BATCH_SIZE):
        batch = texts[start : start + EMBEDDING_BATCH_SIZE]
        vectors.extend(embed_batch(batch))

    return vectors


def index_document(db: Session, document: Document, storage: Storage) -> None:
    with storage.open(document.storage_key) as pdf_file:
        pages = extract_pages(pdf_file.read())

    chunks = chunk_pages(pages)
    if not chunks:
        return

    vectors = embed_texts([chunk["text"] for chunk in chunks])

    rows = [
        DocumentChunk(
            id=str(uuid.uuid4()),
            document_id=document.id,
            page_number=chunk["page_number"],
            chunk_index=index,
            text=chunk["text"],
            embedding=vector
        )
        for index, (chunk, vector) in enumerate(zip(chunks, vectors, strict = True))
    ]

    try:
        db.add_all(rows)
        db.commit()
    except Exception:
        db.rollback()
        raise
