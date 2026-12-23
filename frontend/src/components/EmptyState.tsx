import { ArrowUpRight, Upload } from "lucide-react";

type EmptyStateProps = {
  /** Error message shown when a chosen/dropped file could not be accepted. */
  uploadError: string;
  /** Opens the hidden PDF file picker. */
  onChoosePdf: () => void;
};

/**
 * Landing screen shown when no document is open.
 * Explains the app, offers a "Choose a PDF" button and shows upload errors.
 */
export function EmptyState({ uploadError, onChoosePdf }: EmptyStateProps) {
  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col items-center justify-center px-6 py-16 text-center">
      {/* Small uppercase eyebrow label */}
      <div className="mb-8 text-[10px] font-semibold tracking-[0.24em] text-[#718078]">YOUR READING DESK</div>

      {/* Decorative upload icon inside a dashed square */}
      <div className="mb-7 grid size-16 place-items-center border border-dashed border-[#9aab9e] bg-white text-[#456b54]" aria-hidden="true">
        <Upload className="size-7" strokeWidth={1.5} />
      </div>

      {/* Headline and supporting copy */}
      <h1 className="font-serif text-4xl leading-[1.08] tracking-tight text-[#1d3028] sm:text-5xl">Bring a document<br />into focus.</h1>
      <p className="mt-4 text-sm text-[#68756d]">Open a PDF to read and mark up pages.</p>

      {/* Primary action: opens the file picker */}
      <button className="mt-8 inline-flex h-11 items-center gap-3 bg-[#234c3b] px-5 text-sm font-medium text-white transition-colors hover:bg-[#173c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b]" onClick={onChoosePdf}>
        Choose a PDF <ArrowUpRight aria-hidden="true" className="size-4" />
      </button>

      {/* Hint about drag-and-drop */}
      <div className="mt-5 text-xs text-[#818a83]">or drop a PDF anywhere in this window</div>

      {/* Validation/upload error from the document hook */}
      {uploadError && <p className="mt-5 text-sm text-red-700" role="alert">{uploadError}</p>}
    </div>
  );
}
