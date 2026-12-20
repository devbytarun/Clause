"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Trash2,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FilePlus,
  Layers,
  Search,
  X,
} from "lucide-react";
import { removeCachedPdf } from "@/lib/client/idb-pdf-cache";
import { DeleteModal } from "@/components/ui/delete-modal";

export interface DocumentItem {
  id: string;
  originalFilename: string;
  status: string;
  pageCount: number | null;
  createdAt: string | Date;
}

type StatusFilter = "all" | "ready" | "processing" | "failed";

function StatusChip({ status }: { status: string }) {
  if (status === "ready") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-status-success/30 bg-status-success/10 px-2.5 py-1 text-xs font-medium text-status-success">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Ready
      </span>
    );
  }

  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-status-danger/30 bg-status-danger/10 px-2.5 py-1 text-xs font-medium text-status-danger">
        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-status-warning/30 bg-status-warning/10 px-2.5 py-1 text-xs font-medium text-status-warning">
      <Loader2
        className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
      {status === "queued" && "Queued"}
      {status === "extracting" && "Extracting…"}
      {status === "analyzing" && "Analyzing…"}
    </span>
  );
}

function formatDate(dateInput: string | Date): string {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Recently";
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 24 && d.getDate() === now.getDate()) {
    return (
      "Today, " +
      d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    );
  }
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export function DocumentList({
  items,
  nextCursor,
  onUploadClick,
}: {
  items: DocumentItem[];
  nextCursor?: string | null;
  onUploadClick?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    filename: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((doc) => {
      if (q && !doc.originalFilename.toLowerCase().includes(q)) return false;
      if (statusFilter === "ready") return doc.status === "ready";
      if (statusFilter === "failed") return doc.status === "failed";
      if (statusFilter === "processing") {
        return doc.status !== "ready" && doc.status !== "failed";
      }
      return true;
    });
  }, [items, query, statusFilter]);

  function openDeleteModal(
    e: React.MouseEvent,
    id: string,
    filename: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    setPendingDelete({ id, filename });
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;

    setIsDeleting(true);
    setDeletingId(pendingDelete.id);
    try {
      const res = await fetch("/api/documents/" + pendingDelete.id, {
        method: "DELETE",
      });
      if (res.ok) {
        await removeCachedPdf(pendingDelete.id).catch(() => undefined);
        setPendingDelete(null);
        router.refresh();
      }
    } catch {
      // Ignored
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center sm:p-12">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-rule bg-surface text-ink">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-lg font-medium text-ink">
          No agreements uploaded yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-text">
          Upload a contract, offer letter, or NDA above to inspect verified
          citations, missing protections, and counter-proposals.
        </p>
        {onUploadClick && (
          <button
            type="button"
            onClick={onUploadClick}
            className="btn-clause-primary mt-6 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <FilePlus className="h-4 w-4" aria-hidden="true" />
            <span>Upload PDF</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by filename"
            aria-label="Filter agreements by filename"
            className="h-10 w-full rounded-xl border border-hairline-strong bg-surface/80 pl-9 pr-8 text-sm text-ink transition-colors placeholder:text-stone hover:bg-surface focus-visible:border-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filename filter"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-stone transition-colors hover:bg-surface-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="inline-flex items-center gap-1 overflow-x-auto rounded-xl border border-rule bg-surface p-1 no-scrollbar">
          {(
            [
              { id: "all", label: "All" },
              { id: "ready", label: "Ready" },
              { id: "processing", label: "In progress" },
              { id: "failed", label: "Failed" },
            ] as const
          ).map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`min-h-8 shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-primary active:scale-[0.985] ${
                  active
                    ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                    : "text-slate-text hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-ink">
            No agreements match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="btn-clause-glass mt-4 rounded-xl px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((doc) => {
            const rowDeleting = deletingId === doc.id;
            return (
              <div
                key={doc.id}
                className={`editorial-card editorial-card-interactive group relative flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
                  rowDeleting ? "pointer-events-none opacity-45" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rule bg-paper text-slate-text transition-colors group-hover:border-primary/40 group-hover:text-primary">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={"/documents/" + doc.id}
                      className="block truncate text-[15px] font-medium tracking-tight text-ink no-underline transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      title={doc.originalFilename}
                    >
                      {doc.originalFilename}
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {doc.pageCount
                          ? doc.pageCount +
                            (doc.pageCount === 1 ? " page" : " pages")
                          : "Pages pending"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDate(doc.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <StatusChip status={doc.status} />

                  <div className="flex items-center gap-2">
                    <Link
                      href={"/documents/" + doc.id}
                      className="btn-clause-glass inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <button
                      type="button"
                      onClick={(e) =>
                        openDeleteModal(e, doc.id, doc.originalFilename)
                      }
                      title="Delete document"
                      aria-label={"Delete " + doc.originalFilename}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-rule bg-surface/60 text-stone transition-colors hover:border-status-danger/50 hover:bg-status-danger/12 hover:text-status-danger focus-visible:outline-2 focus-visible:outline-status-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {nextCursor && (
        <p className="pt-2 text-center text-xs text-stone">
          Showing {items.length} most recent documents.
        </p>
      )}

      <DeleteModal
        isOpen={pendingDelete !== null}
        onClose={() => {
          if (!isDeleting) setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        filename={pendingDelete?.filename}
        isDeleting={isDeleting}
      />
    </div>
  );
}
