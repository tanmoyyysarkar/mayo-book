"""Token counting helpers used to log request/response token usage."""

import tiktoken

from ..config import TOKENIZER_ENCODING


def log_token_usage(messages: list[dict[str, str]], reply: str) -> None:
    """Count input/output tokens with tiktoken and print the totals.

    This is diagnostic logging only; it does not affect the API response.
    """
    # Load the tokenizer matching the Groq model family.
    enc = tiktoken.get_encoding(TOKENIZER_ENCODING)

    # Count tokens across all prompt messages and the model's reply.
    input_token_ids = enc.encode("\n".join(m["content"] for m in messages))
    input_token_count = len(input_token_ids)

    output_token_ids = enc.encode(reply)
    output_token_count = len(output_token_ids)

    # Mirror the original server-side logging output.
    print("input tokens:", input_token_count)
    print("output tokens:", output_token_count)
    print("Total:", input_token_count + output_token_count)
