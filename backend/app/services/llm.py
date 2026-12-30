"""LLM provider wrapper.

Keeps all Groq-specific details (client creation and chat completion call)
out of the HTTP router so the route only deals with request/response shapes.
"""

import os

from groq import Groq

from ..config import GROQ_MODEL_SMALL

# One shared Groq client for the lifetime of the process.
# Importing config (above) has already loaded backend/app/.env.
client = Groq(api_key=os.environ["GROQ_API_KEY"])


def complete_chat(messages: list[dict[str, str]]) -> str:
    """Send a chat conversation to Groq and return the assistant's reply text."""
    response = client.chat.completions.create(
        model=GROQ_MODEL_SMALL,
        messages=messages,
    )
    # `content` can technically be None in the SDK type; mirror the old
    # behaviour by returning it as-is when present.
    return response.choices[0].message.content or ""
