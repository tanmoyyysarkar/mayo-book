import type { ChangeEvent, RefObject } from "react";
import { Plus } from "lucide-react";
import type { OpenDocument } from "../types";

type HeaderProps = {
  /** Currently open document (null on the empty state). */
  document: OpenDocument | null;
  /** Ref to the hidden <input type="file"> that opens the file picker. */
  fileInputRef: RefObject<HTMLInputElement | null>;
  /** Called after the user picks a file from the hidden input. */
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * Top application bar.
 * Renders the Mayo-Book brand, a small notebook subtitle and the
 * "Add source" button that triggers the hidden PDF file input.
 */
export function Header({ document, fileInputRef, onFileChange }: HeaderProps) {
  return (
    <header className="flex h-[4.5rem] items-center justify-between gap-4 border-b border-[#d9ded6] bg-white px-4 sm:px-7">
      {/* Left side: brand link + notebook title */}
      <div className="flex min-w-0 items-center gap-3">
        <a className="flex shrink-0 items-center gap-2.5 font-serif text-2xl font-semibold tracking-tight" href="/" aria-label="Mayo-Book home">
          {/* Logo mark */}
          <span className="grid size-8 place-items-center bg-[#234c3b] font-sans text-base font-semibold text-white">M</span>
          <span>Mayo-Book</span>
        </a>
        {/* Vertical divider (hidden on small screens) */}
        <span className="hidden h-8 border-l border-[#d9ded6] sm:block" />
        {/* Title changes based on whether a document is open */}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#263a2e]">Research notebook</p>
          <p className="hidden text-[11px] text-[#78837b] sm:block">{document ? "Untitled project" : "A focused space for your sources"}</p>
        </div>
      </div>

      {/* Right side: programmatically clicks the hidden file input */}
      <button className="inline-flex h-9 shrink-0 items-center gap-2 bg-[#234c3b] px-3 text-xs font-medium text-white transition-colors hover:bg-[#173c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b] sm:h-10 sm:px-4 sm:text-sm" onClick={() => fileInputRef.current?.click()}>
        <Plus aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} /> Add source
      </button>

      {/* Hidden file picker; the ref is shared with the sidebar/empty state */}
      <input
        ref={fileInputRef}
        className="sr-only"
        type="file"
        accept="application/pdf,.pdf"
        onChange={onFileChange}
        aria-label="Choose a PDF document"
      />
    </header>
  );
}
