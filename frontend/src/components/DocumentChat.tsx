import { ArrowUp, Highlighter, LoaderCircle, Sparkles, X } from "lucide-react";
import type { FormEvent } from "react";
import type { IHighlight } from "react-pdf-highlighter";
import type { ChatMessage, ScrollToHighlight } from "../types";

type DocumentChatProps = {
  /** Name of the open document (shown under the chat title). */
  fileName: string;
  /** Saved highlights for the open document. */
  highlights: IHighlight[];
  /** True while waiting for the LLM reply. */
  isSending: boolean;
  /** Conversation messages to render. */
  chatMessages: ChatMessage[];
  /** Controlled value of the question textarea. */
  chatInput: string;
  /** Scroll callback registered by the PDF reader (null until mounted). */
  scrollToHighlight: ScrollToHighlight;
  /** Update the controlled textarea value. */
  onChatInputChange: (value: string) => void;
  /** Submit the chat form. */
  onSendMessage: (event: FormEvent<HTMLFormElement>) => void;
  /** Delete a highlight by id. */
  onRemoveHighlight: (id: string) => void;
};

/** Small assistant avatar used next to the intro and assistant replies. */
function AssistantAvatar() {
  return (
    <span className="grid size-7 shrink-0 place-items-center bg-[#234c3b] text-white" aria-hidden="true">
      <Sparkles className="size-3.5" />
    </span>
  );
}

/**
 * Right column of the reading workspace.
 * Renders the chat transcript, the list of saved highlights (click to jump to
 * them in the PDF, X to remove) and the question composer at the bottom.
 */
export function DocumentChat({
  fileName,
  highlights,
  isSending,
  chatMessages,
  chatInput,
  scrollToHighlight,
  onChatInputChange,
  onSendMessage,
  onRemoveHighlight,
}: DocumentChatProps) {
  return (
    <aside className="flex min-h-[26rem] flex-col border-t border-[#d9ded6] bg-[#fbfbf8] lg:min-h-0 lg:border-l lg:border-t-0" aria-label="Document chat">
      {/* Chat header: title, truncated file name and highlight count badge */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#e2e5df] px-5">
        <div>
          <h2 className="text-sm font-semibold text-[#263a2e]">Document chat</h2>
          <p className="mt-0.5 max-w-64 truncate text-[11px] text-[#78837b]" title={fileName}>{fileName}</p>
        </div>
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-[#dce3db] px-2 text-xs font-medium tabular-nums text-[#526b59]" title={`${highlights.length} highlights`}>
          <Highlighter aria-hidden="true" className="size-3.5" />
          {highlights.length}
        </span>
      </div>

      {/* Scrollable transcript area */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
        {/* Static intro bubble from the assistant */}
        <div className="flex items-start gap-2.5">
          <AssistantAvatar />
          <p className="max-w-[90%] bg-[#eef1eb] px-3 py-2.5 text-sm leading-relaxed text-[#34443a]">
            Ask a question about this document. Select text in the PDF to save a highlight for reference.
          </p>
        </div>

        {/* Conversation messages: user bubbles align right, assistant bubbles left */}
        {chatMessages.map((message) => (
          <div className={`flex ${message.role === "user" ? "justify-end" : "items-start gap-2.5"}`} key={message.id}>
            {/* Assistant messages get an avatar; user messages do not */}
            {message.role === "assistant" && <AssistantAvatar />}
            <p className={`max-w-[88%] px-3 py-2.5 text-sm leading-relaxed ${message.role === "user" ? "bg-[#e6eee7] text-[#263a2e]" : "bg-[#eef1eb] text-[#66746a]"}`}>
              {message.text}
            </p>
          </div>
        ))}

        {/* Saved highlights section (hidden until at least one exists) */}
        {highlights.length > 0 && (
          <section className="border-t border-[#e2e5df] pt-4" aria-label="Saved highlights">
            <h3 className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#78867b]">
              <Highlighter aria-hidden="true" className="size-3" />
              SAVED HIGHLIGHTS
            </h3>
            <ul className="space-y-2">
              {highlights.map((highlight) => (
                <li className="group flex items-start gap-1 border border-[#e2e5df] bg-white p-2.5" key={highlight.id}>
                  {/* Clicking the excerpt scrolls the PDF to this highlight */}
                  <button
                    className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-[#56886b]"
                    onClick={() => scrollToHighlight?.(highlight)}
                  >
                    <span className="text-[9px] font-semibold tracking-[0.12em] text-[#78867b]">PAGE {highlight.position.pageNumber}</span>
                    {/* Show selected text, comment text or a fallback for area highlights */}
                    <span className="line-clamp-3 text-xs leading-relaxed text-[#34443a]">
                      {highlight.content.text || highlight.comment.text || "Area highlight"}
                    </span>
                  </button>
                  {/* Remove this highlight from the list */}
                  <button
                    className="grid size-6 shrink-0 place-items-center text-base leading-none text-[#879188] transition-colors hover:text-[#9d4337] focus-visible:outline-2 focus-visible:outline-[#9d4337]"
                    onClick={() => onRemoveHighlight(highlight.id)}
                    aria-label="Remove highlight"
                    title="Remove highlight"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Composer: question textarea + send button + status hint */}
      <form className="shrink-0 border-t border-[#e2e5df] bg-white p-3" onSubmit={onSendMessage}>
        <label className="sr-only" htmlFor="document-question">Ask about this document</label>
        <textarea
          id="document-question"
          className="min-h-20 w-full resize-y border border-[#d9ded6] bg-[#fbfbf8] px-3 py-2.5 text-sm leading-relaxed text-[#263a2e] outline-none placeholder:text-[#89928b] focus:border-[#56886b]"
          placeholder="Ask anything about this document..."
          value={chatInput}
          onChange={(event) => onChatInputChange(event.target.value)}
          rows={3}
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          {/* Status hint: spinner while sending, otherwise a short explanation */}
          <span className="inline-flex items-center gap-1.5 text-[10px] leading-relaxed text-[#818a83]">
            {isSending && <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />}
            {isSending ? "Thinking..." : "Answers use your saved highlights."}
          </span>
          {/* Submit is disabled for empty input or while a request is in flight */}
          <button
            className="grid size-9 shrink-0 place-items-center bg-[#234c3b] text-lg text-white transition-colors hover:bg-[#173c2c] disabled:cursor-not-allowed disabled:bg-[#d5ddd5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234c3b]"
            type="submit"
            disabled={!chatInput.trim() || isSending}
            aria-label="Send question"
            title="Send question"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        </div>
      </form>
    </aside>
  );
}
