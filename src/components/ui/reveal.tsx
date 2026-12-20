"use client";

import { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal({ children, className = "", delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      el.getBoundingClientRect().top <= window.innerHeight + 80
    ) {
      return;
    }

    const hideId = requestAnimationFrame(() => setState("hidden"));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            setState("visible");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0, rootMargin: "80px 0px 80px 0px" }
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(hideId);
      observer.disconnect();
    };
  }, []);

  const motionClass =
    state === "hidden"
      ? "opacity-0 translate-y-3"
      : "opacity-100 translate-y-0";

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: state === "visible" ? `${delayMs}ms` : "0ms",
      }}
      className={`transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${motionClass} ${className}`}
    >
      {children}
    </div>
  );
}
