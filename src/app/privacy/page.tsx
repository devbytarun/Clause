import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/site-footer";

export const metadata: Metadata = { title: "Privacy - Clause" };

const SECTIONS: { heading: string; body: React.ReactNode }[] = [
  {
    heading: "What happens when you upload a document",
    body: (
      <p>
        Your document is saved in the local{" "}
        <code className="rounded bg-surface-deep px-1.5 py-0.5 font-mono text-xs text-ink">
          .storage
        </code>{" "}
        folder of the machine running Clause, processed for text extraction, and
        sent to Google&apos;s Gemini API for analysis. Results are stored in the
        PostgreSQL database configured for this deployment. This is server-side
        local storage, not browser-only storage.
      </p>
    ),
  },
  {
    heading: "Privacy boundary",
    body: (
      <p>
        Local filesystem storage means the PDF is not placed in a separate
        file-hosting service, but it does not mean that the content never leaves
        the machine. Extracted text and document-grounded chat context are sent
        to Gemini. A fully private deployment requires a local AI model or an AI
        provider with a suitable no-training policy.
      </p>
    ),
  },
  {
    heading: "What we collect and store",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>The PDF file itself (local filesystem storage)</li>
        <li>The filename you uploaded it with</li>
        <li>File size, type, and content hash (for duplicate detection)</li>
        <li>Extracted per-page text (used to verify every AI citation)</li>
        <li>Your analysis results and chat conversation messages</li>
        <li>No account email, as authentication is disabled</li>
      </ul>
    ),
  },
  {
    heading: "What is sent to the AI service",
    body: (
      <p>
        The full extracted text of your document (with page markers), the
        analysis request, or your chat question plus recent chat history. Nothing
        else is sent, and other users&apos; documents are never mixed with
        yours.
      </p>
    ),
  },
  {
    heading: "Free-tier AI disclosure",
    body: (
      <p>
        This service currently uses Gemini&apos;s free API tier. On the free
        tier, Google may use submitted content to improve its products. Do not
        upload information you are not comfortable transmitting to Google under
        those terms. If this service moves to a paid tier, this page will state
        that paid-tier submissions are not used for product improvement.
      </p>
    ),
  },
  {
    heading: "Logs",
    body: (
      <p>
        Operational logs contain event metadata only: document IDs, sizes, stage
        durations, error codes, and token counts. Logs never contain document
        text, filenames, prompts, or chat message content.
      </p>
    ),
  },
  {
    heading: "Deletion",
    body: (
      <p>
        Documents are automatically permanently deleted seven days after upload.
        The sweep removes the stored file, extracted pages, analysis, and chat
        history. Manual deletion hides a document immediately and removes the
        same data during the next cleanup operation. Encrypted database backups
        may retain deleted data for a limited period after deletion; the
        retention window is set by the database provider plan.
      </p>
    ),
  },
  {
    heading: "Scanned documents",
    body: (
      <p>
        For PDFs without a usable text layer, citations shown in the app are
        AI-identified references that cannot be independently verified against
        extracted text. These are labeled as such wherever they appear.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="obsidian-stage flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader
        currentPage="privacy"
        rightSlot={
          <Link
            href="/dashboard"
            className="btn-clause-glass inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span>Open workspace</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-8 sm:py-16">
        <div className="border-b border-rule pb-8">
          <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            Privacy disclosure
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-text">
            How Clause handles local file storage, database records, and
            external Gemini extraction requests.
          </p>
        </div>

        <div className="mt-10 space-y-5">
          {SECTIONS.map((s) => (
            <section
              key={s.heading}
              className="glass-panel rounded-2xl p-6 sm:p-7"
            >
              <h2 className="font-display text-xl font-medium tracking-tight text-ink">
                {s.heading}
              </h2>
              <div className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-text">
                {s.body}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-10 text-sm text-stone">
          Questions about this policy? Contact the operator of this deployment.
        </p>
      </main>

      <SiteFooter compact />
    </div>
  );
}
