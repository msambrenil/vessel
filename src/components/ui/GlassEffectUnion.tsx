"use client";

import React from "react";
import { motion } from "framer-motion";
import { useGlassNamespace } from "./GlassEffectContainer";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface GlassEffectUnionProps {
  /** Shared union identifier (equivalent to SwiftUI .glassEffectUnion(id:namespace:)) */
  unionId?: string;
  orientation?: "horizontal" | "vertical";
  /** Renders subtle 0.5px specular optical dividers between united controls */
  divided?: boolean;
  shape?: "capsule" | "control";
  /** Material layer: 'glass' (default standalone) or 'satin'/'none' when nested inside a blurred sheet/bar to avoid stacked GPU blur passes */
  material?: "glass" | "satin" | "none";
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
  role?: React.AriaRole;
}

export const GlassEffectUnion: React.FC<GlassEffectUnionProps> = ({
  unionId,
  orientation = "horizontal",
  divided = true,
  shape = "capsule",
  material = "glass",
  interactive = true,
  className = "",
  children,
  "aria-label": ariaLabel,
  role = "group",
}) => {
  const ns = useGlassNamespace();
  const scopedLayoutId = unionId
    ? `${ns?.namespace || "global"}-union-${unionId}`
    : undefined;

  const validChildren = React.Children.toArray(children).filter(Boolean);

  const materialClass =
    material === "satin"
      ? VESSEL_TOKENS.materials.satinWell
      : material === "none"
        ? "bg-transparent"
        : VESSEL_TOKENS.materials.pill;

  return (
    <motion.div
      layout={Boolean(scopedLayoutId)}
      layoutId={scopedLayoutId}
      transition={VESSEL_TOKENS.motion.morphDropletSpring}
      role={role}
      aria-label={ariaLabel}
      data-glass-union={unionId || "true"}
      onPointerMove={interactive ? updateInteractiveSpecularPointer : undefined}
      className={`relative inline-flex ${
        orientation === "vertical" ? "flex-col" : "flex-row items-center"
      } ${materialClass} ${
        shape === "capsule" ? "rounded-full" : "rounded-[14px]"
      } ${interactive ? "liquid-glass-interactive" : ""} transform-gpu ${className}`}
    >
      {validChildren.map((child, idx) => (
        <React.Fragment key={idx}>
          {divided && idx > 0 && (
            <span
              aria-hidden="true"
              className={
                orientation === "vertical"
                  ? "mx-2 h-px w-auto bg-glass-rim shrink-0"
                  : "my-1.5 h-4 w-px bg-glass-rim shrink-0"
              }
            />
          )}
          {child}
        </React.Fragment>
      ))}
    </motion.div>
  );
};
