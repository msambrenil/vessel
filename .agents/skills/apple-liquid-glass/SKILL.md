---
name: apple-liquid-glass
description: >
  Apple iOS 26 Liquid Glass & Liquid Morph design system for Web (React 19, Vite 8, React Router v7, Tailwind CSS v4, Framer Motion 14, SVG optical filters) aligned with DESIGN.md v6.0 Editorial Warmth and native reference (SwiftUI, UIKit, WidgetKit). Covers dynamic refractive glass materials, interactive pointer specular fields, Liquid Morph physics (GlassEffectContainer, GlassEffectUnion, LiquidMorphTransition, ScrollEdgeGlassMask), and Dual-Appearance theming (System default resolving Light Linen #FAF7F2 by day and Dark Espresso Velvet #161311 by night with Terracotta #E05A47 accent, plus Cinema #120F0E dark isolation for media viewers and photo HUDs).
  Trigger: Use whenever designing, building, auditing, refactoring, or styling any UI component, menu, dropdown, drawer, modal, sheet, toolbar, or route in VESSEL.
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "6.0"
---

# Apple Liquid Glass & Liquid Morph Design System (iOS 26 → Web v6.0)

Authoritative guide for replicating Apple's **iOS 26 Liquid Glass** optical material and **Liquid Morph** fluid physics at maximum fidelity on the Web (`React 19`, `Vite 8`, `React Router v7`, `Tailwind CSS v4`, `Framer Motion 14`, and `SVG feDisplacementMap / feColorMatrix`), harmonized with `DESIGN.md` v6.0 Editorial Warmth and derived from Apple's SwiftUI, UIKit, and WidgetKit Liquid Glass specifications.

---

## When to Activate

- Designing, auditing, building, or refactoring any view, subroute, navigation bar, floating dock, toolbar, or card in VESSEL.
- Implementing glass buttons (`glass`, `glass-prominent`), dropdowns (`LiquidGlassDropdown`), contextual menus (`LiquidGlassPopoverMenu`), drawers (`StealthDrawer`), modals (`BrutalistModal`), or progressive sheets (`TacticalBottomSheet`).
- Creating fluid **Liquid Morph** transitions (`GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`) where sibling glass droplets merge, split, stretch, or expand into menus and sheets.
- Authoring Dual-Appearance surfaces that work seamlessly in **Light Liquid Glass (`light`, Lino `#FAF7F2`)** and **Dark Liquid Glass (`dark`, Terciopelo Espresso `#161311`)** with `system` default, while isolating fullscreen media viewers and photo-overlaid HUDs via `data-cinema-surface="true"` (`#120F0E`).
- Migrating legacy blur or opaque wireframe borders to the new Liquid Glass specular architecture.

---

## 1. Native iOS 26 Reference Mapping to Web Primitives

| Apple iOS 26 API (SwiftUI / UIKit / WidgetKit) | VESSEL Web Primitive / Utility (`@/components/ui`) | Optical & Physical Web Behavior |
| :--- | :--- | :--- |
| `.glassEffect()` | `@utility liquid-glass-pill` / `.liquid-glass-chrome` | Standard glass material with `backdrop-filter: blur(20px-28px) saturate(190%)`, Fresnel zenithal highlight (`inset 0 1px`), and micro-rim. Default capsule shape. |
| `.glassEffect(.regular.tint(c).interactive(), in: shape)` | `@utility liquid-glass-chrome` / `liquid-glass-sheet` + `.liquid-glass-interactive` | Real `backdrop-filter`, tint color blending, Fresnel specular highlight, perimeter refraction ring, optional SVG edge refraction (`#vessel-liquid-refraction`), and live pointer/touch specular tracking (`--glass-px`, `--glass-py`). |
| `.buttonStyle(.glass)` | `BrutalistButton` (`variant="glass"`) | Translucent interactive capsule with internal specular sheen and elastic tactile compression (`active:scale-[0.965]`). |
| `.buttonStyle(.glassProminent)` | `BrutalistButton` (`variant="glass-prominent"`) | High-luminance tinted glass capsule (`primary` ultraviolet, `emerald`, `crimson`) with internal specular sheen and tactile spring compression. |
| `GlassEffectContainer(spacing:)` / `UIGlassContainerEffect` | `<GlassEffectContainer spacing={12} morphMode="layout" \| "metaball">` | Wraps sibling glass views in an isolated Framer Motion `<LayoutGroup>`. The `spacing` parameter controls merge distance: closer elements blend shapes, further elements separate. Enables SVG `#vessel-liquid-goo` metaball fusion. |
| `glassEffectUnion(id:namespace:)` | `<GlassEffectUnion unionId="...">` | Combines adjacent controls (`[Audio · Shield · QR]`, `[Filtro \| ×]`, `[Input · Mic · Send]`) into a continuous capsule envelope with `0.5px` optical specular dividers. |
| `@Namespace` + `glassEffectID(id, in: namespace)` | `<LiquidMorphTransition morphId="..." springPreset="droplet">` | Shared-element spring morphing (`stiffness: 380, damping: 28, mass: 0.65`) interpolating geometry and `borderRadius` when pills, badges, menus, or sheets mount/unmount or expand. |
| `scrollView.topEdgeEffect` / `bottomEdgeEffect` | `<ScrollEdgeGlassMask edge="top" \| "bottom" intensity="soft" \| "hard">` | Progressive optical diffraction mask (`mask-image: linear-gradient(...)` + theme-aware `backdrop-filter`) beneath floating headers, docks, and chat input bars—replacing opaque black gradient scrims. |
| `widgetRenderingMode` (`.fullColor` / `.accented`) + `.widgetAccentable()` | `StealthCard` (`tone="glass"`, `accented?: boolean`) & Bento Hub tiles | Harmonized tinted glass mode where primary icons and headlines adopt the semantic accent group while secondary metadata stays in adaptive glass ink. |
| `containerBackground(for: .widget)` | `<div className="bg-glass-tint">` | Themed tinted translucent container backdrop for widgets and cards. |
| `favoriteButton.hidesSharedBackground = true` | Independent `.liquid-glass-pill` within composite toolbar | Allows specific controls in a shared glass bar to opt out of the container glass envelope and maintain independent geometry. |

---

## 2. Core Patterns & Native Parity

### 2.1 SwiftUI Native Reference

```swift
// 1. Basic Glass & Customization
Text("VESSEL Radar")
    .font(.title)
    .padding()
    .glassEffect(.regular.tint(.purple).interactive(), in: .rect(cornerRadius: 16.0))

// 2. Buttons
Button("Transmit ECO") { /* action */ }
    .buttonStyle(.glassProminent)

// 3. Container & Morphing
@Namespace private var namespace
@State private var isExpanded = false

GlassEffectContainer(spacing: 20.0) {
    HStack(spacing: 20.0) {
        Image(systemName: "antenna.radiowaves.left.and.right")
            .frame(width: 44, height: 44)
            .glassEffect()
            .glassEffectID("radar", in: namespace)

        if isExpanded {
            Image(systemName: "sparkles")
                .frame(width: 44, height: 44)
                .glassEffect()
                .glassEffectID("sparkles", in: namespace)
        }
    }
}

// 4. Union
GlassEffectContainer(spacing: 12.0) {
    HStack(spacing: 0) {
        Button("Chat") {}.glassEffect().glassEffectUnion(id: "nav", namespace: namespace)
        Button("Radar") {}.glassEffect().glassEffectUnion(id: "nav", namespace: namespace)
    }
}
```

### 2.2 UIKit Reference

```swift
let glassEffect = UIGlassEffect()
glassEffect.tintColor = UIColor.systemPurple.withAlphaComponent(0.25)
glassEffect.isInteractive = true

let visualEffectView = UIVisualEffectView(effect: glassEffect)
visualEffectView.layer.cornerRadius = 20
visualEffectView.clipsToBounds = true

let containerEffect = UIGlassContainerEffect()
containerEffect.spacing = 30.0
let containerView = UIVisualEffectView(effect: containerEffect)

scrollView.topEdgeEffect.style = .automatic
scrollView.bottomEdgeEffect.style = .hard
```

### 2.3 WidgetKit Reference

```swift
struct VesselWidgetView: View {
    @Environment(\.widgetRenderingMode) var renderingMode

    var body: some View {
        HStack {
            Text("Encounters").widgetAccentable()
            Text("3 Near").font(.caption)
        }
        .containerBackground(for: .widget) {
            Color.purple.opacity(0.18)
        }
    }
}
```

---

## 3. Web Implementation Architecture (React 19 + Framer Motion 14)

### 3.1 Three-Layer Material Hierarchy (Preventing Glass-on-Glass Mud)

1. **Layer 0 — Spatial Ambient Canvas (`bg-glass-canvas` + `SpatialAmbientCanvas`)**:
   - Glass cannot refract a flat opaque background. `AppShell` renders a zero-CPU GPU ambient aurora canvas (`#FAF7F2` warm linen with soft terracotta/amber light pools in `light`; `#161311` espresso velvet with subtle warm ember nebulae in `dark`) behind scrolling views so glass surfaces actively bend color and light as content moves.
2. **Layer 1 — Satin Content Surfaces (`satin-surface-card`, `satin-well-input`)**:
   - Content cards, list rows, Bento tiles, and recessed form wells use calibrated translucent satin (`rgba(255, 253, 250, 0.92)` with crisp top bevel and soft warm elevation shadow in `light`; `#241F1C` / `rgba(36, 31, 28, 0.84)` in `dark`) without stacking heavy nested `backdrop-filter` inside scrolling lists.
3. **Layer 2 — Floating Refractive Chrome & Overlays (`liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-lens`)**:
   - Reserved for floating headers (`BrutalistHeader`, `SubrouteGlassHeader`), the 4 default nav nodes (`Radar, Mensajes, Agenda, Perfil`, plus optional `Noche` in `BrutalistNav`), active sliding segmented lenses, floating pills, dropdowns/popovers, drawers, and modals/sheets (`62%–80%` opacity + `blur(24px–36px) saturate(190%–200%)`).
   - **Never** combine `bg-obsidian-surface/90` with `liquid-glass-sheet`—90%+ opacity kills refraction and breaks Light Mode.

### 3.2 Dual-Appearance Tokens & Cinema Surface Isolation

- **Root Theme Attribute**: `html[data-glass-theme="dark"]` or `html[data-glass-theme="light"]`, synchronized with `<meta name="color-scheme">` and CSS `color-scheme` via an inline Zero-FOUC boot script in `index.html` and persisted through `SettingsContext` (`appSettings.glassAppearance: "system" | "light" | "dark"`, defaulting to `"system"`).
- **Adaptive Surfaces (`Operate`, `Read`, `Persuade`)**:
  - Use semantic typography and surface tokens (`text-glass-primary`, `text-glass-secondary`, `text-glass-muted`, `bg-glass-canvas`) instead of hardcoded `text-white`, `text-neutral-200`, or raw dark hexes (`bg-[#121018]`, `from-[#040406]`, `ring-offset-[#060608]`).
  - Keep `text-white` **only** on solid semantic fills (`bg-electricViolet` / terracotta primary `#E05A47`, `bg-bloodNeon`, `bg-emerald-600`, `bg-amber-600`) and inside `data-cinema-surface="true"` subtrees.
- **Cinema Surface Isolation (`data-cinema-surface="true"`)**:
  - Fullscreen media/camera viewers (`ChatMediaViewerModal`, `AlbumDetailModal` lightbox, `LivenessVerificationModal`, `VesselWrappedModal`) and HUDs overlaid directly onto photography (`ProfileCard` photo HUD, `ProfileGlanceHero` photo overlay, `NightlifeEventDetailPage` cover) carry `data-cinema-surface="true"`.
  - In CSS, `[data-cinema-surface="true"]` sets `color-scheme: only dark;`, resets all `--vessel-*` surface/glass/text custom properties to dark cacao/espresso values (`#120F0E`), and explicitly re-declares `color: var(--vessel-text-primary);` so photographs and DRM media always maintain cinematic contrast even when the user enables Light Liquid Glass.

### 3.3 Concentric Geometry (`r_inner = r_outer - padding`)

- Nested rounded elements MUST compute inner radius mathematically to avoid pinched corners:
  - Floating Dock `28px` (`p-1.5` = `6px`) → inner active lens `22px`.
  - Card `20px` (`p-1.5` / `inset-1.5` = `6px`) → inner HUD `14px` → inner action button `10px`.
  - Segmented Track `14px` (`p-1` = `4px`) → sliding liquid lens `10px`.
  - Floating action clusters, pills, chips, and badges → Capsule (`rounded-full`).

---

## 4. Key Design Decisions & Web Translation

| iOS 26 Decision | Web Translation | Rationale |
| :--- | :--- | :--- |
| `GlassEffectContainer` wrapping | `<GlassEffectContainer>` wrapping sibling controls | Performance optimization, avoids redundant backdrop filters, enables Framer Motion `<LayoutGroup>` morphing. |
| `spacing` parameter | `spacing={px}` prop controlling gap and merge threshold | Controls merge distance — fine-tunes how close elements must be to visually and physically coalesce. |
| `@Namespace` + `glassEffectID` | `morphId` + `namespace` in `<LiquidMorphTransition>` | Enables smooth shared-element morphing transitions across view hierarchy and state changes. |
| `interactive()` modifier | `.liquid-glass-interactive` + `updateInteractiveSpecularPointer` | Explicit opt-in for touch/pointer specular light reaction — only interactive elements should compute pointer coordinates. |
| `UIGlassContainerEffect` | Same container pattern as SwiftUI for consistency | Unifies all multi-glass layouts under one declarative boundary. |
| `widgetRenderingMode(.accented)` | `accented?: boolean` on `StealthCard` / Bento tiles | Allows user theme preference to tint key telemetry metrics while preserving graphite/obsidian readability. |
| `topEdgeEffect` / `bottomEdgeEffect` | `<ScrollEdgeGlassMask edge="top" \| "bottom">` | Progressive diffraction mask that dissolves content under floating chrome without harsh cuts or dark solid gradients. |

---

## 5. Best Practices & Mandatory Rules

- **Always use GlassEffectContainer** when applying glass to multiple sibling views — it enables morphing and boosts rendering performance.
- **Apply `.interactive()`** only on elements that respond to user interaction (buttons, toggleable items, chips, segmented items).
- **Choose spacing carefully** in containers to control when glass effects merge.
- **Use `withAnimation` / Motion springs** (`stiffness: 380, damping: 28, mass: 0.65`) when changing state to enable droplet morphing.
- **Test across appearances** — Automático (`system`, default), Liquid Glass Claro (`#FAF7F2`), Liquid Glass Oscuro (`#161311`), and Cinema surfaces (`#120F0E`).
- **Ensure accessibility contrast** — text on glass must remain `>= 4.5:1` in both Dark (`#F5F0EA` on espresso velvet) and Light (`#181512` on warm linen).
- **Ensure minimum 44×44px tap targets** with safe-area spacing and `text-base sm:text-sm` (16px) inputs on mobile to avoid iOS Safari auto-zoom.

---

## 6. Anti-Patterns to Reject

- **Using multiple standalone `.glassEffect()` views without a GlassEffectContainer**: Causes duplicate GPU blur passes and prevents morphing.
- **Nesting too many glass effects**: Degrades GPU performance and visual clarity (creates murky glass-on-glass mud).
- **Applying glass to every view**: Reserve glass for floating controls, toolbars, headers, cards, and modal sheets. Use satin surfaces for list items.
- **Using opaque backgrounds behind glass** (`bg-black`, `bg-[#060608]` inside glass containers): Defeats translucency and breaks Light Mode.
- **Hardcoding wireframe borders** (`border-white/25`, `border-gray-*`): Apple Liquid Glass uses specular Fresnel zenithal highlights (`inset 0 1px 0 0 rgba(255,255,255,...)`) and micro perimeter refraction, never flat white wire borders.
- **Hardcoding `text-white` on adaptive surfaces**: Completely breaks readability when the user selects Liquid Glass Claro.
- **Ignoring Cinema surface isolation**: Media viewers and photo HUDs must explicitly specify `data-cinema-surface="true"`.

---

## Commands

```bash
# Typecheck strictly without touching running Vite dev server
npm run typecheck

# Run linter
npm run lint

# Run full Vitest suite (including AppleLiquidGlassMorph tests)
npm run test
```
