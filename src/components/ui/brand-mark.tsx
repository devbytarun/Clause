import Link from "next/link";

export function BrandMark({
  href = "/",
  size = "md",
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize =
    size === "lg" ? "h-8 w-8" : size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const textSize =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";

  return (
    <Link
      href={href}
      aria-label="Clause home"
      className="group inline-flex items-center gap-2.5 rounded-lg no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span
        aria-hidden="true"
        className={`relative flex ${iconSize} shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary shadow-[inset_0_1px_0_var(--color-primary-inset)] transition-colors duration-150 group-hover:bg-primary-deep motion-reduce:transition-none`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-3.5 w-3.5"
          stroke="currentColor"
          strokeWidth="2.3"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 5H6a1 1 0 00-1 1v12a1 1 0 001 1h2M16 5h2a1 1 0 011 1v12a1 1 0 01-1 1h-2"
          />
          <path strokeLinecap="round" d="M9.5 10h5M9.5 14h3.5" />
        </svg>
      </span>
      <span
        className={`font-display ${textSize} font-semibold tracking-tight text-ink`}
      >
        Clause
      </span>
    </Link>
  );
}
