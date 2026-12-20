"use client";

import { useState } from "react";
import { Check, ArrowRight, AlertCircle, FileText } from "lucide-react";

type SpecimenMode = "verified" | "corrected" | "deferred";

interface SpecimenCase {
  id: SpecimenMode;
  label: string;
  filename: string;
  pageNumber: number;
  pageCount: number;
  title: string;
  fact: string;
  quote: string;
  pageSnippetBefore: string;
  pageSnippetAfter: string;
  badgeText: string;
  badgeTone: "success" | "warning" | "danger";
  note: string;
}

const SPECIMENS: SpecimenCase[] = [
  {
    id: "verified",
    label: "Exact match",
    filename: "nda-sample.pdf",
    pageNumber: 2,
    pageCount: 4,
    title: "Confidentiality survival period",
    fact: "Obligations survive for three years following termination, governed in Bengaluru.",
    quote:
      "The obligations of confidentiality under this Agreement shall survive for a period of three years from the date of expiration or earlier termination.",
    pageSnippetBefore: "4.2 Survival. ",
    pageSnippetAfter:
      " 4.3 Governing Law. This Agreement shall be governed by the laws of India with courts in Bengaluru.",
    badgeText: "Verified on page 2",
    badgeTone: "success",
    note: "Exact quote matched against extracted unpdf text on page 2.",
  },
  {
    id: "corrected",
    label: "Page corrected",
    filename: "offer-letter-sample.pdf",
    pageNumber: 3,
    pageCount: 5,
    title: "Mutual notice requirement",
    fact: "Either party must give sixty days written notice after the six-month probation window.",
    quote:
      "Upon confirmation after the six months probation period, employment may be terminated by either party giving sixty days prior written notice.",
    pageSnippetBefore: "Section 7. Notice Period. ",
    pageSnippetAfter:
      " Acceptance must be signed and returned on or before 15 August 2026.",
    badgeText: "Corrected to page 3",
    badgeTone: "warning",
    note: "Model cited page 1; deterministic validator located the exact wording on page 3.",
  },
  {
    id: "deferred",
    label: "Deferred terms",
    filename: "sparse-agreement-draft.pdf",
    pageNumber: 1,
    pageCount: 2,
    title: "Payment schedule omitted",
    fact: "Payment terms are explicitly deferred rather than defined in the agreement.",
    quote:
      "Fees and payment milestones for ongoing maintenance services are to be agreed separately in writing.",
    pageSnippetBefore: "3. Consideration. ",
    pageSnippetAfter:
      " No limitation of liability or termination for convenience clause appears in this draft.",
    badgeText: "Refuses to guess",
    badgeTone: "danger",
    note: "Asking 'When do I get paid?' returns a not-found response instead of an invented schedule.",
  },
];

export function WorkspaceSpecimen() {
  const [activeId, setActiveId] = useState<SpecimenMode>("verified");
  const current =
    SPECIMENS.find((item) => item.id === activeId) ?? SPECIMENS[0]!;

  const badgeStyles =
    current.badgeTone === "success"
      ? "border-status-success/35 bg-status-success/12 text-status-success"
      : current.badgeTone === "warning"
        ? "border-status-warning/35 bg-status-warning/12 text-status-warning"
        : "border-status-danger/35 bg-status-danger/12 text-status-danger";

  return (
    <div
      className="glass-panel relative overflow-hidden rounded-2xl p-4 sm:p-5"
      aria-label="Interactive citation verification specimen"
    >
      {/* Frosted glass top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-text">
          <FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate font-mono text-ink">{current.filename}</span>
          <span className="text-stone tabular-nums">
            Page {current.pageNumber} of {current.pageCount}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Verification state examples"
          className="inline-flex rounded-xl border border-rule bg-surface p-1 text-xs"
        >
          {SPECIMENS.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(item.id)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                  active
                    ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                    : "text-slate-text hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split specimen body: Extracted page text + Validated finding */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-12">
        <div className="rounded-xl border border-rule bg-surface/75 p-4 sm:col-span-6">
          <div className="mb-2.5 flex items-center justify-between text-xs text-stone">
            <span>Extracted page text</span>
            <span className="tabular-nums text-slate-text">
              Page {current.pageNumber}
            </span>
          </div>
          <p className="font-mono text-xs leading-relaxed text-slate-text">
            <span>{current.pageSnippetBefore}</span>
            <mark className="rounded-xs bg-cream-deeper px-1 py-0.5 text-ink">
              {current.quote}
            </mark>
            <span>{current.pageSnippetAfter}</span>
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-rule bg-canvas p-4 sm:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-medium text-ink">
                {current.title}
              </h3>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${badgeStyles}`}
              >
                {current.badgeTone === "success" && (
                  <Check className="h-3 w-3" aria-hidden="true" />
                )}
                {current.badgeTone === "warning" && (
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                )}
                {current.badgeTone === "danger" && (
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{current.badgeText}</span>
              </span>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-text">
              {current.fact}
            </p>
          </div>

          <div className="mt-4 border-t border-rule pt-3 text-xs text-stone">
            {current.note}
          </div>
        </div>
      </div>
    </div>
  );
}
