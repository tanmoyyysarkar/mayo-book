"""Chat endpoint: receives a question plus highlighted excerpts and asks the LLM."""

from fastapi import APIRouter
from pydantic import BaseModel

from ..services.llm import complete_chat
from ..services.prompt import build_chat_messages
from ..services.tokens import log_token_usage

router = APIRouter()


class GroqTrialRequest(BaseModel):
    """Request body accepted by POST /api/trial/groq."""

    message: str
    highlightedContents: list[str] = []


@router.post("/api/trial/groq")
def chat_with_groq(payload: GroqTrialRequest):
    """Answer a document question using saved highlighted excerpts as context."""
    # 1. Turn the request payload into system + user chat messages.
    messages = build_chat_messages(payload.message, payload.highlightedContents)

    # 2. Ask Groq for the assistant's reply.
    reply = complete_chat(messages)

    # 3. Log token usage for diagnostics and return the reply to the frontend.
    log_token_usage(messages, reply)
    return {"reply": reply}
