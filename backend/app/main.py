"""FastAPI application entry point.

Sets up CORS, creates SQLite tables and mounts the routers. Feature logic
lives in `routers/` (HTTP) and `services/` (business details).
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (registers SQLAlchemy models before create_all)
from .config import CORS_ORIGINS
from .db import Base, engine
from .routers.chat import router as chat_router
from .routers.document import router as document_router


def create_app() -> FastAPI:
    """Build and configure the FastAPI application instance."""
    app = FastAPI()

    # Allow the Vite frontend to call the API from the browser.
    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Ensure every table declared on Base exists (SQLite file is created on demand).
    Base.metadata.create_all(bind=engine)

    # Mount feature routers.
    app.include_router(document_router)
    app.include_router(chat_router)

    return app


# Uvicorn imports this module attribute directly (`uvicorn app.main:app`).
app = create_app()
