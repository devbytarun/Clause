"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { FileText, Loader2, Trash2, X } from "lucide-react";

export interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: string;
  filename?: string;
  isDeleting?: boolean;
}

const emptySubscribe = () => () => {};

export function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Permanently delete document?",
  description = "This action is permanent and cannot be undone. All extracted citations, risks, missing protections, and counter-proposals will be erased.",
  filename,
  isDeleting = false,
}: DeleteModalProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      cancelButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [isOpen, isDeleting, onClose]);

  if (!isMounted || !isOpen) return null;

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-backdrop backdrop-blur-sm transition-opacity animate-[fadeIn_150ms_ease-out] motion-reduce:animate-none"
        onClick={() => {
          if (!isDeleting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="glass-elevated relative z-10 w-full max-w-md rounded-2xl p-6 animate-[slideUp_200ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-status-danger/25 bg-status-danger/12 text-status-danger">
            <Trash2 className="h-5 w-5" />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-stone transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <h3
            id="delete-dialog-title"
            className="font-display text-xl font-medium tracking-tight text-ink"
          >
            {title}
          </h3>

          {filename && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-rule bg-paper px-3 py-2 font-mono text-xs font-medium text-ink">
              <FileText className="h-4 w-4 shrink-0 text-steel" />
              <span className="truncate" title={filename}>
                {filename}
              </span>
            </div>
          )}

          <p
            id="delete-dialog-description"
            className="mt-3 text-sm leading-relaxed text-slate-text"
          >
            {description}
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="btn-clause-glass inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-status-danger px-4 text-sm font-semibold text-on-primary transition-[background-color,transform] duration-150 hover:bg-status-danger-hover active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-danger motion-reduce:transition-none"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span>Deleting…</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                <span>Permanently Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
