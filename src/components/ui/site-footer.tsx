import Link from "next/link";
import { BrandMark } from "./brand-mark";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="relative w-full border-t border-rule bg-canvas text-slate-text">
      <div className="clause-accent-rule h-px w-full" aria-hidden="true" />

      {compact ? (
        <div className="mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center gap-3">
            <BrandMark size="sm" />
            <span className="text-stone">
              Informational document analysis only, not legal advice.
            </span>
          </div>
          <nav
            className="flex flex-wrap items-center gap-5 font-medium"
            aria-label="Footer navigation"
          >
            <Link
              href="/"
              className="whitespace-nowrap text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Home
            </Link>
            <Link
              href="/dashboard"
              className="whitespace-nowrap text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Workspace
            </Link>
            <Link
              href="/privacy"
              className="whitespace-nowrap text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="whitespace-nowrap text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Terms
            </Link>
          </nav>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[1360px] px-4 py-14 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandMark size="md" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-text">
                Automated reading for contracts, offer letters, and NDAs. Every
                citation is checked against extracted PDF page text before
                display.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <div className="mb-3 text-sm font-medium text-ink">Product</div>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link
                      href="/dashboard"
                      className="text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Open workspace
                    </Link>
                  </li>
                  <li>
                    <a
                      href="#verification"
                      className="text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Citation verification
                    </a>
                  </li>
                  <li>
                    <a
                      href="#structure"
                      className="text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Finding structure
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div className="mb-3 text-sm font-medium text-ink">Scope</div>
                <ul className="space-y-2.5 text-sm text-slate-text">
                  <li>Offer letters</li>
                  <li>NDAs</li>
                  <li>Service agreements</li>
                  <li>Vendor drafts</li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <div className="mb-3 text-sm font-medium text-ink">
                  Disclosure
                </div>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link
                      href="/privacy"
                      className="text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Privacy policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="text-slate-text no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      Terms of use
                    </Link>
                  </li>
                </ul>
                <p className="mt-4 text-xs text-stone">
                  Informational reading only, not legal advice.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-rule pt-6 text-xs text-stone sm:flex-row sm:items-center">
            <p>
              {new Date().getFullYear()} Clause. Informational document analysis
              only.
            </p>
            <p>Local storage and Gemini extraction pipeline</p>
          </div>
        </div>
      )}
    </footer>
  );
}
