# VESSEL Design System — Master Specification (`Obsidian Stealth Craft`)

> **Canonical Source of Truth** (`design-system/vessel/MASTER.md`)
> **Design DNA:** Spotify + Uber Black + Linear — Validated with `ui-ux-pro-max`

---

## 1. Core Visual & Interaction Philosophy

1. **Seamless Borderless Tonal Hierarchy (Zero Wireframe Borders)**
   - Every container, card, input, pill, badge, sheet, drawer, and modal uses `border-0`.
   - **Forbidden classes:** `border-white/*`, `border-neutral-*`, `border-zinc-*`, `border-gray-*`, `border-concrete*`, and idle `ring-white/*`.
   - Spatial hierarchy relies purely on stepped obsidian luminance (`#040406` -> `#060608` -> `#0D0D12` -> `#14141C` -> `#1C1C26` -> `#242430`) paired with soft dark elevation (`shadow-[0_8px_28px_rgba(0,0,0,0.55)]`).
   - Focus rings (`focus-visible:ring-2 focus-visible:ring-primary`) appear **only** on `:focus-visible`. Validation error states use `ring-2 ring-bloodNeon/60`.

2. **Typography Discipline (Sentence-Case Sans + Surgical Monospace)**
   - **UI Default (`font-sans`):** System SF Pro / Inter in natural **Sentence case** (`font-medium`, `font-semibold`, `font-bold`) with tight tracking (`-0.01em` to `-0.02em`). Never force `font-mono uppercase tracking-wider` onto buttons, labels, badges, tabs, or modal titles.
   - **Telemetry Only (`font-mono`):** `'JetBrains Mono'` is strictly reserved for S2 discretized distances (`~150m`), 4-digit rendezvous PINs, countdowns/timestamps, coordinates, character counters, system build versions, and cryptographic/invite codes.
   - **Mobile Form Safety:** Every `<input>`, `<select>`, and `<textarea>` uses `text-base sm:text-sm` (>=16px on mobile viewports) so iOS Safari never triggers disruptive viewport auto-zoom.

3. **WCAG AA/AAA Contrast & GPU Discipline**
   - Primary brand actions (`#8B5CF6`) and solid semantic buttons (`emerald-600`, `bloodNeon`, `amber-600`) **always** pair with crisp `#FFFFFF` foreground text.
   - Avoid GPU-heavy `backdrop-blur` inside dense scrolling grids/lists (`Radar`, `Pulses`, `Chat` rows) to protect `BatteryStateEngine` frame budgets.
   - Never use platform emojis as structural UI icons; use crisp Lucide vector icons with `aria-hidden="true"` when decorative.

4. **Geometry & Thumb-First Ergonomics**
   - **Radii Scale:**
     - `14px` (`rounded-[14px]`): Buttons, inputs, selects, textareas, segmented controls, menu items.
     - `20px` (`rounded-[20px]`): Cards (`StealthCard`), section headers, desktop modal panels.
     - `28px` (`rounded-t-[28px]`): Bottom sheets, mobile modal sheets, bottom drawers.
     - `9999px` (`rounded-full`): Avatars, badges, filter pills, choice chips, telemetry pills.
   - **44x44px Touch Targets:** Every interactive element provides at least `44x44px` (`min-h-[44px]` or invisible hit-slop `after:absolute after:-inset-2 after:content-['']` on compact controls) and immediate tactile press compression (`active:scale-[0.97]`, `active:scale-[0.985]` on cards).

---

## 2. Canonical Color Palette

| Token | Hex / Value | Role |
| :--- | :--- | :--- |
| `obsidian-deep` | `#040406` | Root backdrop, fullscreen modals, media vault canvas |
| `obsidian` | `#060608` | Primary application canvas (`body`) |
| `obsidian-surface` | `#0D0D12` | Elevated panels, modals, drawers, navigation chrome |
| `obsidian-card` | `#14141C` | Cards, form controls, idle chips, list surfaces |
| `obsidian-hover` | `#1C1C26` | Interactive hover/active surface, active segmented tab |
| `concrete` | `#242430` | Switch tracks, drag handles, tertiary contrast elements |
| `primary` / `electricViolet` | `#8B5CF6` | Primary brand accent (glow `#A78BFA`, dim `#6D28D9`, subtle `rgba(139, 92, 246, 0.14)`) |
| `bloodNeon` / `crimson` | `#F43F5E` | Burn-on-view, destructive actions, critical alerts (glow `#FB7185`, dim `#BE123C`, subtle `rgba(244, 63, 94, 0.15)`) |
| `mintNeon` / `emerald` | `#10B981` | Available/Open state, verified identity, health & Anti-Ghost (glow `#34D399`, dim `#059669`, subtle `rgba(16, 185, 129, 0.15)`) |
| `champagneGold` / `amber` | `#F59E0B` | Reputation karma, Unlimited tier (glow `#FBBF24`, dim `#B45309`, subtle `rgba(245, 158, 11, 0.14)`) |

