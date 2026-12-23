import type { IHighlight } from "react-pdf-highlighter";
import type { UploadedDocument } from "./types";

/**
 * Base URL for the FastAPI backend.
 * Vite exposes `VITE_API_URL` at build time; falls back to localhost in dev.
 */
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/**
 * Build the URL that streams a saved document's PDF bytes.
 * The id is encoded so it is safe inside a URL path.
 */
export function documentFileUrl(id: string): string {
  return `${API_URL}/api/documents/${encodeURIComponent(id)}/file`;
}

/**
 * Fetch the list of uploaded documents from the backend.
 * Throws when the server responds with a non-2xx status.
 */
export async function listDocuments(): Promise<UploadedDocument[]> {
  const response = await fetch(`${API_URL}/api/documents`);

  if (!response.ok) {
    throw new Error(`Could not load documents: ${response.status}`);
  }

  return response.json();
}

/**
 * Upload a PDF using multipart/form-data.
 * The backend validates it and returns the saved document metadata.
 */
export async function uploadPdf(file: File): Promise<UploadedDocument> {
  // FormData matches FastAPI's `UploadFile = File(...)` parameter.
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/documents`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * Delete a saved document (both its metadata and stored file).
 * Throws when the backend rejects the request.
 */
export async function deleteDocument(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/documents/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Delete failed with status ${response.status}`);
  }
}

/**
 * Ask the backend LLM a question about the current document.
 * Only the text of saved highlights is sent as context; empty texts are skipped.
 */
export async function queryLLM(
  highlights: IHighlight[],
  message: string,
): Promise<string> {
  const response = await fetch(`${API_URL}/api/trial/groq`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      highlightedContents: highlights
        .map((highlight) => highlight.content.text)
        .filter((text): text is string => Boolean(text)),
      message,
    }),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  // The backend responds with `{ reply: string }`.
  const data = await response.json();
  return data.reply;
}
