import { useState, type FormEvent } from "react";
import type { IHighlight } from "react-pdf-highlighter";
import { queryLLM } from "../api";
import type { ChatMessage } from "../types";

/**
 * Owns the chat panel state and the send-message flow.
 * Keeps the network call and error/loading handling out of `App.tsx`.
 */
export function useChat() {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  /**
   * Submit the current chat input:
   * 1. add the user's message immediately,
   * 2. call the backend with the saved highlights as context,
   * 3. append the assistant's reply (or an error message) when it finishes.
   */
  async function sendChatMessage(
    event: FormEvent<HTMLFormElement>,
    highlights: IHighlight[],
  ) {
    // Stop the browser's default full-page form submission.
    event.preventDefault();

    const text = chatInput.trim();
    // Ignore empty messages and prevent double-sends while a request is active.
    if (!text || isSending) return;

    // Show the user's message right away and clear the textarea.
    setChatMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text },
    ]);
    setChatInput("");
    setIsSending(true);

    try {
      const reply = await queryLLM(highlights, text);
      setChatMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: reply ?? "No response from the server.",
        },
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: "Could not reach the server. Please try again.",
        },
      ]);
    } finally {
      // Always re-enable the composer, even when the request failed.
      setIsSending(false);
    }
  }

  /** Clear the conversation and composer when switching/deleting documents. */
  function resetChat() {
    setChatMessages([]);
    setChatInput("");
  }

  return {
    chatMessages,
    chatInput,
    isSending,
    setChatInput,
    sendChatMessage,
    resetChat,
  };
}
