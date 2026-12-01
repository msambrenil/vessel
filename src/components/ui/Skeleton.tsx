"use client";

import React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "rect" | "text" | "circle";
}

/**
 * Dual-Theme Liquid Glass Skeleton backed by `.liquid-glass-skeleton`.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  variant = "rect",
  className = "",
  ...rest
}) => {
  const shapeCls =
    variant === "circle"
      ? "rounded-full"
      : variant === "text"
      ? "rounded-md h-3.5"
      : "rounded-2xl";

  return (
    <div
      aria-hidden="true"
      className={`liquid-glass-skeleton ${shapeCls} ${className}`.trim()}
      {...rest}
    />
  );
};
