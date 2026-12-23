import { useState, type DragEvent, type FormEvent } from "react";
import "react-pdf-highlighter/dist/style.css";
import { DocumentChat } from "./components/DocumentChat";
import { DropOverlay } from "./components/DropOverlay";
import { EmptyState } from "./components/EmptyState";
import { Header } from "./components/Header";
import { PdfReader } from "./components/PdfReader";
import { SourcesSidebar } from "./components/SourcesSidebar";
import { useChat } from "./hooks/useChat";
import { useDocumentLibrary } from "./hooks/useDocumentLibrary";
import { useHighlights } from "./hooks/useHighlights";

/**
 * Root component: wires the document library, PDF reader and chat together.
 * All shared state lives in the hooks below; this file only composes the UI.
 */
function App() {
  // --- Feature state -------------------------------------------------------
  // Highlights created in the PDF reader (and the reader's scroll callback).
  const {
    highlights,
    scrollToHighlight,
    setScrollToHighlight,
    addHighlight,
    removeHighlight,
    resetHighlights,
  } = useHighlights();

  // Chat messages, composer text and sending state.
  const {
    chatMessages,
    chatInput,
    isSending,
    setChatInput,
    sendChatMessage,
    resetChat,
  } = useChat();

  /** Clear everything that belongs to the previously open document. */
  function resetWorkspace() {
    resetHighlights();
    resetChat();
  }

  // Document list, current document, upload/delete and the file input ref.
  const {
    document,
    documents,
    uploadError,
    fileInputRef,
    openFile,
    openUploadedDocument,
    handleDeleteDocument,
    handleFileChange,
  } = useDocumentLibrary({ onResetWorkspace: resetWorkspace });

  // Drag-and-drop overlay state for the main workspace area.
  const [isDragging, setIsDragging] = useState(false);

  /** Handle files dropped anywhere in the workspace section. */
  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setIsDragging(false);
    openFile(event.dataTransfer.files[0]);
  }

  /** Adapt the chat form event so it can use the current highlights. */
  function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    sendChatMessage(event, highlights);
  }

  // --- Layout --------------------------------------------------------------
  return (
    // Full-height page shell with the app's warm off-white background.
    <main className="min-h-screen bg-[#f4f3ee] font-sans text-[#1d3028]">
      {/* Top bar: branding and the "Add source" file picker trigger. */}
      <Header
        document={document}
        fileInputRef={fileInputRef}
        onFileChange={handleFileChange}
      />

      {/* Main workspace. Also acts as the drop target for PDFs. */}
      <section
        className={`relative flex min-h-[calc(100vh-4.5rem)] flex-col ${isDragging ? "ring-2 ring-inset ring-[#56886b]" : ""}`}
        onDragEnter={(event) => {
          // Show the drop overlay as soon as a file enters the workspace.
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          // Only hide the overlay when leaving the section itself, not its children.
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setIsDragging(false);
        }}
        onDrop={handleDrop}
      >
        {!document ? (
          // No document open: show the upload prompt/empty state.
          <EmptyState
            uploadError={uploadError}
            onChoosePdf={() => fileInputRef.current?.click()}
          />
        ) : (
          // Document open: three-column reading workspace
          // (sources sidebar | PDF reader | document chat).
          <div className="grid min-h-[calc(100vh-4.5rem)] flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[15rem_minmax(0,1fr)_22rem]">
            {/* Left column: saved source list and notebook counters. */}
            <SourcesSidebar
              documents={documents}
              selectedDocumentId={document.id}
              highlightCount={highlights.length}
              onSelectDocument={openUploadedDocument}
              onAddSource={() => fileInputRef.current?.click()}
              onDeleteDocument={handleDeleteDocument}
            />

            {/* Center column: renders the PDF and lets users create highlights. */}
            <PdfReader
              document={document}
              highlights={highlights}
              onAddHighlight={addHighlight}
              onScrollRefChange={setScrollToHighlight}
            />

            {/* Right column: chat about the PDF plus the saved highlights list. */}
            <DocumentChat
              fileName={document.name}
              highlights={highlights}
              isSending={isSending}
              chatMessages={chatMessages}
              chatInput={chatInput}
              scrollToHighlight={scrollToHighlight}
              onChatInputChange={setChatInput}
              onSendMessage={handleSendMessage}
              onRemoveHighlight={removeHighlight}
            />
          </div>
        )}

        {/* Semi-transparent overlay shown while dragging a file over the page. */}
        {isDragging && <DropOverlay />}
      </section>
    </main>
  );
}

export default App;
