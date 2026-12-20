import type { Metadata } from "next";
import { UploadDropzone } from "@/components/dashboard/upload-dropzone";
import { DocumentList } from "@/components/dashboard/document-list";
import { getSessionUser } from "@/lib/session";
import { listDocumentsForUser } from "@/lib/documents/repository";
import { FileText, CheckCircle2, HardDrive } from "lucide-react";
import { SiteHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/site-footer";

export const metadata: Metadata = { title: "Documents - Clause" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) throw new Error("Local workspace database is unavailable");

  const list = await listDocumentsForUser(user.id);
  const totalDocs = list.items.length;
  const readyDocs = list.items.filter((d) => d.status === "ready").length;

  return (
    <div className="obsidian-stage flex min-h-screen w-full flex-col bg-paper text-ink">
      <SiteHeader
        currentPage="dashboard"
        rightSlot={
          <span className="inline-flex items-center gap-2 rounded-lg border border-rule bg-surface/75 px-3 py-1.5 text-xs font-medium text-ink">
            <HardDrive className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Local workspace</span>
          </span>
        }
      />

      <main className="w-full flex-1">
        <section className="border-b border-rule">
          <div className="mx-auto flex w-full max-w-[1360px] flex-col justify-between gap-6 px-4 py-8 sm:px-8 sm:py-10 md:flex-row md:items-end lg:px-12">
            <div>
              <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Documents
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-text sm:text-base">
                Upload a PDF to audit clauses, verify page citations, and inspect
                missing protections.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-surface/75 px-3 py-2 font-medium text-ink sm:hidden">
                <HardDrive className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Local workspace</span>
              </span>

              {totalDocs > 0 && (
                <>
                  <div className="glass-panel flex items-center gap-2 rounded-lg px-3.5 py-2">
                    <FileText className="h-4 w-4 text-stone" aria-hidden="true" />
                    <span className="text-slate-text">Total</span>
                    <strong className="font-semibold text-ink tabular-nums">
                      {totalDocs}
                    </strong>
                  </div>
                  {readyDocs > 0 && (
                    <div className="flex items-center gap-2 rounded-lg border border-status-success/30 bg-status-success/10 px-3.5 py-2 text-status-success">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Ready</span>
                      <strong className="font-semibold tabular-nums">
                        {readyDocs}
                      </strong>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-10 px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
          <section aria-label="Upload document" className="w-full">
            <UploadDropzone />
          </section>

          <section
            aria-label="Uploaded documents list"
            className="flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <h2 className="font-display text-lg font-medium tracking-tight text-ink">
                Repository
              </h2>

              {totalDocs > 0 && (
                <span className="text-xs font-medium text-slate-text tabular-nums">
                  {totalDocs} {totalDocs === 1 ? "agreement" : "agreements"}
                </span>
              )}
            </div>

            <DocumentList items={list.items} nextCursor={list.nextCursor} />
          </section>
        </div>
      </main>

      <SiteFooter compact />
    </div>
  );
}
