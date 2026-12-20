"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import type { PageSearchHit } from "@/lib/documents/repository";

export function PageSearch({
  documentId,
  onJump,
}: {
  documentId: string;
  onJump: (page: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<PageSearchHit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  function handleChange(value: string) {
    setQuery(value);
    if (value.trim().length < 2) {
      setHits(null);
      setLoading(false);
      setOpen(false);
    } else {
      setOpen(true);
    }
  }

  function handleClear() {
    setQuery("");
    setHits(null);
    setLoading(false);
    setOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/documents/${documentId}/pages/search?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const body = await res.json();
          setHits(body.hits as PageSearchHit[]);
          setOpen(true);
        }
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, documentId]);

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onFocus={() => {
            if (hits !== null || query.trim().length >= 2) setOpen(true);
          }}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search PDF text"
          aria-label="Search document text"
          className="h-9 w-full rounded-lg border border-hairline-strong bg-surface/80 pl-8 pr-7 text-xs text-ink transition-colors placeholder:text-stone hover:bg-surface focus-visible:border-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:h-8"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-md text-stone transition-colors hover:bg-surface-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {open && (loading || hits !== null) && (
        <div className="glass-elevated animate-panel-enter absolute left-0 right-0 top-full z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl motion-reduce:animate-none sm:left-auto sm:w-80">
          <div className="flex items-center justify-between border-b border-rule bg-surface-deep/75 px-3 py-2 text-[11px] font-medium text-slate-text">
            <span>Search results</span>
            {hits && <span className="tabular-nums">{hits.length} matches</span>}
          </div>
          {loading && (
            <p className="p-3.5 text-xs text-slate-text">Searching pages…</p>
          )}
          {!loading && hits !== null && hits.length === 0 && (
            <p className="p-4 text-center text-xs text-slate-text">
              No matches found in this document.
            </p>
          )}
          {!loading &&
            hits?.map((hit) => (
              <button
                key={hit.pageNumber}
                type="button"
                onClick={() => {
                  onJump(hit.pageNumber);
                  setOpen(false);
                }}
                className="block w-full border-b border-rule p-3 text-left transition-colors last:border-0 hover:bg-surface/80 focus-visible:bg-surface/80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary tabular-nums">
                    Page {hit.pageNumber}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-stone">
                    <span>Jump</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
                <span className="line-clamp-2 block text-xs leading-relaxed text-ink-tint">
                  {hit.snippet}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
