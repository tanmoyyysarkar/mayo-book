"""Prompt construction for the document chat endpoint."""

SYSTEM_PROMPT = (
    "You are a doubt clearer. Answer the user's question, "
    "using the highlighted excerpts when provided."
)


def build_chat_messages(
    message: str,
    highlighted_contents: list[str],
) -> list[dict[str, str]]:
    """Build the Groq chat messages for a user question.

    Saved highlights are joined as excerpts and placed before the question.
    When there are no highlights, the user's message is sent on its own.
    """
    # Combine every highlighted text excerpt into one readable block.
    excerpts = "\n\n".join(highlighted_contents)

    # The user content includes excerpts only when at least one exists.
    user_content = (
        f"Highlighted excerpts from the document:\n{excerpts}\n\nQuestion: {message}"
        if excerpts
        else message
    )

    # System message defines the assistant's role; user message carries the task.
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_content},
    ]
