import type { IHighlight } from "react-pdf-highlighter";

/**
 * A document currently open in the PDF reader.
 * `id` is null briefly while a freshly dropped file is being uploaded.
 */
export type OpenDocument = {
  id: string | null;
  name: string;
  size: number;
  url: string;
};

/**
 * Metadata for a PDF already stored on the backend.
 * Mirrors the `DocumentOut` response schema from the API.
 */
export type UploadedDocument = {
  id: string;
  original_name: string;
  size_bytes: number;
  created_at: string;
};

/** One message shown in the document chat panel. */
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

/**
 * Function installed by `PdfHighlighter` to scroll to a highlight.
 * It stays null until the PDF reader mounts and registers its callback.
 */
export type ScrollToHighlight = ((highlight: IHighlight) => void) | null;
