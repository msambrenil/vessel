"use client";

import React, { useEffect, useRef } from "react";

export interface HorizontalScrollRailProps {
  children: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  fadeSize?: string;
  testId?: string;
}

/**
 * Horizontal scroller with progressive edge-fade affordance hints.
 * Uses CSS scroll-driven animation (`animation-timeline: scroll(self inline)`) when supported,
 * and falls back to IntersectionObserver edge sentinels otherwise.
 */
export const HorizontalScrollRail: React.FC<HorizontalScrollRailProps> = ({
  children,
  ariaLabel,
  className = "",
  fadeSize = "2rem",
  testId,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof window === "undefined") return;

    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "scroll()");

    if (supportsScrollTimeline || typeof IntersectionObserver === "undefined") {
      return;
    }

    const first = el.firstElementChild;
    const last = el.lastElementChild;
    if (!first || !last) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === first) {
            el.classList.toggle("more-start", entry.intersectionRatio < 1);
          }
          if (entry.target === last) {
            el.classList.toggle("more-end", entry.intersectionRatio < 1);
          }
        }
      },
      { root: el, threshold: 1, rootMargin: "1px" }
    );

    observer.observe(first);
    if (last !== first) {
      observer.observe(last);
    }

    return () => observer.disconnect();
  }, [children]);

  return (
    <div
      ref={scrollerRef}
      role={ariaLabel ? "region" : undefined}
      aria-label={ariaLabel}
      data-testid={testId}
      style={{ "--fade-size": fadeSize } as React.CSSProperties}
      className={`vessel-scroll-fade-x no-scrollbar flex items-center overflow-x-auto scroll-smooth ${className}`.trim()}
    >
      {children}
    </div>
  );
};
