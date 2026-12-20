import { useEffect, useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { Highlight, PdfHighlighter, PdfLoader, Tip } from "react-pdf-highlighter";
import type { IHighlight } from "react-pdf-highlighter";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "react-pdf-highlighter/dist/style.css";

type OpenDocument = {
  file: File;
  url: string;
};

function App() {
  const [document, setDocument] = useState<OpenDocument | null>(null);
  const [highlights, setHighlights] = useState<IHighlight[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [scrollToHighlight, setScrollToHighlight] = useState<((highlight: IHighlight) => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (document) URL.revokeObjectURL(document.url);
    };
  }, [document]);

  function openFile(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Choose a PDF document to open.");
      return;
    }

    setUploadError("");
    setHighlights([]);
    setScrollToHighlight(null);
    setDocument({ file, url: URL.createObjectURL(file) });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    openFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsDragging(false);
    openFile(event.dataTransfer.files[0]);
  }

  function addHighlight(highlight: IHighlight) {
    setHighlights((current) => [...current, highlight]);
  }

  function removeHighlight(id: string) {
    setHighlights((current) => current.filter((highlight) => highlight.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#f4f3ee] font-sans text-[#1d3028]">
      <header className="flex h-[4.5rem] items-center justify-between border-b border-[#d9ded6] bg-white px-5 sm:px-8">
        <a className="flex items-center gap-2.5 font-serif text-[1.65rem] font-semibold tracking-tight" href="/" aria-label="Folio home">
          <span className="grid size-8 place-items-center bg-[#234c3b] font-sans text-base font-semibold text-white">F</span>
          <span>folio</span>
        </a>
        <div className="hidden border-l border-[#d9ded6] pl-5 text-[10px] font-semibold tracking-[0.2em] text-[#758078] sm:block">DOCUMENT READER</div>
        <button className="inline-flex h-10 items-center gap-2 bg-[#234c3b] px-4 text-sm font-medium text-white transition-colors hover:bg-[#173c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b]" onClick={() => fileInputRef.current?.click()}>
          <span aria-hidden="true" className="text-lg leading-none">＋</span> Open PDF
        </button>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          aria-label="Choose a PDF document"
        />
      </header>

      <section
        className={`relative flex min-h-[calc(100vh-4.5rem)] flex-col ${isDragging ? "ring-2 ring-inset ring-[#56886b]" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={handleDrop}
      >
        {!document ? (
          <div className="flex min-h-[calc(100vh-4.5rem)] flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-8 text-[10px] font-semibold tracking-[0.24em] text-[#718078]">YOUR READING DESK</div>
            <div className="mb-7 grid size-16 place-items-center border border-dashed border-[#9aab9e] bg-white text-3xl font-light text-[#456b54]" aria-hidden="true">↑</div>
            <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-[#1d3028] sm:text-5xl">Bring a document<br />into focus.</h1>
            <p className="mt-4 text-sm text-[#68756d]">Open a PDF to read and mark up pages.</p>
            <button className="mt-8 inline-flex h-11 items-center gap-3 bg-[#234c3b] px-5 text-sm font-medium text-white transition-colors hover:bg-[#173c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b]" onClick={() => fileInputRef.current?.click()}>
              Choose a PDF <span aria-hidden="true">↗</span>
            </button>
            <div className="mt-5 text-xs text-[#818a83]">or drop a PDF anywhere in this window</div>
            {uploadError && <p className="mt-5 text-sm text-red-700" role="alert">{uploadError}</p>}
          </div>
        ) : (
          <>
            <div className="flex min-h-[4.25rem] flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#d9ded6] bg-white px-4 py-3 sm:px-7">
              <div className="grid h-7 w-10 shrink-0 place-items-center bg-[#e6eee7] text-[10px] font-bold tracking-wider text-[#315d42]">PDF</div>
              <div className="min-w-0 flex-1 truncate text-sm font-medium" title={document.file.name}>{document.file.name}</div>
              <div className="flex items-center gap-2 text-xs text-[#748078]">
                {(document.file.size / (1024 * 1024)).toFixed(1)} MB
                <span className="text-[#c0c8c0]">/</span>
                {highlights.length} {highlights.length === 1 ? "highlight" : "highlights"}
              </div>
              <button
                className="ml-auto h-9 border border-[#d9ded6] px-3 text-xs font-medium text-[#365442] transition-colors hover:border-[#234c3b] hover:bg-[#f4f7f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b]"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Open a different PDF"
              >
                Replace PDF
              </button>
            </div>
            <div className="grid min-h-[calc(100vh-8.75rem)] flex-1 grid-cols-1 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_19rem]">
              <section className="relative min-h-[65vh] overflow-hidden bg-[#e8e9e5] lg:min-h-0" aria-label="PDF reader">
                <PdfLoader
                  url={document.url}
                  workerSrc={workerSrc}
                  beforeLoad={<div className="grid h-full min-h-[65vh] place-items-center text-sm text-[#68756d]">Preparing your document…</div>}
                  errorMessage={<div className="grid h-full min-h-[65vh] place-items-center text-sm text-red-700">This PDF could not be opened.</div>}
                >
                  {(pdfDocument) => (
                    <PdfHighlighter
                      pdfDocument={pdfDocument}
                      highlights={highlights}
                      onScrollChange={() => {}}
                      scrollRef={setScrollToHighlight}
                      enableAreaSelection={(event) => event.altKey}
                      highlightTransform={(highlight, _index, _setTip, _hideTip, _viewportToScaled, _screenshot, isScrolledTo) => (
                        <Highlight
                          position={highlight.position}
                          comment={highlight.comment}
                          isScrolledTo={isScrolledTo}
                        />
                      )}
                      onSelectionFinished={(position, content, hideTipAndSelection, transformSelection) => (
                        <Tip
                          onOpen={transformSelection}
                          onConfirm={(comment) => {
                            addHighlight({
                              id: crypto.randomUUID(),
                              position,
                              content,
                              comment,
                            });
                            hideTipAndSelection();
                          }}
                        />
                      )}
                    />
                  )}
                </PdfLoader>
              </section>
              <aside className="flex min-h-56 flex-col border-t border-[#d9ded6] bg-[#fbfbf8] lg:min-h-0 lg:border-l lg:border-t-0" aria-label="Highlights">
                <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#e2e5df] px-5">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-[#65736a]">ANNOTATIONS</span>
                  <span className="grid size-7 place-items-center bg-[#e9eee8] text-xs font-semibold tabular-nums text-[#315d42]">{highlights.length.toString().padStart(2, "0")}</span>
                </div>
                {highlights.length === 0 ? (
                  <div className="flex flex-1 flex-col items-start justify-center px-5 py-8">
                    <span className="mb-5 h-px w-8 bg-[#86a08c]" />
                    <p className="font-serif text-xl leading-snug text-[#34493b]">Your highlights<br />will gather here.</p>
                    <span className="mt-3 text-xs leading-relaxed text-[#7b857d]">Select text on the page to add one.</span>
                  </div>
                ) : (
                  <ul className="flex-1 divide-y divide-[#e5e8e2] overflow-y-auto">
                    {highlights.map((highlight) => (
                      <li className="group flex items-start gap-1 px-4 py-4" key={highlight.id}>
                        <button
                          className="flex min-w-0 flex-1 flex-col items-start gap-2 text-left focus-visible:outline-2 focus-visible:outline-[#56886b]"
                          onClick={() => scrollToHighlight?.(highlight)}
                        >
                          <span className="text-[9px] font-semibold tracking-[0.18em] text-[#78867b]">PAGE {highlight.position.pageNumber}</span>
                          <span className="line-clamp-4 text-sm leading-relaxed text-[#34443a]">
                            {highlight.content.text || highlight.comment.text || "Area highlight"}
                          </span>
                        </button>
                        <button
                          className="grid size-7 shrink-0 place-items-center text-lg leading-none text-[#879188] opacity-70 transition-colors hover:bg-[#f0e6e2] hover:text-[#9d4337] focus-visible:outline-2 focus-visible:outline-[#9d4337] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                          onClick={() => removeHighlight(highlight.id)}
                          aria-label="Remove highlight"
                          title="Remove highlight"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-[#e2e5df] px-5 py-3 text-[10px] leading-relaxed text-[#818a83]">Hold Alt while dragging to mark an area.</div>
              </aside>
            </div>
          </>
        )}
        {isDragging && <div className="pointer-events-none absolute inset-3 z-10 grid place-items-center border-2 border-dashed border-[#56886b] bg-[#f4f7f0]/95 font-serif text-3xl text-[#234c3b]">Drop PDF to open</div>}
      </section>
    </main>
  );
}

export default App;
