"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, ArrowRight, CornerDownLeft, Square, X } from "lucide-react";
import type { VerifiedSource } from "@/lib/schemas/workspace";
import { stripEvidenceMarkers } from "@/lib/chat/prompts";
import { dispatchPageJump } from "@/components/workspace/evidence";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessage {
  id: number | string;
  role: "user" | "assistant";
  content: string;
  sources?: VerifiedSource[];
}

const markdownComponents = {
  h1: ({ children }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="mb-2 mt-3 font-display text-base font-medium text-ink">
      {children}
    </h1>
  ),
  h2: ({ children }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mb-2 mt-3 font-display text-sm font-medium text-ink">
      {children}
    </h2>
  ),
  h3: ({ children }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="mb-1.5 mt-2 text-sm font-medium text-ink">{children}</h3>
  ),
  h4: ({ children }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4 className="mb-1 mt-1.5 text-xs font-medium text-slate-text">
      {children}
    </h4>
  ),
  p: ({ children }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-2 leading-relaxed last:mb-0">{children}</p>
  ),
  ul: ({ children }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-2.5 ml-4 list-disc space-y-1">{children}</ul>
  ),
  ol: ({ children }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-2.5 ml-4 list-decimal space-y-1">{children}</ol>
  ),
  li: ({ children }: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed">{children}</li>
  ),
  strong: ({ children }: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  blockquote: ({ children }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote className="my-2 border-l-2 border-primary pl-3 text-ink-tint">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3 border-rule" />,
  code: ({ children, className }: React.HTMLAttributes<HTMLElement>) => {
    const isBlock =
      className || (typeof children === "string" && children.includes("\n"));
    return isBlock ? (
      <pre className="my-2 overflow-x-auto rounded-lg border border-rule bg-surface-code p-3 font-mono text-xs text-canvas">
        <code>{children}</code>
      </pre>
    ) : (
      <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12px] font-medium text-ink">
        {children}
      </code>
    );
  },
  table: ({ children }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-2 overflow-x-auto">
      <table className="min-w-full divide-y divide-rule text-xs">
        {children}
      </table>
    </div>
  ),
  th: ({ children }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th className="bg-surface-deep px-2.5 py-1.5 text-left font-medium text-slate-text">
      {children}
    </th>
  ),
  td: ({ children }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td className="border-t border-rule px-2.5 py-1.5 text-ink-tint">
      {children}
    </td>
  ),
};

const DISCLAIMER =
  "Document-grounded analysis and practical insights. Informational, not legal advice.";

export function ChatDrawer({
  documentId,
  suggestedQuestions,
  disabledReason,
}: {
  documentId: string;
  suggestedQuestions: string[];
  disabledReason: string | null;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadedHistory, setLoadedHistory] = useState(false);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/conversations/by-document/${documentId}/messages`
        );
        if (!res.ok) return;
        const body = await res.json();
        if (!cancelled) {
          setMessages(body.messages as ChatMessage[]);
          setLoadedHistory(true);
        }
      } catch {
        /* history is additive; chat still works without it */
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [documentId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length, streamText]);

  async function send(question: string) {
    if (!question.trim() || streaming) return;
    setError(null);
    setInput("");
    setMessages((m) => [
      ...m,
      { id: `local-${Date.now()}`, role: "user", content: question },
    ]);
    setStreaming(true);
    setStreamText("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(
        `/api/conversations/by-document/${documentId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: question }),
          signal: controller.signal,
        }
      );

      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.error?.message ?? "Chat is temporarily unavailable."
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";
      let finalSources: VerifiedSource[] = [];

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const raw of events) {
          const lines = raw.split("\n");
          const event = lines.find((l) => l.startsWith("event: "))?.slice(7);
          const dataLine = lines.find((l) => l.startsWith("data: "))?.slice(6);
          if (!event || !dataLine) continue;
          const data = JSON.parse(dataLine);
          if (event === "delta") {
            assembled += data.t as string;
            setStreamText(stripEvidenceMarkers(assembled));
          } else if (event === "done") {
            finalSources = (data.sources ?? []) as VerifiedSource[];
            setMessages((m) => [
              ...m,
              {
                id: data.messageId as number,
                role: "assistant",
                content:
                  (data.content as string | undefined) ??
                  stripEvidenceMarkers(assembled),
                sources: finalSources,
              },
            ]);
            setStreamText("");
          } else if (event === "error") {
            throw new Error(
              data.code === "document_too_large"
                ? "Document too large for chat context."
                : data.code === "ai_capacity"
                  ? "The AI service has reached today's usage capacity. Please try again tomorrow."
                  : "The AI service could not answer. Your history is intact."
            );
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError(
          err instanceof Error && err.message
            ? err.message
            : "Chat failed. Retry with your last question."
        );
        setInput(question);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <section
      className="flex h-full min-h-0 flex-col bg-transparent"
      aria-label="Document chat"
    >
      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {!loadedHistory && (
          <div
            className="flex h-32 items-center justify-center text-xs text-stone"
            aria-live="polite"
          >
            <div className="mr-2.5 h-4 w-4 animate-spin rounded-full border-2 border-rule border-t-primary motion-reduce:animate-none" />
            <span>Loading conversation…</span>
          </div>
        )}

        {loadedHistory && messages.length === 0 && (
          <div className="py-6 text-center">
            <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-rule bg-surface text-primary">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-medium text-ink">
              Ask questions about this agreement
            </h3>
            <p className="mx-auto mb-6 mt-1.5 max-w-sm text-xs leading-relaxed text-slate-text">
              Every answer stays anchored to the extracted text and cites exact
              page numbers. Questions outside the document are declined.
            </p>

            {suggestedQuestions.length > 0 && (
              <div className="mx-auto max-w-md space-y-2 text-left">
                <p className="mb-2 text-xs font-medium text-stone">
                  Suggested questions
                </p>
                {suggestedQuestions.slice(0, 4).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void send(q)}
                    className="group flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-rule bg-canvas px-3.5 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-primary/50 hover:bg-paper focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <span>{q}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-stone transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`animate-panel-enter flex motion-reduce:animate-none ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                m.role === "user"
                  ? "max-w-[85%] rounded-tr-xs bg-ink text-canvas shadow-[var(--shadow-glass-pill)]"
                  : "max-w-[94%] rounded-tl-xs border border-rule bg-canvas text-ink"
              }`}
            >
              {m.role === "user" ? (
                <div className="whitespace-pre-wrap">{m.content}</div>
              ) : (
                <div className="text-[13px] leading-relaxed text-ink-tint">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {m.content}
                  </ReactMarkdown>
                </div>
              )}

              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-rule pt-2.5">
                  <span className="text-[11px] font-medium text-stone">
                    Citations
                  </span>
                  {m.sources.map((s) => {
                    const targetPage = s.correctedPage ?? s.page;
                    const citationTitle =
                      s.verification === "verified"
                        ? "This exact text was found on the cited page."
                        : s.verification === "verified_fuzzy"
                          ? "Found on the cited page allowing for minor extraction spacing."
                          : s.verification === "page_corrected"
                            ? "Quote found on a different page than cited."
                            : "This reference could not be found in document text. Treat with caution.";
                    return (
                      <div
                        key={`citation-${s.page}-${s.quote}`}
                        className="flex max-w-full items-center gap-1.5 rounded-lg border border-rule bg-surface/80 px-2 py-1 text-[11px]"
                      >
                        <a
                          href={`?page=${targetPage}#page-panel`}
                          onClick={(e) => {
                            e.preventDefault();
                            dispatchPageJump(targetPage);
                          }}
                          className="shrink-0 font-semibold text-evidence-blue no-underline hover:underline tabular-nums focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          Page {targetPage}
                        </a>
                        <span
                          title={citationTitle}
                          className={
                            s.verification === "unverified"
                              ? "font-bold text-primary"
                              : "font-bold text-status-success"
                          }
                        >
                          {s.verification === "verified" ||
                          s.verification === "verified_fuzzy"
                            ? "✓"
                            : s.verification === "page_corrected"
                              ? "→"
                              : "?"}
                        </span>
                        {s.quote && (
                          <span className="min-w-0 truncate text-slate-text">
                            &ldquo;{s.quote}&rdquo;
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {streaming && (
          <div className="flex justify-start">
            <div className="max-w-[94%] rounded-2xl rounded-tl-xs border border-rule bg-surface-deep px-4 py-3 text-[13px] leading-relaxed">
              <div className="text-[13px] leading-relaxed text-ink-tint">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {streamText || "…"}
                </ReactMarkdown>
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block font-bold text-primary"
                >
                  ▍
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          className="flex items-center justify-between border-t border-status-danger/30 bg-status-danger/10 px-4 py-2 text-xs text-status-danger"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss chat error"
            className="ml-2 rounded p-1 text-slate-text transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="border-t border-rule bg-paper/90 p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex flex-col gap-2"
        >
          <div className="relative flex items-end gap-2 rounded-xl border border-hairline-strong bg-canvas p-2 transition-colors focus-within:border-primary">
            <label htmlFor="chat-input" className="sr-only">
              Ask about this document
            </label>
            <textarea
              id="chat-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              placeholder={
                disabledReason ??
                "Ask about a clause, obligation, or deadline (Enter to send)"
              }
              disabled={Boolean(disabledReason) || streaming}
              maxLength={2000}
              className="max-h-32 min-h-[44px] flex-1 resize-none border-0 bg-transparent px-2 py-1 text-sm text-ink placeholder:text-stone focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55"
            />
            {streaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="btn-clause-glass inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={Boolean(disabledReason) || input.trim().length === 0}
                className="btn-clause-primary inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Send</span>
                <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-center text-[11px] text-stone">{DISCLAIMER}</p>
        </form>
      </div>
    </section>
  );
}
