"use client";

import { useEffect, useState } from "react";
import { FileSearch, BookOpen, MessageSquare } from "lucide-react";

type MobilePane = "analysis" | "pdf" | "chat";

export function WorkspaceSplit({
  pdfPane,
  analysisPane,
  chatPane,
  concernsCount = 0,
  pageCount,
}: {
  pdfPane: React.ReactNode;
  analysisPane: React.ReactNode;
  chatPane: React.ReactNode;
  concernsCount?: number;
  pageCount?: number | null;
}) {
  const [mobilePane, setMobilePane] = useState<MobilePane>("analysis");

  useEffect(() => {
    function onJump() {
      if (window.innerWidth < 1024) {
        setMobilePane("pdf");
        document
          .getElementById("page-panel")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    window.addEventListener("clause:jump-page", onJump);
    return () => window.removeEventListener("clause:jump-page", onJump);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        className="glass-panel sticky top-[61px] z-10 grid grid-cols-3 gap-1 rounded-xl p-1 lg:hidden"
        role="tablist"
        aria-label="Mobile workspace view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "analysis"}
          onClick={() => setMobilePane("analysis")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
            mobilePane === "analysis"
              ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
              : "text-slate-text hover:text-ink"
          }`}
        >
          <FileSearch
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${
              mobilePane === "analysis" ? "text-primary" : "text-stone"
            }`}
          />
          <span>Analysis</span>
          {concernsCount > 0 && (
            <span className="rounded-sm bg-primary/12 px-1.5 py-0.5 text-[11px] font-semibold text-primary-deep tabular-nums">
              {concernsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "pdf"}
          onClick={() => setMobilePane("pdf")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
            mobilePane === "pdf"
              ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
              : "text-slate-text hover:text-ink"
          }`}
        >
          <BookOpen
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${
              mobilePane === "pdf" ? "text-evidence-blue" : "text-stone"
            }`}
          />
          <span className="tabular-nums">
            Source{pageCount ? ` (${pageCount}p)` : ""}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "chat"}
          onClick={() => setMobilePane("chat")}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
            mobilePane === "chat"
              ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
              : "text-slate-text hover:text-ink"
          }`}
        >
          <MessageSquare
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${
              mobilePane === "chat" ? "text-primary" : "text-stone"
            }`}
          />
          <span>Q&amp;A</span>
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        <div
          className={`${
            mobilePane === "pdf" ? "flex" : "hidden"
          } h-[calc(100dvh-140px)] min-h-[420px] min-w-0 flex-col lg:col-span-6 lg:flex lg:h-[calc(100vh-92px)] lg:min-h-[580px]`}
        >
          {pdfPane}
        </div>

        <div
          className={`${
            mobilePane === "analysis" ? "flex" : "hidden"
          } min-h-[calc(100dvh-140px)] min-w-0 flex-col lg:col-span-6 lg:flex lg:h-[calc(100vh-92px)] lg:min-h-[580px]`}
        >
          {analysisPane}
        </div>

        {mobilePane === "chat" && (
          <div className="glass-panel flex h-[calc(100dvh-140px)] min-h-[440px] min-w-0 flex-col overflow-hidden rounded-2xl lg:hidden">
            {chatPane}
          </div>
        )}
      </div>
    </div>
  );
}
