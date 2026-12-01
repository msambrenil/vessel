---
name: mde-ojitos
description: Master specification for Google Material Design 3 Expressive (M3E) and CSS-first web platform engineering adapted to VESSEL (React 19, Vite 8, React Router v7, Tailwind CSS v4, Framer Motion 14, Editorial Warmth v6.0 Dual Appearance). Use when designing UI, choosing CSS-first vs Framer Motion springs, applying M3E shape/motion/typography tokens, building micro-interactions, or auditing Client & Admin component compliance alongside DESIGN.md and modern-web-guidance.
---

# Material Design 3 Expressive — VESSEL (`mde-ojitos`)

Canonical M3 Expressive UX & CSS-First engineering specification aligned with [m3.material.io](https://m3.material.io/) and [design.google](https://design.google/), harmonized with [`DESIGN.md`](../../../DESIGN.md), [`globals.css`](../../../src/app/globals.css), and the component library (`src/components/ui/`).

> **Binding Precedence:** [`DESIGN.md`](../../../DESIGN.md) instantiates VESSEL's **Editorial Warmth v6.0 Dual Appearance** palette (System default resolving Light Linen `#FAF7F2` by day and Dark Espresso Velvet `#161311` by night, Cinema Surface `[data-cinema-surface="true"]` `#120F0E`, Terracotta accent `#E05A47`), 3-layer optical hierarchy, specular Fresnel highlights, and zero-wireframe-border hygiene. Never violate `DESIGN.md` when applying expressive M3E tactics.

> **Mandatory Pre-Flight (`modern-web-guidance`):** Before writing or refactoring any web UI component, CSS layout, animation, overlay, form, table, or scroll interaction, consult `modern-web-guidance` (`search` + `retrieve`) to verify Baseline status, gotchas, and fallback rules.

For copy-paste Framer Motion presets, CSS-first M3E control recipes, and React/Tailwind v4 tokens, load [references/m3e-tokens-web.md](references/m3e-tokens-web.md). For Google's CSS-first web platform primitives (`linear()`, `@starting-style`, `interpolate-size`, scroll-driven animations, `scroll-state()`, Popover + Anchor Positioning, View Transitions, `field-sizing`, `:user-invalid`, `text-box`, `text-wrap`), load [references/css-first-patterns.md](references/css-first-patterns.md).

---

## 1. Research Foundation & Strategy (`design.google`)

Backed by 46 Google research studies (+18,000 participants), M3 Expressive pairs emotion-driven UX with measurable usability gains (faster visual fixation, demographic parity, clear action hierarchy) via five tactics: **Color, Shape, Size, Motion, and Containment**.

**Start from User Needs & Critical User Journeys (CUJs):**
- **Admin Console & Dense Settings (`Standard Scheme`):** High scanability, `font-sans` + `tabular-nums`, calm tonal separation, restrained motion (`standard.*` springs, $\zeta = 0.9$–$1.0$), semantic `<DataTable>`, zero sci-fi clutter.
- **Client Product Flows (`Expressive Scheme`):** Tactical warmth and tactile responsiveness (`expressive.*` spatial springs, $\zeta = 0.6$–$0.8$), strictly capped at **1–2 Hero Moments per viewport**.

---

## 2. Motion Physics System (`m3.material.io/styles/motion`)

Fixed cubic-bezier transitions are superseded by a **spring mass-damper physics model** governed by dimensionless **damping ratio ($\zeta$)** and **stiffness ($k$)**:
- **Spatial Springs** (`position`, `size`, `scale`, `rotation`, `border-radius`, `shape morph`): Can overshoot in the Expressive scheme ($\zeta < 1.0$).
- **Effects Springs** (`opacity`, `color`, `background`, `border-color`, `box-shadow`): Must **never overshoot** ($\zeta = 1.0$, critically damped) in *either* scheme to prevent flashing or color strobing.

| Token | Expressive ($\zeta, k$) | Standard ($\zeta, k$) | Web CSS Token (`globals.css`) |
|---|---|---|---|
| `fast.spatial` | $\zeta=0.6, k=800$ | $\zeta=0.9, k=1400$ | `--ease-m3e-fast-spatial` (`350ms`) |
| `default.spatial` | $\zeta=0.8, k=380$ | $\zeta=0.9, k=700$ | `--ease-m3e-default-spatial` (`500ms`) |
| `slow.spatial` | $\zeta=0.8, k=200$ | $\zeta=0.9, k=300$ | `--ease-m3e-slow-spatial` (`650ms` exp / `750ms` std) |
| `fast.effects` | $\zeta=1.0, k=3800$ | $\zeta=1.0, k=3800$ | `--ease-m3e-fast-effects` (`150ms`) |
| `default.effects` | $\zeta=1.0, k=1600$ | $\zeta=1.0, k=1600$ | `--ease-m3e-default-effects` (`200ms`) |
| `slow.effects` | $\zeta=1.0, k=800$ | $\zeta=1.0, k=800$ | `--ease-m3e-slow-effects` (`300ms`) |

> [!CAUTION]
> **Framer Motion `damping` Pitfall:** Framer Motion's `damping` prop expects $c = 2\zeta\sqrt{m \cdot k}$ (for `mass: 1`), **NOT** $\zeta$. Use `m3eSprings` from `src/lib/ui/m3eMotion.ts` (`damping: 34` for $k=800, \zeta=0.6$; `47.6` for $k=700, \zeta=0.9$; `80` for $k=1600, \zeta=1.0$).

**CSS-First vs Framer Motion Rule:**
- **CSS-First (Default for local control states):** Pure CSS (`:active`, `:has(:checked)`, `data-[state=*]`, SVG `stroke-dashoffset`, `linear()` CSS springs with `cubic-bezier()` fallback and explicit duration, `@starting-style`, `scroll()`/`view()`, `field-sizing`) + `--ease-m3e-*` without mounting JS spring wrappers.
- **Framer Motion (`m3eSprings`):** Reserve strictly for shared-element `layoutId`, interruptible drag/gesture physics (`SwipeToAcceptButton`), and complex unmount orchestration.
- **Reduced Motion:** Opt into spatial/looping motion via `@media (prefers-reduced-motion: no-preference)` or dampen spatial movement under `@media (prefers-reduced-motion: reduce)` while preserving non-motion color/background feedback.

---

## 3. Shape, Concentricity & Containment (`DESIGN.md` + M3E)

1. **Concentric Radii Scale:**
   - Control: `rounded-[14px]` (`VESSEL_TOKENS.radii.control`)
   - Card: `rounded-[20px]` (`VESSEL_TOKENS.radii.card`)
   - Sheet Desktop: `sm:rounded-[24px]` / Dock & Sheet Top: `rounded-[28px]`
   - Capsule / Pill / Toggle: `rounded-full` (never `rounded-[50%]`)
   - **Shape Morphing:** Interactive buttons and `ConnectedButtonGroup` items morph smoothly between capsule (`rounded-full`) and squircle (`rounded-[12px]`/`[14px]`) using `--ease-m3e-fast-spatial`.
2. **Tonal & Optical Containment:** Prefer 3-layer separation (`bg-glass-canvas` -> `satin-surface-card` -> `liquid-glass-chrome`) and specular zenithal highlights over uniform wireframe borders (`border-white/25`).

---

## 4. Color Contrast, Typography & Touch Targets

- **Dual Appearance Compliance:** Never hardcode dark-only hexes (`#14161f`, `#060608`) or `text-white` inside adaptive `Operate`/`Read` surfaces; use semantic `text-glass-*`, `satin-surface-card`, `liquid-glass-*` tokens, reserving `[data-cinema-surface="true"]` for media viewers and photo HUDs.
- **WCAG Contrast Tiers:** Default `>= 4.5:1` for text (`>= 3:1` for icons/UI indicators), `7:1` AAA on high-risk actions (safety/emergency/Doxy-PEP).
- **Typography:** System sans stack with `tabular-nums` for metrics/timers/tables; `11px` floor on UI badges (`10px` max on cinema telemetry chips); **`16px` (`text-base`)** on mobile inputs to prevent iOS Safari auto-zoom; `text-wrap: balance` on titles (`<= 6` lines), `text-wrap: pretty` on body copy, `text-box: trim-both cap alphabetic` inside badge/pill spans.
- **Touch Ergonomics:** Minimum **`44×44px`** (`min-h-[44px]`) touch zone on every interactive control; place input hints *above* inputs so mobile virtual keyboards never hide them.

---

## 5. M3 Expressive Components & Library Mandate (`src/components/ui/`)

All Client and Admin views must exclusively consume standardized primitives from `@/components/ui`:
1. **Connected Button Group (`ConnectedButtonGroup`)** replaces deprecated classic `SegmentedButton`. Active items expand gently (`flex: 1 -> 1.18` with `min-w-0`) without crushing labels at `320px`.
2. **Split Button (`SplitButton`)**: primary button + trailing dropdown trigger (`180deg` CSS chevron rotation).
3. **3-State CSS-First Switch (`Switch` / `BrutalistSwitch`)**: `52×32px` capsule inside `44×44px` hit zone; thumb `16px` Off -> `24px` On -> `28px` `:active`.
4. **Physical-Gap Slider (`LiquidGlassSlider`)**: `6px` gap around handle + `4px` NTC end-stop dot.
5. **Self-Drawing Checkbox (`Checkbox`)**: SVG `stroke-dashoffset` transition (`--ease-m3e-fast-effects`, zero overshoot).
6. **Responsive Data Table (`DataTable`)**: `role="region"`, `tabIndex={0}`, sticky headers, `@container (width < 640px)` stacked mobile cards.
7. **Single Thumb-Zone:** Never render concurrent floating toolbars over the bottom navigation dock on mobile `< 768px`.

---

## 6. Quality Gate Checklist

- [ ] `modern-web-guidance` consulted (`search` + `retrieve`) and Baseline fallbacks verified.
- [ ] CSS-first used for local micro-states (zero unnecessary Framer Motion wrappers or JS scroll/resize listeners).
- [ ] Strict `DESIGN.md` hygiene: Dual-Theme tokens only, zero wireframe white borders, `data-cinema-surface="true"` on media HUDs.
- [ ] Zero raw ad-hoc `<button>`, `<input>`, `<select>`, `<textarea>`, or `<table>` outside `src/components/ui/`.
- [ ] Single Thumb-Zone honored; no `SegmentedButton` anti-patterns.
- [ ] Effects transitions use $\zeta = 1.0$ (zero bounce); Framer Motion uses physical $c = 2\zeta\sqrt{mk}$.
- [ ] `prefers-reduced-motion` respected across all animations and View Transitions.
- [ ] Touch targets `>= 44×44px`, mobile inputs `16px`, hints above fields, contrast `>= 4.5:1`.
