import { LoaderCircle, TriangleAlert } from "lucide-react";
import { Highlight, PdfHighlighter, PdfLoader } from "react-pdf-highlighter";
import type { IHighlight } from "react-pdf-highlighter";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { OpenDocument } from "../types";

type PdfReaderProps = {
  /** The document currently open in the reader. */
  document: OpenDocument;
  /** Highlights to draw on top of the PDF pages. */
  highlights: IHighlight[];
  /** Called when the user finishes selecting text/area to create a highlight. */
  onAddHighlight: (highlight: IHighlight) => void;
  /** Gives the reader a way to register its "scroll to highlight" callback. */
  onScrollRefChange: (scrollToHighlight: (highlight: IHighlight) => void) => void;
};

/**
 * Center column of the reading workspace.
 * Shows the document header, loads the PDF with PDF.js (via PdfLoader) and
 * renders it with PdfHighlighter so text/area selections become highlights.
 */
export function PdfReader({ document, highlights, onAddHighlight, onScrollRefChange }: PdfReaderProps) {
  return (
    <section className="relative flex min-h-[65vh] min-w-0 flex-1 flex-col overflow-hidden bg-[#e8e9e5] lg:min-h-0" aria-label="PDF reader">
      {/* Reader header: file name, highlight count and PDF badge */}
      <div className="flex min-h-14 shrink-0 items-center gap-3 border-b border-[#d9ded6] bg-white px-4 sm:px-5">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-[#263a2e]" title={document.name}>{document.name}</h2>
          <p className="mt-0.5 text-[10px] text-[#78837b]">{highlights.length} {highlights.length === 1 ? "highlight" : "highlights"} in this source</p>
        </div>
        <span className="hidden h-7 items-center border border-[#d9ded6] px-2 text-[10px] font-medium text-[#526b59] sm:inline-flex">PDF</span>
      </div>

      {/* PdfLoader downloads/parses the PDF and renders loading/error states */}
      <PdfLoader
        url={document.url}
        workerSrc={workerSrc}
        beforeLoad={<div className="grid h-full min-h-[65vh] place-items-center text-sm text-[#68756d]"><span className="inline-flex items-center gap-2"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Preparing your document…</span></div>}
        errorMessage={<div className="grid h-full min-h-[65vh] place-items-center text-sm text-red-700"><span className="inline-flex items-center gap-2"><TriangleAlert aria-hidden="true" className="size-4" />This PDF could not be opened.</span></div>}
      >
        {(pdfDocument) => (
          // Once the PDF is loaded, render highlightable pages on top of it.
          <PdfHighlighter
            pdfDocument={pdfDocument}
            highlights={highlights}
            // No-op scroll listener; kept to satisfy the component API.
            onScrollChange={() => {}}
            // Let the parent store the scroll-to-highlight function.
            scrollRef={onScrollRefChange}
            // Area highlights are created by holding Alt while selecting.
            enableAreaSelection={(event) => event.altKey}
            // Draw each saved highlight using the library's default component.
            highlightTransform={(highlight, _index, _setTip, _hideTip, _viewportToScaled, _screenshot, isScrolledTo) => (
              <Highlight
                position={highlight.position}
                comment={highlight.comment}
                isScrolledTo={isScrolledTo}
              />
            )}
            // Called when a text/area selection finishes: turn it into a highlight.
            onSelectionFinished={(position, content, hideTipAndSelection) => {
              onAddHighlight({
                id: crypto.randomUUID(),
                position,
                content,
                comment: { text: "", emoji: "" },
              });
              // Hide the selection tooltip and clear the browser selection.
              hideTipAndSelection();
              return null;
            }}
          />
        )}
      </PdfLoader>
    </section>
  );
}
