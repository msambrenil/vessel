"use client";

import React from "react";

export interface ScrollEdgeGlassMaskProps {
  /** Top or bottom scroll boundary (equivalent to UIKit scrollView.topEdgeEffect / bottomEdgeEffect) */
  edge: "top" | "bottom";
  intensity?: "soft" | "hard";
  heightClassName?: string;
  className?: string;
}

export const ScrollEdgeGlassMask: React.FC<ScrollEdgeGlassMaskProps> = React.memo(
  function ScrollEdgeGlassMask({
    edge,
    intensity = "soft",
    heightClassName,
    className = "",
  }) {
    const defaultHeight =
      edge === "top"
        ? intensity === "hard"
          ? "h-24"
          : "h-20"
        : intensity === "hard"
          ? "h-28"
          : "h-24";

    const hasExplicitPosition = /\b(fixed|absolute|sticky|relative)\b/.test(
      className
    );

    return (
      <div
        aria-hidden="true"
        data-scroll-edge-mask={edge}
        className={`${
          hasExplicitPosition ? "" : "absolute -z-10 "
        }pointer-events-none inset-x-0 ${
          edge === "top"
            ? "top-0 scroll-edge-mask-top"
            : "bottom-0 scroll-edge-mask-bottom"
        } ${heightClassName || defaultHeight} ${
          intensity === "hard" ? "opacity-100" : "opacity-90"
        } transform-gpu ${className}`.trim()}
      />
    );
  }
);
