"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Reveals its children once, when they first scroll into view. The element starts hidden
 * only after this component mounts — set by the observer callback rather than by React
 * state — so a visitor with JavaScript disabled, or one who lands mid-page, sees the
 * content rather than an empty column.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // No observer — an older browser, or a test environment. Show the content rather than
    // leaving it hidden behind an animation that will never run.
    if (typeof IntersectionObserver === "undefined") {
      node.dataset.shown = "true";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.dataset.shown = "true";
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      data-shown="false"
    >
      {children}
    </div>
  );
}
