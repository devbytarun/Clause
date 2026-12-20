"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Eye,
  Upload,
  RefreshCw,
} from "lucide-react";
import { PageSearch } from "@/components/workspace/page-search";
import { getCachedPdf, cachePdf } from "@/lib/client/idb-pdf-cache";

export function PdfPane({
  documentId,
  initialPage,
  pageCount,
}: {
  documentId: string;
  initialPage: number;
  pageCount: number | null;
}) {
  const [page, setPage] = useState(initialPage);
  const [viewMode, setViewMode] = useState<"pdf" | "text">("pdf");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageText, setPageText] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);

  const blobUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textCacheRef = useRef<Map<number, string>>(new Map());

  const loadFromCache = useCallback(async () => {
    try {
      const file = await getCachedPdf(documentId);
      if (!file) {
        setError(
          "PDF not in this browser's local cache. Select the file locally or switch to Extracted Text."
        );
        return;
      }
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      const url = URL.createObjectURL(file);
      blobUrlRef.current = url;
      setBlobUrl(url);
      setError(null);
    } catch {
      setError("Failed to load PDF from local cache.");
    }
  }, [documentId]);

  const loadPageText = useCallback(
    async (targetPage: number) => {
      const cached = textCacheRef.current.get(targetPage);
      if (cached !== undefined) {
        setPageText(cached);
        setTextError(null);
        return;
      }
      setLoadingText(true);
      setTextError(null);
      try {
        const res = await fetch(
          `/api/documents/${documentId}/pages?page=${targetPage}`
        );
        if (!res.ok) throw new Error("Unable to load extracted page text.");
        const body = (await res.json()) as { pageNumber: number; text: string };
        textCacheRef.current.set(targetPage, body.text);
        setPageText(body.text);
      } catch (err) {
        setTextError(
          err instanceof Error ? err.message : "Failed to load extracted text."
        );
      } finally {
        setLoadingText(false);
      }
    },
    [documentId]
  );

  async function handleLocalFileSelect(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    try {
      await cachePdf(documentId, file);
      await loadFromCache();
    } catch {
      setError("Failed to cache local PDF.");
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFromCache();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, [loadFromCache]);

  useEffect(() => {
    function onJump(e: Event) {
      const custom = e as CustomEvent<{ page?: number }>;
      const next = custom.detail?.page;
      if (typeof next === "number" && next >= 1) {
        setPage(next);
      }
    }
    window.addEventListener("clause:jump-page", onJump);
    return () => window.removeEventListener("clause:jump-page", onJump);
  }, []);

  useEffect(() => {
    if (viewMode === "text") {
      void loadPageText(page);
    }
  }, [viewMode, page, loadPageText]);

  const maxPage = pageCount ?? 1;
  const canPrev = page > 1;
  const canNext = page < maxPage;

  return (
    <div className="glass-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-surface/75 px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={!canPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-surface/70 text-ink transition-colors hover:border-hairline-strong hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-primary sm:h-8 sm:w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[76px] text-center text-xs text-slate-text tabular-nums">
            Page <strong className="font-semibold text-ink">{page}</strong>
            {pageCount ? ` / ${pageCount}` : ""}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={!canNext}
            onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-surface/70 text-ink transition-colors hover:border-hairline-strong hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-primary sm:h-8 sm:w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="order-3 w-full sm:order-2 sm:w-52 md:w-56">
          <PageSearch documentId={documentId} onJump={(p) => setPage(p)} />
        </div>

        <div className="order-2 flex items-center gap-1.5 sm:order-3">
          <div
            className="inline-flex rounded-lg border border-rule bg-surface p-0.5 text-xs"
            role="group"
            aria-label="Source view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode("pdf")}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                viewMode === "pdf"
                  ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                  : "text-slate-text hover:text-ink"
              }`}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("text")}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                viewMode === "text"
                  ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                  : "text-slate-text hover:text-ink"
              }`}
            >
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span>Text</span>
            </button>
          </div>

          {blobUrl && (
            <a
              href={`${blobUrl}#page=${page}`}
              target="_blank"
              rel="noreferrer"
              title="Open PDF in new tab"
              className="btn-clause-glass inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="hidden sm:inline">Open</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="relative min-h-0 flex-1 bg-paper lg:min-h-[480px]">
        {viewMode === "text" ? (
          <div className="h-full overflow-y-auto p-5 sm:p-7">
            <div className="glass-panel mx-auto max-w-2xl rounded-2xl p-5 sm:p-7">
              <div className="mb-4 flex items-center justify-between border-b border-rule pb-2.5 text-xs text-stone">
                <span className="font-semibold text-ink tabular-nums">
                  Extracted text, page {page}
                </span>
                <span>Source text layer</span>
              </div>

              {loadingText && (
                <div className="space-y-2.5 py-6">
                  <div className="shimmer-bar h-3 w-4/5 rounded bg-surface" />
                  <div className="shimmer-bar h-3 w-full rounded bg-surface" />
                  <div className="shimmer-bar h-3 w-3/4 rounded bg-surface" />
                </div>
              )}

              {textError && (
                <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-4 text-xs text-status-danger">
                  {textError}
                </div>
              )}

              {!loadingText && !textError && (
                <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-[1.75] text-ink-tint">
                  {pageText || "(No selectable text extracted on this page.)"}
                </pre>
              )}
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="max-w-sm text-sm leading-relaxed text-slate-text">
                  {error}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="sr-only"
                    onChange={(e) => void handleLocalFileSelect(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-clause-primary inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Choose local PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("text")}
                    className="btn-clause-glass inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Read extracted text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadFromCache()}
                    className="btn-clause-glass inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-medium text-slate-text focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reload</span>
                  </button>
                </div>
              </div>
            )}

            {!error && !blobUrl && (
              <div
                className="flex h-full flex-col items-center justify-center gap-2.5 text-xs text-slate-text"
                role="status"
                aria-live="polite"
              >
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-rule border-t-primary motion-reduce:animate-none" />
                <span>Loading PDF document…</span>
              </div>
            )}

            {!error && blobUrl && (
              <object
                key={`${blobUrl}#${page}`}
                data={`${blobUrl}#page=${page}`}
                type="application/pdf"
                aria-label={`PDF viewer - page ${page}`}
                className="h-full w-full bg-surface-deep"
              >
                <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
                  <p className="max-w-xs text-sm leading-relaxed text-slate-text">
                    Inline PDF rendering isn&apos;t supported in this browser.
                    Read the extracted page text or open the PDF directly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setViewMode("text")}
                      className="btn-clause-primary inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Read extracted text</span>
                    </button>
                    <a
                      href={`${blobUrl}#page=${page}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-clause-glass inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open PDF</span>
                    </a>
                  </div>
                </div>
              </object>
            )}
          </>
        )}
      </div>
    </div>
  );
}
