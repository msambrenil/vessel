"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { useGlassNamespace } from "./GlassEffectContainer";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type LiquidSpringPreset = "droplet" | "snappy" | "fluid";

const SPRING_PRESETS = {
  droplet: VESSEL_TOKENS.motion.morphDropletSpring,
  snappy: VESSEL_TOKENS.motion.lensLiquidSpring,
  fluid: VESSEL_TOKENS.motion.sheetLiquidSpring,
} as const;

export interface LiquidMorphTransitionProps
  extends Omit<HTMLMotionProps<"div">, "layoutId"> {
  /** Shared morph identifier (equivalent to SwiftUI .glassEffectID(id, in: namespace)) */
  morphId: string;
  namespace?: string;
  springPreset?: LiquidSpringPreset;
  asSpan?: boolean;
}

export const LiquidMorphTransition: React.FC<LiquidMorphTransitionProps> = ({
  morphId,
  namespace,
  springPreset = "droplet",
  layout = true,
  asSpan = false,
  className = "",
  children,
  ...rest
}) => {
  const ctx = useGlassNamespace();
  const resolvedNamespace = namespace || ctx?.namespace || "vessel-glass";
  const resolvedLayoutId = `${resolvedNamespace}-${morphId}`;
  const transition = SPRING_PRESETS[springPreset];

  if (asSpan) {
    return (
      <motion.span
        layout={layout}
        layoutId={resolvedLayoutId}
        transition={transition}
        data-glass-morph-id={resolvedLayoutId}
        className={`inline-flex transform-gpu ${className}`}
      >
        {children}
      </motion.span>
    );
  }

  return (
    <motion.div
      layout={layout}
      layoutId={resolvedLayoutId}
      transition={transition}
      data-glass-morph-id={resolvedLayoutId}
      className={`transform-gpu ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
