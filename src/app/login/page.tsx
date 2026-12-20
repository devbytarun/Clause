import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { SiteFooter } from "@/components/ui/site-footer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace - Clause" };

export default function LoginPage() {
  return (
    <div className="obsidian-stage flex min-h-screen flex-col bg-paper text-ink">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="glass-panel w-full max-w-md rounded-2xl p-8 text-center">
          <div className="mb-6 flex justify-center">
            <BrandMark size="lg" />
          </div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
            Local workspace ready
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-text">
            Sign-in is not required. Clause opens directly into your local
            workspace and caches uploaded PDFs on this device.
          </p>
          <Link
            href="/dashboard"
            className="btn-clause-primary mt-7 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Open workspace</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </main>
      <SiteFooter compact />
    </div>
  );
}