---

## 3. Safe Viewport Containment Invariant (Modals, Sheets & Drawers)

All modal dialogs, bottom sheets, and drawers must obey strict mobile viewport containment:
- **Dynamic Max-Height:** Inline style `maxHeight: "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))"` on standard modal and bottom-sheet panels (never unescaped Tailwind arbitrary comma classes).
- **Portal + Scroll Lock:** Render into `document.body` via `createPortal` with `overflow-hidden overscroll-none` on the backdrop and reference-counted `lockBodyScroll()` / `unlockBodyScroll()`.
- **Tripartite Sticky Anatomy:**
  1. `sticky top-0 shrink-0 z-20` header with accessible `44x44px` close button.
  2. `flex-1 min-h-0 overflow-y-auto overscroll-contain` body.
  3. `sticky bottom-0 shrink-0 z-20` footer with `env(safe-area-inset-bottom, 0px)` clearance.
- **Navigation Sync & Keyboard Safety:** Trap `Tab` / `Shift+Tab` focus, restore focus to trigger on close, support `Escape`, and integrate `useModalBackHandler` on drawers/overlays.

---

## 4. Canonical UI Primitive Catalog (`@/components/ui`)

All UI surfaces across VESSEL must compose from `@/components/ui` (zero ad-hoc raw controls):

| Canonical / Stealth Export | Legacy Compatible Export | Responsibility |
| :--- | :--- | :--- |
| `StealthButton`, `Button` | `BrutalistButton` | Tactile 44px button (`primary`, `danger`, `secondary`, `subtle`, `ghost`, `outline`, `mint`, `amber`, `tactical`, `favorite`, `surface`) with `SubBassAudioEngine` feedback |
| `StealthInput`, `Input` | `BrutalistInput` | Borderless 16px-mobile-safe input with `variant="default" \| "bare"` and optional `mono` |
| `StealthSelect`, `Select` | `BrutalistSelect` | Borderless 16px-mobile-safe native select with Lucide `ChevronDown` |
| `StealthTextarea`, `Textarea` | `BrutalistTextarea` | Borderless 16px-mobile-safe multiline input with `variant="default" \| "bare"` and `font-mono` character counter |
| `StealthSwitch`, `Switch` | `BrutalistSwitch` | Accessible `role="switch"` toggle with 44px hit-slop and morphing state icons |
| `StealthSearchInput`, `SearchInput` | `TacticalSearchInput` | Search bar with 16px mobile input safety and 44x44px clear button |
| `StealthCard`, `SurfaceCard` | — | Memoized tonal borderless card (`surface`, `card`, `deep`, `hover`, `violet`, `emerald`, `crimson`, `amber`); renders `<button type="button">` when interactive |
| `StealthChoiceChip`, `ChoiceChip` | — | Memoized `aria-pressed` selectable pill (`violet`, `emerald`, `crimson`, `amber`, `neutral`) with 44px touch target/hit-slop |
| `FilterPill` | `FilterPill` | Filter pill with optional count badge and independent clear button |
| `TelemetryPill` | `TelemetryPill` | `font-mono` S2 distance & body-state indicator with Lucide `Satellite` icon |
| `StealthBadge`, `Badge` | `TacticalBadge` | Tonal `rounded-full` semantic pill in Sentence case (optional `mono` prop) |
| `StealthAvatar`, `Avatar` | `TacticalAvatar` | `rounded-full` avatar with fallback initials, body-state dots, and 44px hit-slop when clickable |
| `StealthMenuItem`, `MenuItem` | `TacticalMenuItem` | 44px `role="menuitem"` action row with icon, subtitle, and badge |
| `StealthModal`, `Modal` | `BrutalistModal` | Safe-viewport dialog (`standard` & `fullscreen`) with focus trap and drag-to-dismiss |
| `StealthBottomSheet`, `BottomSheet` | `TacticalBottomSheet` | Docked peek/expandable sheet (`rounded-t-[28px]`) with swipe gestures |
| `StealthDrawer`, `Drawer` | — | Portal-backed `right`, `left`, or `bottom` drawer with focus trap, `useModalBackHandler`, and safe-area sticky chrome |
| `SectionHeroHeader` | `SectionHeroHeader` | Tonal borderless section banner with accent top line and Sentence-case heading |
| `SegmentedTabGroup` | `SegmentedTabGroup` | Borderless `tablist` segmented control |
| `SortSegmentedControl` | `SortSegmentedControl` | Borderless `radiogroup` sort control |
| `TacticalMorphingLock` | `TacticalMorphingLock` | Spring-animated SVG lock/unlock control with 44px hit-slop and vault audio |
| `VESSEL_TOKENS` | `VESSEL_TOKENS` | Typed TypeScript design token dictionary (`colors`, `typography`, `touch`, `radii`, `elevation`, `zIndex`, `motion`) |
