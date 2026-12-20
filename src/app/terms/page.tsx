import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/site-footer";

export const metadata: Metadata = { title: "Terms - Clause" };

const TERMS_CLAUSES = [
  {
    title: "Informational reading only",
    body: "Clause provides automated, AI-assisted reading of documents you upload. The output is informational only. It is not legal advice, does not create an attorney-client relationship, and does not determine whether any document or clause is legal, valid, or enforceable.",
  },
  {
    title: "Verification scope",
    body: "AI analysis can be incomplete or incorrect. Every citation is machine-checked against the text of your document where possible, but verification of a citation is not verification of the interpretation. Always read the underlying document yourself and consult a qualified professional for decisions that matter.",
  },
  {
    title: "Permission to upload",
    body: "You must have the right to upload any document you submit. Do not upload documents if you are not permitted to share them with the cloud services described on the Privacy page.",
  },
  {
    title: "Warranty disclaimer",
    body: "The service is provided as-is, without warranties of any kind, to the maximum extent permitted by law.",
  },
];

export default function TermsPage() {
  return (
    <div className="obsidian-stage flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader
        currentPage="terms"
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
            Terms of use
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-text">
            Boundaries of automated reading, citation checks, and user upload
            responsibilities.
          </p>
        </div>

        <div className="glass-panel mt-10 divide-y divide-rule rounded-2xl">
          {TERMS_CLAUSES.map((item) => (
            <section key={item.title} className="p-6 sm:p-8">
              <h2 className="font-display text-xl font-medium tracking-tight text-ink">
                {item.title}
              </h2>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-slate-text">
                {item.body}
              </p>
            </section>
          ))}
        </div>
      </main>

      <SiteFooter compact />
    </div>
  );
}
