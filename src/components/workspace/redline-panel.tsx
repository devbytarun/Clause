"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  GitPullRequest,
  X,
  Feather,
  Scale,
  Shield,
} from "lucide-react";
import type { Redline } from "@/lib/schemas/analysis";

interface RedlinePanelProps {
  concernTitle: string;
  originalQuote: string;
  redline?: Redline;
  onClose?: () => void;
}

export function RedlinePanel({
  concernTitle,
  originalQuote,
  redline,
  onClose,
}: RedlinePanelProps) {
  const [selectedTone, setSelectedTone] = useState<
    "gentle" | "standard" | "firm"
  >("standard");
  const [copiedType, setCopiedType] = useState<"redline" | "email" | null>(
    null
  );

  const effectiveReplacement =
    redline?.suggested_replacement ??
    `Notwithstanding anything to the contrary, ${originalQuote.replace(/shall not/gi, "shall not unreasonably")}; provided that this provision shall strictly apply only during active engagement and exclude pre-existing intellectual property and personal non-commercial projects.`;

  const effectiveDiff =
    redline?.strikethrough_diff ??
    originalQuote.replace(
      /(twenty-four \(24\) months|globally|all competitive enterprises|indefinitely|unlimited)/gi,
      (match) => `~~${match}~~ **[standard mutual limitation]**`
    );

  const effectiveRationale =
    redline?.rationale ??
    "Rebalances unilateral risk to align with standard commercial and employment market precedents.";

  const effectiveEmail =
    redline?.negotiation_drafts?.[selectedTone] ??
    (selectedTone === "gentle"
      ? `Hi team,\n\nI am excited about moving forward with this agreement. While reviewing the details, I noticed the language regarding "${concernTitle}".\n\nTo ensure mutual alignment, would it be possible to adjust this section to the following wording?\n\n"${effectiveReplacement}"\n\nLooking forward to finalizing things together.`
      : selectedTone === "firm"
        ? `Dear team,\n\nUpon review of the draft agreement, the provision regarding "${concernTitle}" introduces an allocation of risk that falls outside customary market practice.\n\nWe require the clause to be amended as follows prior to execution:\n\n"${effectiveReplacement}"\n\nPlease circulate an updated draft reflecting this revision.`
        : `Hi team,\n\nThank you for sharing the draft agreement. Overall, the terms look straightforward, though we have one standard request regarding "${concernTitle}".\n\nTo reflect standard practice, we propose updating the clause to:\n\n"${effectiveReplacement}"\n\nPlease let us know if this revision works so we can move forward to signature.`);

  const handleCopy = (text: string, type: "redline" | "email") => {
    void navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType(null);
    }, 2000);
  };

  return (
    <div className="animate-panel-enter space-y-4 rounded-xl border border-rule bg-paper p-4 motion-reduce:animate-none sm:p-5">
      <div className="flex items-center justify-between gap-2 border-b border-rule pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
            <GitPullRequest className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h4 className="font-display text-sm font-medium text-ink">
              Counter-proposal &amp; redline
            </h4>
            <p className="truncate text-xs text-slate-text">{concernTitle}</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close redline panel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-text">
            Suggested track changes
          </span>
          <button
            type="button"
            onClick={() => handleCopy(effectiveReplacement, "redline")}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-evidence-blue hover:underline focus-visible:outline-2 focus-visible:outline-primary"
          >
            {copiedType === "redline" ? (
              <>
                <Check className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
                <span className="text-status-success">Copied clause</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy replacement</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-xl border border-rule bg-canvas p-3.5 text-[13px] leading-relaxed text-ink">
          <FormattedDiff text={effectiveDiff} />
        </div>
        <p className="mt-2 text-xs text-slate-text">
          <strong className="font-semibold text-ink">Rationale:</strong>{" "}
          {effectiveRationale}
        </p>
      </div>

      <div className="space-y-3 border-t border-rule pt-3.5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <span className="text-xs font-medium text-slate-text">
            Negotiation email draft
          </span>

          <div
            className="inline-flex w-fit rounded-xl border border-rule bg-surface p-1 text-xs"
            role="group"
            aria-label="Select negotiation email tone"
          >
            {(
              [
                { id: "gentle", label: "Gentle", icon: Feather },
                { id: "standard", label: "Standard", icon: Scale },
                { id: "firm", label: "Firm", icon: Shield },
              ] as const
            ).map((t) => {
              const active = selectedTone === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTone(t.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                    active
                      ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                      : "text-slate-text hover:text-ink"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`h-3 w-3 ${
                      active ? "text-primary" : "text-stone"
                    }`}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-rule bg-canvas p-3.5 text-xs leading-relaxed whitespace-pre-line text-ink">
          {effectiveEmail}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleCopy(effectiveEmail, "email")}
            className="btn-clause-primary inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {copiedType === "email" ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied email</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy email draft</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormattedDiff({ text }: { text: string }) {
  const parts = text.split(/(~~.*?~~|\*\*.*?\*\*)/g);

  return (
    <span>
      {parts.map((part, index) => {
        if (part.startsWith("~~") && part.endsWith("~~")) {
          const content = part.slice(2, -2);
          return (
            <del
              key={index}
              className="mx-0.5 rounded-xs bg-status-danger/15 px-1 py-0.5 text-status-danger line-through"
            >
              {content}
            </del>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          const content = part.slice(2, -2);
          return (
            <ins
              key={index}
              className="mx-0.5 rounded-xs bg-status-success/15 px-1 py-0.5 font-semibold text-status-success no-underline"
            >
              {content}
            </ins>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
