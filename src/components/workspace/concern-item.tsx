"use client";

import { useState } from "react";
import { GitPullRequest, ChevronDown } from "lucide-react";
import type { Concern } from "@/lib/schemas/analysis";
import type { VerifiedSource } from "@/lib/schemas/workspace";
import { EvidenceQuote } from "./evidence-quote";
import { RedlinePanel } from "./redline-panel";

interface ConcernItemProps {
  documentId: string;
  concern: Concern & { source: VerifiedSource };
}

export function ConcernItem({ documentId, concern }: ConcernItemProps) {
  const [showRedline, setShowRedline] = useState(false);

  const priorityAccent =
    concern.priority === "high"
      ? "border-l-status-danger"
      : concern.priority === "moderate"
        ? "border-l-status-warning"
        : "border-l-stone";

  const priorityLabel =
    concern.priority === "high"
      ? "text-status-danger"
      : concern.priority === "moderate"
        ? "text-status-warning"
        : "text-slate-text";

  return (
    <article
      className={`glass-panel rounded-2xl border-l-2 ${priorityAccent} space-y-3.5 p-4 sm:p-5`}
    >
      <header className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <h3 className="font-display text-base font-medium leading-snug text-ink">
          {concern.title}
        </h3>
        <span
          className={`shrink-0 text-xs font-medium capitalize ${priorityLabel}`}
        >
          {concern.priority} attention
        </span>
      </header>

      <div className="grid gap-2.5 text-xs md:grid-cols-3">
        <div className="rounded-xl border border-rule bg-paper p-3">
          <p className="mb-1 text-[11px] font-semibold text-status-success">
            Document fact
          </p>
          <p className="leading-relaxed text-ink">
            {concern.document_fact}
          </p>
        </div>
        <div className="rounded-xl border border-rule bg-paper p-3">
          <p className="mb-1 text-[11px] font-semibold text-ink">
            Interpretation
          </p>
          <p className="leading-relaxed text-slate-text">
            {concern.interpretation}
          </p>
        </div>
        <div className="rounded-xl border border-rule bg-paper p-3">
          <p className="mb-1 text-[11px] font-semibold text-status-warning">
            Uncertainty
          </p>
          <p className="leading-relaxed text-slate-text">
            {concern.uncertainty}
          </p>
        </div>
      </div>

      <p className="text-[13px] leading-relaxed text-slate-text">
        <strong className="font-semibold text-ink">In plain terms:</strong>{" "}
        {concern.plain_english}
      </p>

      <EvidenceQuote documentId={documentId} source={concern.source} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3">
        <button
          type="button"
          onClick={() => setShowRedline((v) => !v)}
          aria-expanded={showRedline}
          className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary active:scale-[0.985] ${
            showRedline
              ? "bg-ink text-canvas"
              : "border border-primary/40 bg-cream-light text-primary-deep hover:border-primary hover:bg-primary hover:text-on-primary"
          }`}
        >
          <GitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {showRedline ? "Hide counter-proposal" : "Propose redline & email"}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
              showRedline ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      <div
        className="accordion-content"
        data-open={showRedline ? "true" : "false"}
      >
        <div className="accordion-inner">
          {showRedline && (
            <div className="pt-2">
              <RedlinePanel
                concernTitle={concern.title}
                originalQuote={concern.source.quote}
                redline={concern.redline}
                onClose={() => setShowRedline(false)}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
