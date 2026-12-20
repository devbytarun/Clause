"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Check,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { SiteFooter } from "@/components/ui/site-footer";
import { Reveal } from "@/components/ui/reveal";
import { WorkspaceSpecimen } from "@/components/landing/workspace-specimen";

const CITATION_STATES = [
  {
    label: "Verified",
    tone: "success" as const,
    detail: "Exact substring matched on the cited page.",
  },
  {
    label: "Fuzzy spacing match",
    tone: "success" as const,
    detail: "Matched on the cited page allowing for PDF line-wrap spacing.",
  },
  {
    label: "Corrected page",
    tone: "warning" as const,
    detail: "Quote located on a different page and re-linked automatically.",
  },
  {
    label: "Unverified",
    tone: "danger" as const,
    detail: "Could not be matched against extracted text; flagged for caution.",
  },
];

const PIPELINE_STAGES = [
  {
    step: "01",
    title: "Upload and validate PDF",
    detail:
      "Checks file signature, enforces the 20 MB and 120-page limits, and fingerprints content to catch duplicates.",
  },
  {
    step: "02",
    title: "Store privately on host",
    detail:
      "Saves the document in local .storage and caches it in browser IndexedDB for fast side-by-side viewing.",
  },
  {
    step: "03",
    title: "Extract page-level text",
    detail:
      "Runs deterministic unpdf extraction to capture raw text per page with explicit page boundaries.",
  },
  {
    step: "04",
    title: "Generate structured review",
    detail:
      "Produces Overview fields, Highlights, Positives, Concerns, Omissions, and follow-up questions in one schema.",
  },
  {
    step: "05",
    title: "Verify every quote",
    detail:
      "Cross-checks every proposed citation against extracted page strings before anything is rendered in the UI.",
  },
  {
    step: "06",
    title: "Grounded Q&A and redlines",
    detail:
      "Answers questions only from document text and drafts gentle, standard, or firm counter-proposal emails.",
  },
];

const EXTRACTED_CAPABILITIES = [
  {
    label: "Overview ledger",
    value:
      "Document type, named parties, compensation, duration, probation, notice period, hours, benefits, and deadlines.",
  },
  {
    label: "Concerns and redlines",
    value:
      "Priority-ranked findings separating document facts from interpretation, paired with track-change diffs.",
  },
  {
    label: "Negative-space omissions",
    value:
      "Detects absent baseline protections such as liability caps or termination terms with copyable protective clauses.",
  },
  {
    label: "Negotiation email drafts",
    value:
      "Three ready-to-copy outreach tones (Gentle, Standard, and Firm) anchored to each concern.",
  },
];

const WORKSPACE_BOUNDARIES = [
  {
    label: "Supported files",
    value:
      "Text-layer PDFs up to 20 MB and 120 pages, including offer letters, NDAs, service agreements, and vendor drafts.",
  },
  {
    label: "No invented scores",
    value:
      "Avoids numeric legal-risk scores, enforceability verdicts, and unsupported claims about external statutes.",
  },
  {
    label: "Scanned PDFs",
    value:
      "Image-only PDFs without an embedded text layer are detected and labeled rather than verified as exact matches.",
  },
  {
    label: "Seven-day retention",
    value:
      "Documents purge automatically after seven days, or immediately on manual deletion from the workspace.",
  },
];

