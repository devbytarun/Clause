"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { errorMessage } from "@/lib/error-codes";
import { cachePdf } from "@/lib/client/idb-pdf-cache";
import {
  UploadCloud,
  ShieldAlert,
  FileText,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";

const CONSENT_KEY = "clause-upload-consent-v1";

const noopSubscribe = () => () => undefined;

export function UploadDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const storedConsent = useSyncExternalStore(
    noopSubscribe,
    () => window.localStorage.getItem(CONSENT_KEY) === "1",
    () => false
  );
  const [override, setOverride] = useState<boolean | null>(null);
  const consent = override ?? storedConsent;
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setSelectedName(file.name);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      let res = await fetch("/api/documents", { method: "POST", body: form });

      if (res.status === 409) {
        const body = await res.json().catch(() => null);
        const proceed = window.confirm(
          `${body?.message ?? "Duplicate detected."}\n\nStore another copy?`
        );
        if (!proceed) {
          setBusy(false);
          setSelectedName(null);
          return;
        }
        res = await fetch("/api/documents?confirm=1", {
          method: "POST",
          body: form,
        });
      }

      if (res.status === 201) {
        const body = await res.json();
        await cachePdf(body.id, file).catch(() => undefined);
        router.push(`/documents/${body.id}`);
        return;
      }

      const errBody = await res.json().catch(() => null);
      throw new Error(
        errBody?.error?.message ?? errorMessage("bad_request") ?? "Upload failed"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      setSelectedName(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    void upload(file);
  }

  if (!consent) {
    return (
      <div className="glass-panel rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-status-warning/30 bg-status-warning/12 text-status-warning">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-medium text-ink">
              Before you upload
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-text">
              Uploaded PDFs are stored locally on this server and cached in your
              browser for viewing, while extracted text is sent to Gemini for
              analysis. Delete any document at any time to erase its stored file,
              pages, and chat history.
            </p>
            <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-hairline-strong bg-surface/70 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/60 hover:bg-surface">
              <input
                type="checkbox"
                onChange={(e) => {
                  window.localStorage.setItem(
                    CONSENT_KEY,
                    e.target.checked ? "1" : "0"
                  );
                  setOverride(e.target.checked);
                }}
                className="h-4 w-4 cursor-pointer rounded-sm border-hairline-strong bg-surface-deep text-primary accent-primary focus-visible:outline-2 focus-visible:outline-primary"
              />
              <span>
                I understand and agree to proceed with document analysis
              </span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        id="upload-dropzone"
        role="button"
        tabIndex={0}
        aria-label="Upload PDF document"
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) =>
          !busy &&
          (e.key === "Enter" || e.key === " ") &&
          inputRef.current?.click()
        }
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`glass-panel group relative cursor-pointer overflow-hidden rounded-2xl border border-dashed p-6 text-center transition-[border-color,background-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-10 ${
          dragging
            ? "scale-[1.004] border-primary bg-cream-light"
            : "border-hairline-strong hover:border-primary/70 hover:bg-surface/75"
        }`}
      >
        {busy ? (
          <div
            className="mx-auto flex max-w-md flex-col items-center justify-center py-3"
            role="status"
            aria-live="polite"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[inset_0_1px_0_var(--color-glass-highlight)]">
              <Loader2 className="h-6 w-6 animate-spin motion-reduce:animate-none" />
            </div>
            <p className="font-display text-lg font-medium text-ink">
              Uploading and queueing document…
            </p>
            {selectedName && (
              <p className="mt-1 max-w-full truncate font-mono text-xs text-primary">
                {selectedName}
              </p>
            )}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-deep">
              <div className="shimmer-bar h-full w-full rounded-full" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rule bg-surface text-primary transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none">
              <UploadCloud className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="font-display text-lg font-medium text-ink sm:text-xl">
              Drop a PDF agreement here
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-text">
              Supports contracts, offer letters, NDAs, and vendor drafts up to
              20 MB.
            </p>

            <div className="btn-clause-primary mt-6 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold">
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Choose PDF file</span>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="animate-panel-enter mt-3 flex items-center justify-between gap-3 rounded-xl border border-status-danger/35 bg-status-danger/10 px-4 py-3 text-sm text-status-danger motion-reduce:animate-none"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="rounded-lg p-1.5 text-stone transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
