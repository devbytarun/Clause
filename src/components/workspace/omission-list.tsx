"use client";

import { useState } from "react";
import { ShieldAlert, Check, Copy, FilePlus, ChevronDown } from "lucide-react";
import type { Omission } from "@/lib/schemas/analysis";

interface OmissionListProps {
  omissions: Omission[];
}

export function OmissionList({ omissions }: OmissionListProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedEmailIndex, setCopiedEmailIndex] = useState<number | null>(null);

  const handleCopyClause = (text: string, index: number) => {
    void navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyEmail = (title: string, clause: string, index: number) => {
    const email = `Hi team,\n\nWhile reviewing the agreement, we noticed that a standard protection regarding "${title}" is currently unaddressed.\n\nTo ensure clarity and customary risk protection, we propose adding the following provision:\n\n"${clause}"\n\nPlease let us know if this can be incorporated into the updated draft. Thank you!`;
    void navigator.clipboard.writeText(email);
    setCopiedEmailIndex(index);
    setTimeout(() => setCopiedEmailIndex(null), 2000);
  };

  if (omissions.length === 0) {
    return (
      <div className="glass-panel space-y-3 rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-status-success/30 bg-status-success/12 text-status-success">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-base font-medium text-ink">
          No critical omissions detected
        </h3>
        <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-text">
          Baseline protections such as term limits, confidentiality exceptions,
          and notice provisions appear represented in the extracted text.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel flex flex-col items-start justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-status-warning/30 bg-status-warning/12 text-status-warning">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-medium text-ink">
              {omissions.length} missing{" "}
              {omissions.length === 1 ? "protection" : "protections"} identified
            </h3>
            <p className="text-xs text-slate-text">
              Standard protections absent from this agreement.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {omissions.map((omission, idx) => {
          const isExpanded = expandedIndex === idx;

          return (
            <article
              key={idx}
              className="glass-panel space-y-3.5 rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-base font-medium text-ink">
                    {omission.title}
                  </h4>
                  <span className="rounded-md border border-rule bg-surface-deep px-2 py-0.5 text-[11px] font-medium capitalize text-slate-text">
                    {omission.category}
                  </span>
                </div>

                <span
                  className={`shrink-0 text-xs font-medium capitalize ${
                    omission.severity === "high"
                      ? "text-status-danger"
                      : omission.severity === "moderate"
                        ? "text-status-warning"
                        : "text-evidence-blue"
                  }`}
                >
                  {omission.severity} exposure
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs md:grid-cols-2">
                <div className="rounded-xl border border-rule bg-paper p-3">
                  <span className="mb-1 block text-[11px] font-semibold text-slate-text">
                    What is missing
                  </span>
                  <p className="leading-relaxed text-ink">
                    {omission.missing_protection}
                  </p>
                </div>

                <div className="rounded-xl border border-rule bg-paper p-3">
                  <span className="mb-1 block text-[11px] font-semibold text-status-danger">
                    Practical exposure
                  </span>
                  <p className="leading-relaxed text-slate-text">
                    {omission.practical_risk}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3">
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  aria-expanded={isExpanded}
                  className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-evidence-blue hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <FilePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isExpanded
                      ? "Hide suggested clause"
                      : "View suggested protective clause"}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopyEmail(
                      omission.title,
                      omission.suggested_clause,
                      idx
                    )
                  }
                  className="btn-clause-glass inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {copiedEmailIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
                      <span className="text-status-success">Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Draft inclusion email</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className="accordion-content"
                data-open={isExpanded ? "true" : "false"}
              >
                <div className="accordion-inner">
                  {isExpanded && (
                    <div className="mt-1 space-y-2 rounded-xl border border-rule bg-paper p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-status-success">
                          Suggested protective language
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyClause(omission.suggested_clause, idx)
                          }
                          className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-evidence-blue hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="h-3 w-3 text-status-success" aria-hidden="true" />
                              <span className="text-status-success">
                                Copied clause
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy clause</span>
                            </>
                          )}
                        </button>
                      </div>
                      <blockquote className="border-l-2 border-status-success py-0.5 pl-3 text-[13px] leading-relaxed text-ink">
                        &ldquo;{omission.suggested_clause}&rdquo;
                      </blockquote>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