const FAQ_ITEMS = [
  {
    question: "Is Clause a substitute for qualified legal counsel?",
    answer:
      "No. Clause provides informational document reading only. It extracts clauses, separates what is written in the text from commentary and open questions, and checks citations against extracted page text, without giving legal opinions or enforceability advice.",
  },
  {
    question: "How does citation verification work under the hood?",
    answer:
      "During upload, Clause extracts raw text per page using unpdf. After Gemini returns findings, a deterministic validator searches the cited page for exact or whitespace-normalized matches. Quotes found on another page are corrected to that page; quotes that cannot be matched are marked unverified.",
  },
  {
    question: "What happens when a PDF has no selectable text layer?",
    answer:
      "If a PDF is scanned without an embedded text layer, Clause cannot verify quotes against raw page strings and labels those references accordingly rather than presenting them as exact matches.",
  },
  {
    question: "What file types and document sizes are supported?",
    answer:
      "Clause currently analyzes PDF uploads up to 20 MB and 120 pages in English. DOCX files, image uploads, and multi-document comparisons are not part of the current workspace.",
  },
  {
    question: "Where are uploaded PDFs and extracted text stored?",
    answer:
      "Your browser caches the PDF in IndexedDB for local viewing, while the server stores the uploaded file in its local .storage folder and extracted pages and analysis in PostgreSQL. Extracted text is sent to Google's Gemini API for processing. Deleting a document removes its file, pages, analysis, and chat history.",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  return (
    <div className="obsidian-stage min-h-screen w-full overflow-x-clip bg-paper text-ink">
      {/* Frosted glass sticky navigation */}
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
          scrolled
            ? "glass-nav"
            : "border-b border-hairline-soft bg-canvas/88 backdrop-blur-xl"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <BrandMark href="/" size="md" />

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-text md:flex"
            aria-label="Main navigation"
          >
            <a
              href="#verification"
              className="whitespace-nowrap rounded-md px-1.5 py-1 no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              Verification
            </a>
            <a
              href="#pipeline"
              className="whitespace-nowrap rounded-md px-1.5 py-1 no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              Pipeline
            </a>
            <a
              href="#structure"
              className="whitespace-nowrap rounded-md px-1.5 py-1 no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              Structure
            </a>
            <a
              href="#scope"
              className="whitespace-nowrap rounded-md px-1.5 py-1 no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              Scope
            </a>
            <a
              href="#faq"
              className="whitespace-nowrap rounded-md px-1.5 py-1 no-underline transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="btn-clause-primary hidden h-10 items-center justify-center whitespace-nowrap rounded-xl px-4 text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
            >
              Open workspace
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="btn-clause-glass flex h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary md:hidden"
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

        {/* Mobile Glass Drawer */}
        {mobileMenuOpen && (
          <div className="glass-elevated animate-panel-enter border-x-0 border-t-0 motion-reduce:animate-none md:hidden">
            <nav
              className="flex flex-col gap-1 px-4 py-4 text-base font-medium"
              aria-label="Mobile navigation"
            >
              {[
                { href: "#verification", label: "Verification" },
                { href: "#pipeline", label: "Pipeline" },
                { href: "#structure", label: "Structure" },
                { href: "#scope", label: "Scope" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-xl px-3 text-ink no-underline transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-stone" aria-hidden="true" />
                </a>
              ))}
              <div className="mt-2 border-t border-rule pt-3">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-clause-primary flex h-11 w-full items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold no-underline"
                >
                  Open workspace
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="w-full">
        {/* 1. Stage Hero — Luminous Warm White + Interactive Glass Workspace Specimen */}
        <section className="border-b border-rule bg-canvas pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-24">
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-5">
                <h1 className="animate-reveal font-display text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink motion-reduce:animate-none sm:text-[52px] lg:text-[58px]">
                  Read contracts against the exact page text.
                </h1>

                <p
                  className="animate-reveal mt-5 max-w-[48ch] text-base leading-[1.65] text-slate-text motion-reduce:animate-none sm:text-lg"
                  style={{ animationDelay: "70ms" }}
                >
                  Verify contract quotes against exact source pages and surface
                  missing protections.
                </p>

                <div
                  className="animate-reveal mt-8 flex flex-wrap items-center gap-3.5 motion-reduce:animate-none"
                  style={{ animationDelay: "130ms" }}
                >
                  <Link
                    href="/dashboard"
                    className="btn-clause-primary inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>Analyze a PDF</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#verification"
                    className="btn-clause-glass inline-flex h-12 items-center justify-center whitespace-nowrap rounded-xl px-5 text-sm font-medium no-underline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    How verification works
                  </a>
                </div>
              </div>

              <div
                className="animate-reveal min-w-0 motion-reduce:animate-none lg:col-span-7"
                style={{ animationDelay: "100ms" }}
              >
                <WorkspaceSpecimen />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Verification Architecture — Warm Beige Ground + 4 Citation States */}
        <section
          id="verification"
          className="border-b border-rule bg-paper py-20 sm:py-28"
        >
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <Reveal>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="min-w-0 lg:col-span-5">
                  <h2 className="font-display text-3xl font-medium leading-[1.1] tracking-tight text-ink sm:text-[42px]">
                    Built around what fails when models read legal text.
                  </h2>
                  <p className="mt-5 max-w-[52ch] text-base leading-[1.7] text-slate-text">
                    Most document tools pass a summary straight from the model to
                    the screen. When a quote is paraphrased, shifted to the
                    wrong page, or inferred from outside law, the reader has no
                    way to tell without re-reading the entire PDF.
                  </p>
                  <p className="mt-3.5 max-w-[52ch] text-base leading-[1.7] text-slate-text">
                    Clause splits extraction and verification into separate
                    passes so ungrounded output is caught before rendering.
                  </p>
                </div>

                <div className="space-y-4 lg:col-span-7">
                  <div className="glass-panel rounded-2xl p-6 sm:p-7">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                      <h3 className="font-display text-lg font-medium text-ink">
                        Page-text validation gate
                      </h3>
                      <span className="text-xs font-semibold text-evidence-blue">
                        Exact and fuzzy match
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-text">
                      Each finding&apos;s quote is matched against the raw text
                      extracted from that page. If the wording exists on a
                      different page (for example, page 3 instead of page 1), the
                      citation is corrected automatically; if no page contains
                      it, it is flagged as unverified.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="glass-panel rounded-2xl p-6 sm:col-span-7">
                      <h3 className="font-display text-lg font-medium text-ink">
                        Refusal when terms are deferred
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-text">
                        In a draft where payment terms say &ldquo;to be agreed
                        separately,&rdquo; asking &ldquo;When do I get
                        paid?&rdquo; returns a direct not-found response instead
                        of a fabricated schedule.
                      </p>
                    </div>

                    <div className="glass-panel rounded-2xl p-6 sm:col-span-5">
                      <h3 className="font-display text-lg font-medium text-ink">
                        No outside legal advice
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-text">
                        Questions about enforceability under external statutes
                        trigger a hard boundary deflection back to qualified
                        counsel.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Citation Integrity Strip */}
              <div className="mt-14 border-t border-rule pt-10">
                <h3 className="font-display text-lg font-medium text-ink">
                  Four deterministic citation states
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {CITATION_STATES.map((state) => {
                    const iconColor =
                      state.tone === "success"
                        ? "border-status-success/30 bg-status-success/10 text-status-success"
                        : state.tone === "warning"
                          ? "border-status-warning/30 bg-status-warning/10 text-status-warning"
                          : "border-status-danger/30 bg-status-danger/10 text-status-danger";
                    return (
                      <div
                        key={state.label}
                        className="glass-panel rounded-2xl p-5"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${iconColor}`}
                        >
                          {state.tone === "success" && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {state.tone === "warning" && (
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          {state.tone === "danger" && (
                            <AlertCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>{state.label}</span>
                        </span>
                        <p className="mt-3 text-sm leading-relaxed text-slate-text">
                          {state.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. Six-Stage Pipeline — Warm White Band */}
        <section
          id="pipeline"
          className="border-b border-rule bg-canvas py-20 sm:py-28"
        >
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <Reveal>
              <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <h2 className="font-display text-3xl font-medium leading-[1.1] tracking-tight text-ink sm:text-[42px]">
                    Six stages from upload to verified citation.
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <p className="max-w-[54ch] text-base leading-[1.65] text-slate-text">
                    The model proposes structured findings, while deterministic
                    application code decides which citations are trustworthy
                    enough to display.
                  </p>
                </div>
              </div>

              <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {PIPELINE_STAGES.map((item) => (
                  <li
                    key={item.step}
                    className="glass-panel flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-primary-deep">
                        {item.step}
                      </span>
                      <h3 className="mt-2 font-display text-lg font-medium text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-text">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* 4. Structured Review — Warm Beige Band with Realistic Studio Photography */}
        <section
          id="structure"
          className="border-b border-rule bg-paper py-20 sm:py-28"
        >
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <Reveal>
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="min-w-0 lg:col-span-6">
                  <figure className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-hairline-strong bg-surface-code shadow-[var(--shadow-card)]">
                    <Image
                      src="/images/clause-desk-dark.jpg"
                      alt="Printed cotton agreement sheets beneath a beveled smoked-glass bar beside a matte black pen on a dark charcoal desk"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </figure>
                </div>

                <div className="min-w-0 lg:col-span-6">
                  <h2 className="font-display text-3xl font-medium leading-[1.1] tracking-tight text-ink sm:text-[42px]">
                    Facts, commentary, and missing clauses kept apart.
                  </h2>
                  <p className="mt-4 max-w-[54ch] text-base leading-[1.7] text-slate-text">
                    Instead of collapsing an entire agreement into a single
                    numeric score, Clause separates every concern and runs a
                    negative-space check for missing baseline terms.
                  </p>

                  <dl className="mt-8 divide-y divide-rule border-y border-rule">
                    <div className="py-4 sm:grid sm:grid-cols-12 sm:gap-4">
                      <dt className="text-sm font-semibold text-primary-deep sm:col-span-4">
                        Document fact
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-ink-tint sm:col-span-8 sm:mt-0">
                        What the agreement explicitly states, paired with a
                        clickable jump to the exact PDF page or extracted text
                        layer.
                      </dd>
                    </div>

                    <div className="py-4 sm:grid sm:grid-cols-12 sm:gap-4">
                      <dt className="text-sm font-semibold text-ink sm:col-span-4">
                        Interpretation
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-text sm:col-span-8 sm:mt-0">
                        How the wording operates in practice, separated from the
                        quoted text so commentary never poses as fact.
                      </dd>
                    </div>

                    <div className="py-4 sm:grid sm:grid-cols-12 sm:gap-4">
                      <dt className="text-sm font-semibold text-ink sm:col-span-4">
                        Omissions &amp; redlines
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-text sm:col-span-8 sm:mt-0">
                        Missing liability caps, notice terms, or termination
                        protections surfaced alongside suggested replacement
                        wording and email drafts.
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 5. Scope & Workspace Capabilities — Warm White Band */}
        <section
          id="scope"
          className="border-b border-rule bg-canvas py-20 sm:py-28"
        >
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <Reveal>
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-medium leading-[1.1] tracking-tight text-ink sm:text-[42px]">
                  What every workspace review covers.
                </h2>
                <p className="mt-4 text-base leading-[1.7] text-slate-text">
                  Side-by-side PDF reading, structured extraction, and explicit
                  operational boundaries in one private local workspace.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-6">
                  <div className="flex items-center gap-2.5 border-b border-rule pb-4">
                    <Sparkles
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-medium text-ink">
                      Structured extraction and redlines
                    </h3>
                  </div>
                  <dl className="mt-2 divide-y divide-rule">
                    {EXTRACTED_CAPABILITIES.map((item) => (
                      <div key={item.label} className="py-4">
                        <dt className="text-sm font-semibold text-ink">
                          {item.label}
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-slate-text">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-6">
                  <div className="flex items-center gap-2.5 border-b border-rule pb-4">
                    <AlertCircle
                      className="h-4 w-4 text-evidence-blue"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-medium text-ink">
                      Workspace scope and boundaries
                    </h3>
                  </div>
                  <dl className="mt-2 divide-y divide-rule">
                    {WORKSPACE_BOUNDARIES.map((item) => (
                      <div key={item.label} className="py-4">
                        <dt className="text-sm font-semibold text-ink">
                          {item.label}
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-slate-text">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 6. FAQ — Warm Beige Ground + Open Typography Accordion */}
        <section id="faq" className="border-b border-rule bg-paper py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <Reveal>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="min-w-0 lg:col-span-4">
                  <h2 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-[42px]">
                    Questions
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-text">
                    Details on how extraction, verification, and local document
                    storage behave in practice.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/privacy"
                      className="text-sm font-semibold text-primary-deep underline decoration-primary/35 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      Read full privacy disclosure
                    </Link>
                  </div>
                </div>

                <div className="divide-y divide-rule border-y border-rule lg:col-span-8">
                  {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="py-1">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3.5 text-left text-base font-medium text-ink transition-colors hover:text-primary-deep focus-visible:outline-2 focus-visible:outline-primary"
                          aria-expanded={isOpen}
                        >
                          <span>{item.question}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className={`h-4 w-4 shrink-0 text-stone transition-transform duration-200 motion-reduce:transition-none ${
                              isOpen ? "rotate-180 text-primary" : ""
                            }`}
                          />
                        </button>
                        <div
                          className="accordion-content"
                          data-open={isOpen ? "true" : "false"}
                        >
                          <div className="accordion-inner">
                            <p className="pb-5 text-sm leading-[1.7] text-slate-text">
                              {item.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 7. Closing Glass CTA Band */}
        <section className="bg-paper py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12">
            <div className="glass-panel flex flex-col items-start justify-between gap-6 rounded-2xl p-7 sm:p-10 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                  Open the workspace and inspect a PDF.
                </h2>
                <p className="mt-2 text-sm text-slate-text">
                  No account setup required. Informational reading only, not
                  legal advice.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="btn-clause-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-7 text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Go to documents</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
