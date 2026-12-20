import { notFound } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import {
  getDocumentForUser,
  getAnalysisForUser,
} from "@/lib/documents/repository";
import { WorkspaceAnalysisSchema } from "@/lib/schemas/workspace";
import { errorMessage } from "@/lib/error-codes";
import { AnalysisTabs } from "@/components/workspace/analysis-tabs";
import { PdfPane } from "@/components/workspace/pdf-pane";
import { ConcernItem } from "@/components/workspace/concern-item";
import { OmissionList } from "@/components/workspace/omission-list";
import { EvidenceQuote } from "@/components/workspace/evidence-quote";
import {
  DocumentActions,
  StatusPoller,
} from "@/components/workspace/document-actions";
import { ChatDrawer } from "@/components/workspace/chat-drawer";
import { WorkspaceSplit } from "@/components/workspace/workspace-split";
import { FileText, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-rule py-3 last:border-0 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-xs font-medium text-stone sm:w-40">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-[13px] font-medium leading-relaxed text-ink">
        {value}
      </dd>
    </div>
  );
}

function EmptySection({ text }: { text: string }) {
  return (
    <p className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-text">
      {text}
    </p>
  );
}

export default async function WorkspacePage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) notFound();

  const doc = await getDocumentForUser(id, user.id);
  if (!doc) notFound();

  const sp = await searchParams;
  const requestedPage = Number(sp.page);

  const analysisRaw =
    doc.status === "ready" ? await getAnalysisForUser(id, user.id) : null;
  const parsedAnalysis = analysisRaw
    ? WorkspaceAnalysisSchema.safeParse(analysisRaw.result)
    : null;

  const counts = parsedAnalysis?.success
    ? {
        highlights: parsedAnalysis.data.highlights.length,
        concerns: parsedAnalysis.data.concerns.length,
        omissions: parsedAnalysis.data.omissions.length,
        positives: parsedAnalysis.data.positive_points.length,
      }
    : undefined;

  const chatDrawerNode = parsedAnalysis?.success ? (
    <ChatDrawer
      documentId={id}
      suggestedQuestions={parsedAnalysis.data.questions_to_ask.map(
        (q) => q.question
      )}
      disabledReason={null}
    />
  ) : null;

  const sections = parsedAnalysis?.success
    ? {
        overview: (
          <div className="space-y-4">
            <dl className="divide-y divide-rule rounded-2xl border border-rule bg-canvas p-4 sm:p-5">
              {parsedAnalysis.data.overview.document_type && (
                <Field
                  label="Document type"
                  value={parsedAnalysis.data.overview.document_type}
                />
              )}
              {parsedAnalysis.data.overview.parties.map((p, i) => (
                <Field
                  key={i}
                  label={`Party ${i + 1}`}
                  value={`${p.name} (${p.role})`}
                />
              ))}
              {parsedAnalysis.data.overview.dates.map((d, i) => (
                <Field key={i} label={d.label} value={d.value} />
              ))}
              {parsedAnalysis.data.overview.compensation && (
                <Field
                  label="Compensation"
                  value={parsedAnalysis.data.overview.compensation}
                />
              )}
              {parsedAnalysis.data.overview.duration && (
                <Field
                  label="Duration"
                  value={parsedAnalysis.data.overview.duration}
                />
              )}
              {parsedAnalysis.data.overview.notice_period && (
                <Field
                  label="Notice period"
                  value={parsedAnalysis.data.overview.notice_period}
                />
              )}
              {parsedAnalysis.data.overview.probation && (
                <Field
                  label="Probation"
                  value={parsedAnalysis.data.overview.probation}
                />
              )}
              {parsedAnalysis.data.overview.location && (
                <Field
                  label="Location"
                  value={parsedAnalysis.data.overview.location}
                />
              )}
              {parsedAnalysis.data.overview.hours && (
                <Field
                  label="Hours"
                  value={parsedAnalysis.data.overview.hours}
                />
              )}
              {parsedAnalysis.data.overview.benefits.length > 0 && (
                <Field
                  label="Benefits"
                  value={parsedAnalysis.data.overview.benefits.join("; ")}
                />
              )}
              {parsedAnalysis.data.overview.deadlines.map((d, i) => (
                <Field key={i} label={d.label} value={d.value} />
              ))}
            </dl>
          </div>
        ),
        concerns: (
          <div className="space-y-3.5">
            {parsedAnalysis.data.concerns.length === 0 ? (
              <EmptySection text="No potential concerns were identified." />
            ) : (
              parsedAnalysis.data.concerns.map((c, i) => (
                <ConcernItem key={i} documentId={id} concern={c} />
              ))
            )}
          </div>
        ),
        omissions: <OmissionList omissions={parsedAnalysis.data.omissions} />,
        highlights: (
          <div className="space-y-3">
            {parsedAnalysis.data.highlights.length === 0 ? (
              <EmptySection text="No notable provisions flagged as important." />
            ) : (
              parsedAnalysis.data.highlights.map((h, i) => (
                <article
                  key={i}
                  className="glass-panel rounded-2xl p-4 sm:p-5"
                >
                  <h3 className="mb-1.5 font-display text-base font-medium text-ink">
                    {h.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-slate-text">
                    {h.explanation}
                  </p>
                  <EvidenceQuote documentId={id} source={h.source} />
                </article>
              ))
            )}
          </div>
        ),
        positives: (
          <div className="space-y-3">
            {parsedAnalysis.data.positive_points.length === 0 ? (
              <EmptySection text="No notable positive provisions identified." />
            ) : (
              parsedAnalysis.data.positive_points.map((p, i) => (
                <article
                  key={i}
                  className="glass-panel rounded-2xl p-4 sm:p-5"
                >
                  <h3 className="mb-1.5 font-display text-base font-medium text-ink">
                    {p.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-slate-text">
                    {p.explanation}
                  </p>
                  <EvidenceQuote documentId={id} source={p.source} />
                </article>
              ))
            )}
          </div>
        ),
        chat: chatDrawerNode,
      }
    : null;

  return (
    <main className="obsidian-stage flex min-h-screen flex-col bg-paper text-ink">
      <header className="glass-nav sticky top-0 z-20">
        <div className="mx-auto flex min-h-14 w-full max-w-[1360px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:h-14 sm:flex-nowrap sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
              className="btn-clause-glass inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Documents</span>
            </Link>
            <span className="hidden h-4 w-px bg-rule sm:block" />
            <div className="flex min-w-0 items-center gap-2">
              <FileText
                className="h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <h1
                className="max-w-[42vw] truncate text-sm font-medium tracking-tight text-ink sm:max-w-md lg:max-w-lg"
                title={doc.originalFilename}
              >
                {doc.originalFilename}
              </h1>
              {doc.pageCount && (
                <span className="hidden rounded-md border border-rule bg-surface/80 px-2 py-0.5 text-xs font-medium text-slate-text tabular-nums sm:inline-block">
                  {doc.pageCount} {doc.pageCount === 1 ? "page" : "pages"}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="max-[420px]:hidden">
              <StatusPoller status={doc.status} />
            </span>
            <DocumentActions
              documentId={doc.id}
              status={doc.status}
              filename={doc.originalFilename}
            />
          </div>
        </div>
      </header>

      <div
        id="page-panel"
        className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-3 py-3 sm:px-6 sm:py-4 lg:px-8"
      >
        {!sections && doc.status !== "ready" && doc.status !== "failed" && (
          <div className="glass-panel mx-auto my-auto max-w-lg rounded-2xl p-8 text-center sm:p-10">
            <StatusPoller status={doc.status} />
            <h2 className="mt-4 font-display text-2xl font-medium text-ink">
              Analyzing your agreement
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-text">
              Clause is extracting pages, validating citations, and auditing
              omissions. Results will appear automatically once complete.
            </p>
            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-deep">
              <div className="shimmer-bar h-full w-full rounded-full" />
            </div>
          </div>
        )}

        {doc.status === "failed" && (
          <div className="glass-panel mx-auto my-auto max-w-lg rounded-2xl border-status-danger/35 p-8 text-center">
            <h2 className="mb-2 font-display text-2xl font-medium text-status-danger">
              Processing failed
            </h2>
            <p className="mb-6 text-sm text-slate-text">
              {errorMessage(doc.errorCode ?? "") ??
                "An error occurred while processing this document."}
            </p>
            <div className="flex justify-center">
              <DocumentActions
                documentId={doc.id}
                status={doc.status}
                filename={doc.originalFilename}
              />
            </div>
          </div>
        )}

        {doc.status === "ready" && (
          <WorkspaceSplit
            concernsCount={counts?.concerns ?? 0}
            pageCount={doc.pageCount}
            pdfPane={
              <PdfPane
                documentId={doc.id}
                initialPage={
                  Number.isInteger(requestedPage) && requestedPage >= 1
                    ? requestedPage
                    : 1
                }
                pageCount={doc.pageCount}
              />
            }
            analysisPane={
              sections ? (
                <AnalysisTabs
                  sections={sections}
                  counts={counts}
                  defaultTab="concerns"
                />
              ) : (
                <div className="glass-panel flex h-full items-center justify-center rounded-2xl p-8 text-center text-sm text-slate-text">
                  Stored analysis could not be loaded. Try re-running the
                  analysis.
                </div>
              )
            }
            chatPane={
              chatDrawerNode ?? (
                <div className="flex h-full items-center justify-center p-8 text-sm text-slate-text">
                  Document Q&amp;A is unavailable until analysis succeeds.
                </div>
              )
            }
          />
        )}
      </div>
    </main>
  );
}
