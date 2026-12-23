import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  deleteDocument,
  documentFileUrl,
  listDocuments,
  uploadPdf,
} from "../api";
import type { OpenDocument, UploadedDocument } from "../types";

/** Convert backend document metadata into the shape used by the PDF reader. */
function toOpenDocument(document: UploadedDocument): OpenDocument {
  return {
    id: document.id,
    name: document.original_name,
    size: document.size_bytes,
    url: documentFileUrl(document.id),
  };
}

type UseDocumentLibraryOptions = {
  /** Called whenever the opened document changes so highlights/chat can reset. */
  onResetWorkspace: () => void;
};

/**
 * Owns the document library: the list of saved documents, the currently open
 * document, upload/delete/open actions and the hidden file input ref.
 */
export function useDocumentLibrary({ onResetWorkspace }: UseDocumentLibraryOptions) {
  const [document, setDocument] = useState<OpenDocument | null>(null);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Release locally created blob URLs when the open document changes/unmounts.
  useEffect(() => {
    const url = document?.url;
    return () => {
      if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
    };
  }, [document?.url]);

  // On first mount, load saved documents and open the most recent one.
  useEffect(() => {
    let cancelled = false;

    listDocuments()
      .then((savedDocuments) => {
        // Ignore the response if this effect was cleaned up (StrictMode/unmount).
        if (cancelled) return;
        setDocuments(savedDocuments);
        setDocument(
          (current) =>
            current ?? (savedDocuments[0] ? toOpenDocument(savedDocuments[0]) : null),
        );
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /** Reset upload errors plus the PDF reader/chat state tied to a document. */
  function resetDocumentState() {
    setUploadError("");
    onResetWorkspace();
  }

  /** Switch to a document from the sidebar; do nothing if it is already open. */
  function openUploadedDocument(savedDocument: UploadedDocument) {
    if (document?.id === savedDocument.id) return;
    resetDocumentState();
    setDocument(toOpenDocument(savedDocument));
  }

  /** Delete a saved document and fall back to the next remaining one. */
  async function handleDeleteDocument(savedDocument: UploadedDocument) {
    try {
      await deleteDocument(savedDocument.id);
    } catch (err) {
      console.error(err);
      return;
    }

    const remaining = documents.filter((item) => item.id !== savedDocument.id);
    setDocuments(remaining);

    // Only reset the reader when the deleted document was the open one.
    if (document?.id === savedDocument.id) {
      resetDocumentState();
      setDocument(remaining[0] ? toOpenDocument(remaining[0]) : null);
    }
  }

  /** Validate a dropped/chosen file, preview it locally, then upload it. */
  function openFile(file: File | undefined) {
    if (!file) return;

    // Reject anything that is neither MIME-typed nor named as a PDF.
    if (
      file.type !== "application/pdf" &&
      !file.name.toLocaleLowerCase().endsWith(".pdf")
    ) {
      setUploadError("Choose a PDF document to open.");
      return;
    }

    // Clear previous document state and show the local file immediately.
    resetDocumentState();
    const url = URL.createObjectURL(file);
    setDocument({ id: null, name: file.name, size: file.size, url });

    // Upload in the background; once saved, replace the placeholder id/name
    // with the server response while keeping the local preview URL.
    uploadPdf(file)
      .then((saved) => {
        setDocuments((current) => [
          saved,
          ...current.filter((item) => item.id !== saved.id),
        ]);
        setDocument((current) =>
          current?.url === url
            ? {
                id: saved.id,
                name: saved.original_name,
                size: saved.size_bytes,
                url: current.url,
              }
            : current,
        );
      })
      .catch((err) => {
        console.error(err);
        setUploadError("Could not save the PDF to the server");
      });
  }

  /** Handle the hidden file input's change event, then clear it for reuse. */
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    openFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  return {
    document,
    documents,
    uploadError,
    fileInputRef,
    openFile,
    openUploadedDocument,
    handleDeleteDocument,
    handleFileChange,
  };
}
