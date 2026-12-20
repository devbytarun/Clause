"use client";

import { useState } from "react";
import {
  FileText,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";

export type TabId =
  | "overview"
  | "concerns"
  | "omissions"
  | "highlights"
  | "positives"
  | "chat";

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabDef[] = [
  { id: "overview", label: "Overview", icon: FileText },
  { id: "concerns", label: "Concerns", icon: AlertTriangle },
  { id: "omissions", label: "Omissions", icon: ShieldAlert },
  { id: "highlights", label: "Highlights", icon: Sparkles },
  { id: "positives", label: "Positives", icon: CheckCircle2 },
  { id: "chat", label: "Q&A", icon: MessageSquare },
];

export function AnalysisTabs({
  sections,
  counts = {},
  defaultTab = "overview",
  hideChatTabOnMobile = true,
}: {
  sections: Partial<Record<TabId, React.ReactNode>>;
  counts?: Partial<Record<TabId, number>>;
  defaultTab?: TabId;
  hideChatTabOnMobile?: boolean;
}) {
  const [active, setActive] = useState<TabId>(defaultTab);
  const visibleTabs = TABS.filter((t) => sections[t.id] !== undefined);

  function handleKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (idx + dir + visibleTabs.length) % visibleTabs.length;
    const nextTab = visibleTabs[nextIdx];
    if (nextTab) {
      setActive(nextTab.id);
      document.getElementById(`analysis-tab-${nextTab.id}`)?.focus();
    }
  }

  return (
    <div className="glass-panel flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl">
      <div
        role="tablist"
        aria-label="Document analysis sections"
        aria-orientation="horizontal"
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-rule bg-surface/80 p-1.5 no-scrollbar touch-pan-x sm:p-2"
      >
        {visibleTabs.map((tab, idx) => {
          const isActive = active === tab.id;
          const count = counts[tab.id];
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`analysis-tab-${tab.id}`}
              aria-controls={`analysis-panel-${tab.id}`}
              aria-selected={isActive}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`${
                tab.id === "chat" && hideChatTabOnMobile
                  ? "hidden lg:flex"
                  : "flex"
              } relative min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary sm:flex-1 sm:px-2.5 ${
                isActive
                  ? "bg-canvas text-ink shadow-[var(--shadow-glass-pill)]"
                  : "text-slate-text hover:bg-canvas/60 hover:text-ink"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-primary"
                />
              )}
              <Icon
                aria-hidden="true"
                className={`h-3.5 w-3.5 max-[420px]:hidden ${
                  isActive
                    ? tab.id === "concerns" || tab.id === "omissions"
                      ? "text-primary"
                      : "text-evidence-blue"
                    : "text-stone"
                }`}
              />
              <span>{tab.label}</span>
              {typeof count === "number" && count > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                    isActive
                      ? tab.id === "concerns" || tab.id === "omissions"
                        ? "bg-primary/12 text-primary-deep"
                        : "bg-evidence-blue/12 text-evidence-blue"
                      : "bg-surface-deep text-slate-text"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`analysis-panel-${active}`}
        aria-labelledby={`analysis-tab-${active}`}
        tabIndex={0}
        className={`no-scrollbar min-h-0 min-w-0 flex-1 overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
          active === "chat"
            ? "flex flex-col overflow-hidden p-0"
            : "overflow-y-auto p-4 sm:p-6"
        }`}
      >
        <div
          key={active}
          className="animate-panel-enter h-full motion-reduce:animate-none"
        >
          {sections[active]}
        </div>
      </div>
    </div>
  );
}
