"""Application-wide configuration and environment loading.

Every value here is shared by the API layer and the service layer so that
magic numbers and paths live in one place.
"""

from pathlib import Path
import os
from dotenv import load_dotenv

# The backend keeps its .env file next to this module (backend/app/.env).
# Loading it here means every module that imports config gets the env vars.
APP_DIR = Path(__file__).resolve().parent
load_dotenv(APP_DIR / ".env")

DATABASE_URL = os.environ["DATABASE_URL"]
CLOUDFLARE_ACC_ID = os.environ["CLOUDFLARE_ACCOUNT_ID"]
CLOUDFLARE_API_TOKEN = os.environ["CLOUDFLARE_AUTH_TOKEN"]

# Origins allowed to call the API from a browser (the Vite dev server).
CORS_ORIGINS = ["http://localhost:5173"]

# Upload constraints for PDF documents.
MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB
CHUNK_SIZE = 1024 * 1024  # read/stream uploads in 1 MB chunks
PDF_HEADER = b"%PDF-"

# Groq model and tokenizer used for document chat.
GROQ_MODEL_SMALL = "openai/gpt-oss-20b"
GROQ_MODEL_BIG = "openai/gpt-oss-120b"
TOKENIZER_ENCODING = "o200k_harmony"
