"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { errorMessage } from "@/lib/error-codes";
import { removeCachedPdf } from "@/lib/client/idb-pdf-cache";
import { DeleteModal } from "@/components/ui/delete-modal";

export function DocumentActions({
  documentId,
  status,
  filename,
}: {
  documentId: string;
  status: string;
  filename?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "retry" | "delete">(null);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  async function handleConfirmDelete() {
    setBusy("delete");
    setError(null);
    try {
      const res = await fetch(`/api/documents/${documentId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Delete failed");
      }
      await removeCachedPdf(documentId).catch(() => undefined);
      setShowDeleteModal(false);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
      setBusy(null);
    }
  }

  async function handleRetry() {
    setBusy("retry");
    setError(null);
    try {
      const res = await fetch(`/api/documents/${documentId}/retry`, {
        method: "POST",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.error?.message ?? errorMessage("rate_limited") ?? "Retry failed"
        );
      }
      router.refresh();
      setTimeout(() => router.refresh(), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-status-danger">
          {error}
        </span>
      )}
      {status === "failed" && (
        <button
          type="button"
          onClick={handleRetry}
          disabled={busy !== null}
          className="btn-clause-glass min-h-9 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"
        >
          {busy === "retry" ? "Retrying…" : "Retry"}
        </button>
      )}
      <button
        type="button"
        onClick={() => setShowDeleteModal(true)}
        disabled={busy !== null}
        className="min-h-9 whitespace-nowrap rounded-lg border border-rule bg-surface/65 px-3 py-1 text-xs font-medium text-slate-text transition-colors hover:border-status-danger/50 hover:bg-status-danger/12 hover:text-status-danger disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-status-danger"
      >
        {busy === "delete" ? "Deleting…" : "Delete"}
      </button>

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          if (busy !== "delete") setShowDeleteModal(false);
        }}
        onConfirm={handleConfirmDelete}
        filename={filename}
        isDeleting={busy === "delete"}
      />
    </div>
  );
}

/** Lightweight status poller — refreshes while processing is in flight. */
export function StatusPoller({
  status,
  intervalMs = 2500,
}: {
  status: string;
  intervalMs?: number;
}) {
  const router = useRouter();
  const active =
    status === "queued" || status === "extracting" || status === "analyzing";

  if (typeof window !== "undefined" && active) {
    setTimeout(() => router.refresh(), intervalMs);
  }

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
        status === "ready"
          ? "border-status-success/30 bg-status-success/10 text-status-success"
          : status === "failed"
            ? "border-status-danger/30 bg-status-danger/10 text-status-danger"
            : "border-status-warning/30 bg-status-warning/10 text-status-warning"
      }`}
    >
      {active && (
        <Loader2
          className="h-3 w-3 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      {status === "ready" && "Ready"}
      {status === "queued" && "Queued…"}
      {status === "extracting" && "Extracting…"}
      {status === "analyzing" && "Analyzing…"}
      {status === "failed" && "Failed"}
    </span>
  );
}
