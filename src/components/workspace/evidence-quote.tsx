import { PageBadgeLink, VerificationBadge } from "@/components/workspace/evidence";
import type { VerificationState } from "@/lib/schemas/analysis";

export function EvidenceQuote({
  documentId,
  source,
}: {
  documentId: string;
  source: {
    quote: string;
    page: number;
    verification?: VerificationState;
    correctedPage?: number;
  };
}) {
  const displayPage = source.correctedPage ?? source.page;
  return (
    <div className="mt-3 rounded-xl border border-rule bg-paper p-3.5">
      <blockquote className="mb-2.5 border-l-2 border-evidence-blue pl-3 text-[13px] leading-relaxed text-ink">
        &ldquo;{source.quote}&rdquo;
      </blockquote>
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <PageBadgeLink documentId={documentId} page={displayPage} />
        {source.verification && (
          <VerificationBadge
            source={{
              verification: source.verification,
              correctedPage: source.correctedPage,
            }}
          />
        )}
      </div>
    </div>
  );
}
