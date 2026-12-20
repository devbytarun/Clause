"use client";

import type { VerifiedSource } from "@/lib/schemas/workspace";

const STATE_META: Record<
  VerifiedSource["verification"],
  { label: string; className: string; title: string }
> = {
  verified: {
    label: "Verified",
    className:
      "border-status-success/30 bg-status-success/10 text-status-success",
    title: "This exact text was found on the cited page.",
  },
  verified_fuzzy: {
    label: "Verified",
    className:
      "border-status-success/30 bg-status-success/10 text-status-success",
    title: "Found on the cited page allowing for minor extraction spacing.",
  },
  page_corrected: {
    label: "Corrected page",
    className:
      "border-status-warning/30 bg-status-warning/10 text-status-warning",
    title: "Quote found on a different page than cited.",
  },
  unverified: {
    label: "Unverified",
    className: "border-status-danger/30 bg-status-danger/10 text-status-danger",
    title:
      "This reference could not be found in document text. Treat with caution.",
  },
};

export function VerificationBadge({
  source,
}: {
  source: Pick<VerifiedSource, "verification" | "correctedPage">;
}) {
  const meta =
    source.verification === "page_corrected" && source.correctedPage
      ? {
          ...STATE_META.page_corrected,
          label: `Corrected to page ${source.correctedPage}`,
        }
      : STATE_META[source.verification];

  return (
    <span
      title={meta.title}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.className}`}
    >
      {source.verification === "verified" ||
      source.verification === "verified_fuzzy"
        ? "✓"
        : source.verification === "unverified"
          ? "?"
          : "→"}{" "}
      {meta.label}
    </span>
  );
}

export function dispatchPageJump(page: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("clause:jump-page", { detail: { page } })
  );
  const url = new URL(window.location.href);
  url.searchParams.set("page", String(page));
  url.hash = "page-panel";
  window.history.replaceState(null, "", url.toString());
}

export function PageBadgeLink({
  documentId,
  page,
}: {
  documentId: string;
  page: number;
}) {
  return (
    <a
      href={`/documents/${documentId}?page=${page}#page-panel`}
      onClick={(e) => {
        e.preventDefault();
        dispatchPageJump(page);
      }}
      className="inline-flex min-h-7 items-center gap-1 rounded-md border border-hairline-strong bg-surface px-2.5 py-0.5 text-xs font-semibold text-evidence-blue no-underline transition-colors hover:border-evidence-blue/60 hover:bg-evidence-blue/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-primary tabular-nums"
    >
      Page {page}
    </a>
  );
}
