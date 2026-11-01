"use client";

import React, { createContext, useContext, useId } from "react";
import * as FramerMotion from "framer-motion";
import { updateInteractiveSpecularPointer } from "./design-system/tokens";

function resolveLayoutGroup(): React.ComponentType<{
  id?: string;
  children?: React.ReactNode;
}> | null {
  try {
    if ("LayoutGroup" in FramerMotion && FramerMotion.LayoutGroup) {
      return FramerMotion.LayoutGroup;
    }
  } catch {
    return null;
  }
  return null;
}

export type GlassMorphMode = "layout" | "metaball";

interface GlassNamespaceContextValue {
  namespace: string;
  spacing: number;
  morphMode: GlassMorphMode;
}

const GlassNamespaceContext = createContext<GlassNamespaceContextValue | null>(null);

export function useGlassNamespace(): GlassNamespaceContextValue | null {
  return useContext(GlassNamespaceContext);
}

export interface GlassEffectContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Merge / separation spacing in pixels (equivalent to SwiftUI GlassEffectContainer(spacing:)) */
  spacing?: number;
  /** "layout" uses Framer Motion shared layout morphing; "metaball" enables SVG #vessel-liquid-goo fusion */
  morphMode?: GlassMorphMode;
  /** Explicit namespace for glassEffectID / glassEffectUnion children */
  namespace?: string;
  /** Enables shared pointer specular light tracking across the container */
  interactiveLightField?: boolean;
  /** When false, omits applying inline gap so Tailwind layout classes control spacing */
  applyGap?: boolean;
}

export const GlassEffectContainer: React.FC<GlassEffectContainerProps> = ({
  spacing = 10,
  morphMode = "layout",
  namespace,
  interactiveLightField = false,
  applyGap = false,
  className = "",
  style,
  onPointerMove,
  children,
  ...rest
}) => {
  const autoId = useId();
  const resolvedNamespace = namespace || `glass-ns-${autoId}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactiveLightField) {
      updateInteractiveSpecularPointer(e);
    }
    onPointerMove?.(e);
  };

  const OptionalLayoutGroup = resolveLayoutGroup();
  const containerElement = (
    <div
      data-glass-container="true"
      data-glass-morph-mode={morphMode}
      onPointerMove={interactiveLightField || onPointerMove ? handlePointerMove : undefined}
      style={{
        ...(applyGap ? { gap: `${spacing}px` } : undefined),
        ...(morphMode === "metaball"
          ? { filter: "url(#vessel-liquid-goo)" }
          : undefined),
        ...style,
      }}
      className={`transform-gpu ${
        interactiveLightField ? "liquid-glass-interactive" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );

  return (
    <GlassNamespaceContext.Provider
      value={{ namespace: resolvedNamespace, spacing, morphMode }}
    >
      {OptionalLayoutGroup ? (
        <OptionalLayoutGroup id={resolvedNamespace}>
          {containerElement}
        </OptionalLayoutGroup>
      ) : (
        containerElement
      )}
    </GlassNamespaceContext.Provider>
  );
};
