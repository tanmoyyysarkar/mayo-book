import { useState } from "react";
import type { IHighlight } from "react-pdf-highlighter";
import type { ScrollToHighlight } from "../types";

/**
 * Owns the highlights created inside the PDF reader and the callback used to
 * scroll the reader to a selected highlight.
 */
export function useHighlights() {
  const [highlights, setHighlights] = useState<IHighlight[]>([]);
  const [scrollToHighlight, setScrollToHighlight] =
    useState<ScrollToHighlight>(null);

  /**
   * Add a new highlight (text selection or area selection) to the list.
   * Payload shape created by `PdfReader`:
   * {
   *   id: string,                          // crypto.randomUUID()
   *   position: {
   *     pageNumber: number,
   *     boundingRect: { left, top, width, height, pageNumber? },
   *     rects: Array<{ left, top, width, height, pageNumber? }>,
   *     usePdfCoordinates?: boolean,
   *   },
   *   content: {
   *     text?: string,                     // selected text
   *     image?: string,                    // area-highlight screenshot (base64)
   *   },
   *   comment: { text: string, emoji: string },
   * }
   */
  function addHighlight(highlight: IHighlight) {
    const newHighlights = [...highlights, highlight];
    setHighlights(newHighlights);
    // Kept from the original behaviour so newly added highlights are visible in devtools.
    console.log(newHighlights);
  }

  /** Remove a single highlight by its id. */
  function removeHighlight(id: string) {
    setHighlights((current) =>
      current.filter((highlight) => highlight.id !== id),
    );
  }

  /** Clear highlights and forget the reader's scroll callback (on document switch). */
  function resetHighlights() {
    setHighlights([]);
    setScrollToHighlight(null);
  }

  return {
    highlights,
    scrollToHighlight,
    setScrollToHighlight,
    addHighlight,
    removeHighlight,
    resetHighlights,
  };
}
