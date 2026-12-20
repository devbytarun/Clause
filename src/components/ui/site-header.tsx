"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandMark } from "./brand-mark";

interface SiteHeaderProps {
  currentPage: "dashboard" | "privacy" | "terms";
  rightSlot?: React.ReactNode;
}

export function SiteHeader({ currentPage, rightSlot }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/", label: "Home", active: false },
    {
      href: "/dashboard",
      label: "Documents",
      active: currentPage === "dashboard",
    },
    {
      href: "/privacy",
      label: "Privacy",
      active: currentPage === "privacy",
    },
    {
      href: "/terms",
      label: "Terms",
      active: currentPage === "terms",
    },
  ];

  return (
    <header className="glass-nav sticky top-0 z-30 w-full">
      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <BrandMark href="/" size="md" />

          <nav
            className="hidden items-center gap-1.5 border-l border-rule pl-5 text-sm sm:flex"
            aria-label="Workspace navigation"
          >
            {navLinks.map((item) =>
              item.active ? (
                <span
                  key={item.href}
                  aria-current="page"
                  className="whitespace-nowrap rounded-lg border border-rule bg-canvas px-2.5 py-1.5 font-medium text-ink shadow-[var(--shadow-glass-pill)]"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-slate-text no-underline transition-colors hover:bg-canvas/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightSlot && <div className="hidden sm:flex">{rightSlot}</div>}

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="btn-clause-glass flex h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary sm:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mobileMenuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="glass-elevated animate-panel-enter border-x-0 border-t-0 motion-reduce:animate-none sm:hidden">
          <nav
            className="flex flex-col gap-1 px-4 py-3 text-base font-medium"
            aria-label="Mobile workspace navigation"
          >
            {navLinks.map((item) =>
              item.active ? (
                <span
                  key={item.href}
                  aria-current="page"
                  className="flex min-h-11 items-center justify-between rounded-xl border border-rule bg-canvas px-3 text-ink"
                >
                  <span>{item.label}</span>
                </span>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-xl px-3 text-slate-text no-underline transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-stone" aria-hidden="true" />
                </Link>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
