import { FileText, Highlighter, Plus, Trash2 } from "lucide-react";
import type { UploadedDocument } from "../types";

type SourcesSidebarProps = {
  /** All documents saved on the backend. */
  documents: UploadedDocument[];
  /** Id of the document currently open (null while a new upload is pending). */
  selectedDocumentId: string | null;
  /** Number of highlights in the open document (shown in the footer). */
  highlightCount: number;
  /** Open a document when its row is clicked. */
  onSelectDocument: (document: UploadedDocument) => void;
  /** Trigger the file picker from the "Add source" button. */
  onAddSource: () => void;
  /** Delete a document from the backend. */
  onDeleteDocument: (document: UploadedDocument) => void;
};

/**
 * Left column of the reading workspace.
 * Lists saved PDF sources, allows selecting/deleting/adding sources and
 * shows notebook counters at the bottom.
 */
export function SourcesSidebar({
  documents,
  selectedDocumentId,
  highlightCount,
  onSelectDocument,
  onAddSource,
  onDeleteDocument,
}: SourcesSidebarProps) {
  // Count how many documents match the selected id (0 or 1 in practice).
  const selectedCount = documents.filter((document) => document.id === selectedDocumentId).length;

  return (
    <aside className="flex flex-col border-b border-[#d9ded6] bg-[#fbfbf8] lg:min-h-0 lg:border-b-0 lg:border-r" aria-label="Sources">
      {/* Sidebar header with total source count */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#e2e5df] px-4">
        <h2 className="text-sm font-semibold text-[#263a2e]">Sources</h2>
        <span className="text-xs tabular-nums text-[#78837b]">{documents.length}</span>
      </div>

      {/* Scrollable source list + add-source button */}
      <div className="flex-1 overflow-y-auto p-3">
        {documents.length === 0 ? (
          // Empty message when nothing is saved yet
          <p className="px-1 py-2 text-xs text-[#78837b]">No sources yet.</p>
        ) : (
          // One row per saved document
          <ul className="space-y-2">
            {documents.map((document) => {
              const isSelected = document.id === selectedDocumentId;
              return (
                <li className="relative" key={document.id}>
                  {/* Main clickable area: select this source */}
                  <button
                    className={`flex w-full items-start gap-2.5 border p-3 pr-9 text-left transition-colors hover:border-[#9aab9e] focus-visible:outline-2 focus-visible:outline-[#56886b] ${
                      isSelected
                        ? "border-[#9aab9e] bg-[#eef1eb]"
                        : "border-transparent bg-transparent hover:bg-[#eef1eb]"
                    }`}
                    onClick={() => onSelectDocument(document)}
                    aria-pressed={isSelected}
                    title={document.original_name}
                  >
                    {/* Document icon */}
                    <span className="grid size-8 shrink-0 place-items-center bg-white text-[#315d42]">
                      <FileText aria-hidden="true" className="size-4" />
                    </span>
                    {/* File name + size in MB */}
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-[#263a2e]">{document.original_name}</span>
                      <span className="mt-1 block text-[10px] text-[#78837b]">{(document.size_bytes / (1024 * 1024)).toFixed(1)} MB · PDF source</span>
                    </span>
                  </button>

                  {/* Delete button positioned in the top-right corner of the row */}
                  <button
                    className="absolute top-1.5 right-1.5 grid size-6 place-items-center text-[#879188] transition-colors hover:text-[#9d4337] focus-visible:outline-2 focus-visible:outline-[#9d4337]"
                    type="button"
                    onClick={() => onDeleteDocument(document)}
                    aria-label={`Delete ${document.original_name}`}
                    title="Delete source"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Dashed button that opens the PDF file picker */}
        <button
          className="mt-2 flex h-9 w-full items-center justify-center gap-2 border border-dashed border-[#cbd4cb] text-xs font-medium text-[#526b59] transition-colors hover:border-[#56886b] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#56886b]"
          onClick={onAddSource}
        >
          <Plus aria-hidden="true" className="size-4 shrink-0" /> Add source
        </button>
      </div>

      {/* Footer counters: selected source and saved highlights */}
      <div className="mt-auto border-t border-[#e2e5df] px-4 py-4">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-[#78867b]">NOTEBOOK</p>
        {/* Selected-source counter */}
        <div className="mt-3 flex items-center justify-between text-xs text-[#526057]">
          <span className="inline-flex items-center gap-1.5">
            <FileText aria-hidden="true" className="size-3.5 text-[#78837b]" />
            Selected source
          </span>
          <span className="tabular-nums">{selectedCount}</span>
        </div>
        {/* Highlight counter */}
        <div className="mt-2 flex items-center justify-between text-xs text-[#526057]">
          <span className="inline-flex items-center gap-1.5">
            <Highlighter aria-hidden="true" className="size-3.5 text-[#78837b]" />
            Saved highlights
          </span>
          <span className="tabular-nums">{highlightCount}</span>
        </div>
      </div>
    </aside>
  );
}
