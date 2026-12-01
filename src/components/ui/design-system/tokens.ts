import type React from "react";
export { m3eSprings } from "@/lib/ui/m3eMotion";

/**
 * VESSEL Design System — Canonical Apple Liquid Glass & Liquid Morph Tokens (v5.0 Dual Appearance)
 * Inspired by Apple iOS 26 Liquid Glass (SwiftUI / UIKit / WidgetKit), VisionOS, Linear, and Bang & Olufsen.
 * Supports Liquid Glass Dark (default), Liquid Glass Light (Option A), and Cinema Surface isolation.
 */

export function updateInteractiveSpecularPointer(e: React.PointerEvent<HTMLElement>): void {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--glass-px", `${Math.round(e.clientX - rect.left)}px`);
  el.style.setProperty("--glass-py", `${Math.round(e.clientY - rect.top)}px`);
}

export const VESSEL_TOKENS = {
  colors: {
    obsidianDeep: "#110E0D",
    obsidian: "#161311",
    obsidianSurface: "#201C19",
    obsidianCard: "#241F1C",
    obsidianHover: "#2E2824",
    obsidianMuted: "#968B80",
    concrete: "#38302B",
    pearlCanvas: "#FAF7F2",
    pearlDeep: "#F1ECE4",
    pearlSurface: "rgba(255, 255, 255, 0.90)",
    pearlCard: "rgba(255, 253, 250, 0.92)",
    graphiteInk: "#181512",
    graphiteSecondary: "#574F47",
    graphiteMuted: "#786E65",
    primary: "#E05A47",
    electricViolet: "#E05A47",
    electricVioletGlow: "#B83B2A",
    electricVioletDim: "#C44331",
    electricVioletSubtle: "rgba(224, 90, 71, 0.12)",
    bloodNeon: "#D63D42",
    bloodNeonGlow: "#B22A30",
    bloodNeonDim: "#9E2328",
    bloodNeonSubtle: "rgba(214, 61, 66, 0.12)",
    mintNeon: "#2E7D5B",
    mintNeonGlow: "#1F5C41",
    mintNeonDim: "#184833",
    mintNeonSubtle: "rgba(46, 125, 91, 0.12)",
    champagneGold: "#C47424",
    champagneGoldGlow: "#8F4F0E",
    champagneGoldDim: "#78350F",
    champagneGoldSubtle: "rgba(196, 116, 36, 0.12)",
    purple400: "#EC6B56",
    whiteAlpha10: "rgba(255, 255, 255, 0.10)",
    whiteAlpha15: "rgba(255, 255, 255, 0.15)",
    whiteAlpha20: "rgba(255, 255, 255, 0.20)",
    blackAlpha60: "rgba(0, 0, 0, 0.60)",
    blackAlpha85: "rgba(0, 0, 0, 0.85)",
    glassDockBg: "var(--vessel-glass-dock-bg)",
    glassChromeBg: "var(--vessel-glass-chrome-bg)",
    glassSheetBg: "var(--vessel-glass-sheet-bg)",
    glassHudBg: "var(--vessel-glass-hud-bg)",
    glassPillBg: "var(--vessel-glass-pill-bg)",
    satinCardBg: "var(--vessel-satin-card-bg)",
    satinWellBg: "var(--vessel-satin-well-bg)",
    specularTopCaustic: "var(--vessel-specular-top)",
    specularPerimeterHairline: "var(--vessel-specular-rim)",
  },
  materials: {
    chrome: "liquid-glass-chrome",
    sheet: "liquid-glass-sheet",
    stickyBar: "liquid-glass-sticky-bar",
    hud: "liquid-glass-hud",
    pill: "liquid-glass-pill",
    prominent: "liquid-glass-prominent",
    lens: "liquid-glass-lens",
    lensViolet: "liquid-glass-lens-violet",
    satinCard: "satin-surface-card",
    satinWell: "satin-well-input",
    interactive: "liquid-glass-interactive",
  },
  surfaces: {
    cinemaAttr: { "data-cinema-surface": "true" } as const,
    textPrimary: "text-glass-primary",
    textSecondary: "text-glass-secondary",
    textMuted: "text-glass-muted",
    canvas: "bg-glass-canvas",
  },
  typography: {
    fontSans: "font-sans",
    fontMono: "font-mono",
    scale: {
      telemetry: "text-[11px] font-sans font-semibold tabular-nums tracking-[-0.01em]",
      micro: "text-[11px] font-sans font-medium tracking-[-0.01em]",
      meta: "text-xs font-sans font-medium tracking-[-0.01em]",
      body: "text-sm font-sans font-medium tracking-[-0.01em]",
      subhead: "text-sm sm:text-base font-sans font-semibold tracking-[-0.01em]",
      headline: "text-base sm:text-lg font-sans font-bold tracking-[-0.015em]",
      display: "text-xl sm:text-2xl font-sans font-extrabold tracking-[-0.02em]",
    },
  },
  touch: {
    minSize: "min-h-[44px] min-w-[44px]",
    hitSlop: "relative after:absolute after:-inset-2 after:content-['']",
    hitSlopY: "relative after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']",
    compactMinSize: "min-h-[36px]",
    toolbarCompactHeight: "min-h-[38px]",
    thumbZonePadding: "pb-24 sm:pb-28",
  },
  radii: {
    xs: "rounded-md",
    sm: "rounded-[10px]",
    hudInner: "rounded-[12px]",
    control: "rounded-[14px]",
    md: "rounded-[14px]",
    card: "rounded-[20px]",
    lg: "rounded-[20px]",
    dockInner: "rounded-[22px]",
    sheetDesktop: "sm:rounded-[24px]",
    xl: "rounded-[28px]",
    full: "rounded-full",
    sheetTop: "rounded-t-[28px]",
  },
  concentric: {
    dock: {
      outer: "rounded-[28px]",
      padding: "p-1.5",
      inner: "rounded-[22px]",
    },
    cardHud: {
      outer: "rounded-[20px]",
      inset: "inset-2",
      inner: "rounded-[12px]",
    },
    segmented: {
      outer: "rounded-[14px]",
      padding: "p-1",
      inner: "rounded-[10px]",
    },
    menuRow: {
      outer: "rounded-[16px]",
      padding: "p-2",
      inner: "rounded-[10px]",
    },
    sectionHeroIcon: {
      outer: "rounded-[20px]",
      padding: "p-1.5",
      inner: "rounded-[14px]",
    },
    sheet: {
      outerMobile: "rounded-t-[28px]",
      outerDesktop: "sm:rounded-[24px]",
      control: "rounded-[14px]",
    },
  },
  elevation: {
    subtle: "shadow-xs",
    medium: "shadow-md",
    large: "shadow-xl",
    card: "shadow-card-elevation",
    floatingChrome: "shadow-[var(--vessel-glass-chrome-shadow)]",
    sheet: "shadow-[var(--vessel-glass-sheet-shadow)]",
    drawer: "shadow-[var(--vessel-glass-sheet-shadow)]",
    specularTop: "shadow-[inset_0_1px_0_0_var(--vessel-specular-top)]",
    specularAccentCaustic:
      "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_8px_22px_-4px_rgba(224,90,71,0.32)]",
    glowViolet: "shadow-[0_8px_22px_-4px_rgba(224,90,71,0.28)]",
    glowBlood: "shadow-[0_8px_22px_-4px_rgba(214,61,66,0.28)]",
    glowMint: "shadow-[0_8px_22px_-4px_rgba(46,125,91,0.26)]",
    glowAmber: "shadow-[0_8px_22px_-4px_rgba(196,116,36,0.26)]",
  },
  zIndex: {
    radarGrid: 10,
    stickyInPage: 20,
    floatingAlerts: 30,
    bottomSheetPeek: 35,
    bottomNavigation: 40,
    stickyHeader: 45,
    bottomSheetExpanded: 60,
    modalBackdrop: 65,
    modalHost: 70,
    fullscreenModal: 80,
    toastNotification: 90,
  },
  motion: {
    springFast: "transition-all duration-200 ease-out",
    springNormal: "transition-all duration-300 cubic-bezier(0.16, 1, 0.3, 1)",
    springElastic: "transition-all duration-300 cubic-bezier(0.22, 1, 0.36, 1)",
    lensSpringConfig: {
      type: "spring",
      stiffness: 420,
      damping: 32,
      mass: 0.6,
    },
    lensLiquidSpring: {
      type: "spring",
      stiffness: 440,
      damping: 30,
      mass: 0.55,
    },
    morphDropletSpring: {
      type: "spring",
      stiffness: 380,
      damping: 28,
      mass: 0.65,
    },
    sheetLiquidSpring: {
      type: "spring",
      stiffness: 360,
      damping: 32,
      mass: 0.7,
    },
    pulseTactile: "active:scale-[0.965]",
    cardTactile: "active:scale-[0.985]",
  },
} as const;

export type VesselColorToken = keyof typeof VESSEL_TOKENS.colors;
export type VesselMaterialToken = keyof typeof VESSEL_TOKENS.materials;
export type VesselTypographyToken = keyof typeof VESSEL_TOKENS.typography.scale;
export type VesselZIndexToken = keyof typeof VESSEL_TOKENS.zIndex;
