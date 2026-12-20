"use client";

import { useState, useEffect } from "react";
import { MessageSquare, X } from "lucide-react";
import { ChatDrawer } from "./chat-drawer";

export function MobileChatFab({
  documentId,
  suggestedQuestions,
  disabledReason,
}: {
  documentId: string;
  suggestedQuestions: string[];
  disabledReason: string | null;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-backdrop backdrop-blur-sm animate-[fadeIn_150ms_ease-out] motion-reduce:animate-none"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div className="glass-elevated fixed inset-x-3 bottom-3 top-16 z-50 flex flex-col overflow-hidden rounded-2xl animate-[slideUp_200ms_ease-out] motion-reduce:animate-none">
            <div className="flex shrink-0 items-center justify-between border-b border-rule bg-surface-deep/90 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-primary/25 bg-primary/12 text-primary">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-sm font-medium text-ink">
                  Document Q&amp;A
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <ChatDrawer
                documentId={documentId}
                suggestedQuestions={suggestedQuestions}
                disabledReason={disabledReason}
              />
            </div>
          </div>
        </>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-clause-primary fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label="Open document chat"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
