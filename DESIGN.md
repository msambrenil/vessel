---
name: VESSEL
version: "5.0"
description: Apple Liquid Glass & Liquid Morph Dual-Appearance Design System (iOS 26 Web Craft)
colors:
  obsidian-deep: "#040406"
  obsidian: "#060608"
  obsidian-surface: "#0D0D12"
  obsidian-card: "#14141C"
  obsidian-hover: "#1C1C26"
  concrete: "#242430"
  pearl-canvas: "#F2F4F8"
  pearl-deep: "#E8ECF3"
  pearl-surface: "rgba(255, 255, 255, 0.74)"
  pearl-card: "rgba(255, 255, 255, 0.68)"
  graphite-ink: "#0F111A"
  graphite-secondary: "#3B3F51"
  graphite-muted: "#5E6478"
  primary: "#8B5CF6"
  primary-glow: "#A78BFA"
  primary-dim: "#6D28D9"
  primary-subtle: "rgba(139, 92, 246, 0.14)"
  crimson: "#F43F5E"
  crimson-glow: "#FB7185"
  crimson-dim: "#BE123C"
  crimson-subtle: "rgba(244, 63, 94, 0.15)"
  emerald: "#10B981"
  emerald-glow: "#34D399"
  emerald-dim: "#059669"
  emerald-subtle: "rgba(16, 185, 129, 0.15)"
  amber: "#F59E0B"
  amber-glow: "#FBBF24"
  amber-dim: "#B45309"
  amber-subtle: "rgba(245, 158, 11, 0.14)"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "-0.01em"
  mono:
    fontFamily: "'JetBrains Mono', 'SF Mono', ui-monospace, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  xs: "6px"
  sm: "10px"
  control: "14px"
  card: "20px"
  sheet: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "28px"
---

# DESIGN.md — Sistema de Diseño Apple Liquid Glass & Liquid Morph v5.0 (Dual Appearance)

Documento normativo de tokens, física óptica y especificación visual canónica para **VESSEL**. Establece el sistema de diseño **Apple Liquid Glass & Liquid Morph (iOS 26 Web Craft)** con **Apariencia Dual**: **Liquid Glass Oscuro (`dark`) por defecto** y **Liquid Glass Claro (`light`) + `Automático` (`system`)** seleccionables desde Ajustes, junto con aislamiento **Cinema (`data-cinema-surface="true"`)** para visores multimedia inmersivos y HUDs superpuestos sobre fotografía.

---

## 1. Filosofía Óptica & Física Liquid Morph (Apple iOS 26 → Web 2026)

* **Materialidad Nuclear:** *Apple Liquid Glass* — un material dinámico translúcido que difumina y satura el contenido subyacente, refracta la luz ambiental en sus cantos mediante brillo especular de Fresnel, responde al tacto/puntero (`.interactive()`) y se transforma orgánicamente entre estados mediante física de resorte **Liquid Morph** (`GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`).
* **Ley de Jerarquía de 3 Capas Materiales (Prevención de Glass-on-Glass):**
  1. **Capa 0 — Lienzo Espacial Ambiental & Fotografía (`bg-glass-canvas` + `SpatialAmbientCanvas`):** El cristal no puede refractar un fondo plano opaco. `AppShell` proyecta un lienzo GPU de auroras sutiles detrás de las vistas (`#060608` obsidiana espacial con nebulosas ultravioleta/índigo/esmeralda en `dark`; `#F2F4F8` alabastro perlado con halos lavanda/glaciar/cuarzo en `light`), permitiendo que cada lámina de cristal curve la luz real durante el scroll con cero costo de CPU.
  2. **Capa 1 — Superficies Satinadas de Contenido (`satin-surface-card`, `satin-well-input`):** Tarjetas de contenido, celdas Bento, filas de conversación y pozos de formulario utilizan satén translúcido calibrado sin anidar `backdrop-filter` pesados dentro de listas largas.
  3. **Capa 2 — Cromo Flotante, Controles, Menús & Overlays (`liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-lens`):** Reservada para cabeceras flotantes (`BrutalistHeader`, `SubrouteGlassHeader`), Dock de 5 nodos (`BrutalistNav`), lentes activas deslizantes, píldoras flotantes, menús desplegables (`LiquidGlassDropdown`, `LiquidGlassPopoverMenu`), drawers (`StealthDrawer`) y hojas/modales (`BrutalistModal`, `TacticalBottomSheet`). Utiliza translucidez real (`62%–80%`) + `backdrop-filter: blur(24px–36px) saturate(190%–200%)` + máscaras difractivas de borde (`ScrollEdgeGlassMask`). Prohibido combinar `bg-obsidian-surface/90` con `liquid-glass-sheet`.
* **Física Animada Liquid Morph (Equivalencia Web con SwiftUI / UIKit iOS 26):**
  - `GlassEffectContainer`: Agrupa controles de cristal hermanos bajo un `<LayoutGroup>` aislado y aplica fusión tipo gota (*metaball* `#vessel-liquid-goo`) opcional cuando elementos cercanos se unen o expanden.
  - `GlassEffectUnion`: Une controles adyacentes (`[Audio · Escudo · QR]`, `[Filtro | ×]`, barra de chat) en una sola cápsula continua con divisores ópticos internos de `0.5px`.
  - `LiquidMorphTransition`: Transiciones *shared-element* con resortes físicos (`morphDropletSpring`: `stiffness: 380, damping: 28, mass: 0.65`; `lensLiquidSpring`: `stiffness: 440, damping: 30, mass: 0.55`) al expandir/colapsar píldoras (`Enviar ECO` ↔ `ECO (Xm)`), pestañas, menús y hojas inferiores.
  - `.interactive()` (`liquid-glass-interactive`): Campo especular radial vivo que sigue las coordenadas de puntero/tacto (`--glass-px`, `--glass-py`) sin disparar re-renders de React, acompañado de compresión táctil elástica (`active:scale-[0.965]`).
  - `ScrollEdgeGlassMask`: Sustituye los antiguos degradados negros fijos (`from-[#040406]`) bajo barras flotantes por difracción progresiva adaptativa al tema activo (`dark` / `light`).
* **Reflejos Especulares Direccionales & Geometría Concéntrica (`r_inner = r_outer - padding`):**
  - Luz especular cenital (`--vessel-specular-top`) + micro-anillo de refracción (`--vessel-specular-rim`), sin bordes de alambre blancos uniformes.
  - Concentricidad estricta: Dock `28px` (`p-1.5`) → lente interior `22px`; Tarjeta `20px` (`p-1.5`) → HUD `14px` → acción `10px`; Grupo segmentado `14px` (`p-1`) → lente activa `10px`; clusters y píldoras → `rounded-full`.

---

## 2. Arquitectura de Apariencia Dual (`Oscuro` por Defecto + `Claro` Opción A + `Cinema`)

El atributo raíz `html[data-glass-theme="dark" | "light"]` (con `"dark"` como valor predeterminado e inicializado sin parpadeo mediante script inline Zero-FOUC en `layout.tsx`) gobierna los tokens semánticos de toda la aplicación:

| Variable CSS Semántica | Liquid Glass Oscuro (`dark` — Por Defecto) | Liquid Glass Claro (`light` — Opción A) | Excepción Cinema (`[data-cinema-surface="true"]`) |
| :--- | :--- | :--- | :--- |
| `--vessel-bg-canvas` | `#060608` (Obsidiana espacial) | `#F2F4F8` (Alabastro perlado iOS 26) | `#040406` (Azabache puro) |
| `--vessel-bg-deep` | `#040406` | `#E8ECF3` | `#040406` |
| `--vessel-bg-surface` | `rgba(14, 14, 22, 0.78)` | `rgba(255, 255, 255, 0.78)` | `rgba(10, 10, 16, 0.78)` |
| `--vessel-bg-card` | `rgba(22, 22, 32, 0.72)` | `rgba(255, 255, 255, 0.70)` | `rgba(14, 14, 22, 0.74)` |
| `--vessel-bg-well` | `rgba(8, 8, 13, 0.76)` | `rgba(15, 23, 42, 0.055)` | `rgba(8, 8, 13, 0.80)` |
| `--vessel-glass-chrome` | `rgba(12, 12, 20, 0.64)` + `blur(28px) saturate(190%)` | `rgba(255, 255, 255, 0.66)` + `blur(28px) saturate(195%)` | `rgba(10, 10, 16, 0.68)` + `blur(28px) saturate(190%)` |
| `--vessel-glass-sheet` | `rgba(15, 15, 24, 0.76)` + `blur(36px) saturate(195%)` | `rgba(255, 255, 255, 0.82)` + `blur(36px) saturate(200%)` | `rgba(10, 10, 16, 0.84)` + `blur(36px)` |
| `--vessel-glass-pill` | `rgba(255, 255, 255, 0.065)` + `blur(20px)` | `rgba(255, 255, 255, 0.72)` + `blur(20px)` | `rgba(10, 10, 16, 0.65)` + `blur(20px)` |
| `--vessel-specular-top` | `rgba(255, 255, 255, 0.18)` | `rgba(255, 255, 255, 0.96)` | `rgba(255, 255, 255, 0.18)` |
| `--vessel-specular-rim` | `rgba(255, 255, 255, 0.075)` | `rgba(15, 23, 42, 0.085)` | `rgba(255, 255, 255, 0.09)` |
| `--vessel-text-primary` | `#FFFFFF` (>18:1) | `#0F111A` (Tinta grafito profunda, >14.5:1) | `#FFFFFF` |
| `--vessel-text-secondary` | `#D4D4DF` (>11:1) | `#3B3F51` (>8.2:1) | `#E2E2EC` |
| `--vessel-text-muted` | `#9696A8` (>5.3:1) | `#5E6478` (>4.9:1 WCAG AA) | `#A3A3B5` |

### Alcance de Opción A (Modo Claro Nativo + Aislamiento Cinema)
1. **Superficies Adaptativas (`Operate`, `Read`, `Persuade`)**: `Radar`, `Hilos / Chat` (incluyendo sala `/chat/[id]` estilo iMessage iOS 26), `Noche`, `Agenda`, `Perfil`, `Ajustes`, `Seguridad`, `Onboarding`, `Upgrade` y `Admin`, así como barras flotantes, menús desplegables y hojas transaccionales, se adaptan íntegramente entre Liquid Glass Oscuro y Liquid Glass Claro.
2. **Aislamiento Cinema (`data-cinema-surface="true"`)**: Visores multimedia/cámara a pantalla completa (`ChatMediaViewerModal`, `AlbumDetailModal` lightbox, `LivenessVerificationModal`, `VesselWrappedModal`) y HUDs superpuestos directamente sobre fotografía (`ProfileCard` HUD, `ProfileGlanceHero`, portada de `EventDetailModal`, retrato `4:5` de `ChatProfileDrawer`) fuerzan `color-scheme: only dark` y cristal ahumado oscuro para preservar contraste fotográfico óptimo en ambos temas.
3. **Acentos Sólidos**: Los botones con fondo de acento sólido (`bg-electricViolet`, `bg-bloodNeon`, `bg-emerald-600`, `bg-amber-600`) mantienen texto `#FFFFFF` en ambos temas.

---

## 3. Disciplina Tipográfica, Iconografía & Ergonomía

* **Sans UI (`font-sans`, Sentence case):** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif`. Prohibido usar `font-mono uppercase tracking-wider` en botones, pestañas, chips, etiquetas o títulos.
* **Mono Quirúrgico (`font-mono`):** `'JetBrains Mono', 'SF Mono', monospace`, reservado exclusivamente para telemetría (distancias S2 `~150m`, PIN de 4 dígitos, timers, coordenadas, contadores y versiones).
* **Seguridad Mobile 16px:** Todo `input`, `select` y `textarea` aplica `text-base sm:text-sm` (≥16px en móvil) para impedir el auto-zoom de iOS Safari.
* **Iconografía 100% Vectorial:** Exclusivamente `lucide-react` (`stroke-[1.75]` a `stroke-[2.25]`); cero emojis estructurales.
* **Ergonomía Thumb-First & Contención de Viewport:**
  - Targets táctiles reales ≥ `44×44px` y navegación inferior suspendida de 5 nodos (`[Radar, Hilos, Noche, Agenda, Perfil]`).
  - Todo modal o sheet aplica `maxHeight: "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))"` con cabecera/pie sticky difractivos y scroll confinado.
* **Presupuesto GPU 120 FPS & `BatteryStateEngine`:**
  - Degradación automática ante `@media (prefers-reduced-transparency: reduce)`, `@media (prefers-reduced-motion: reduce)` y `[data-battery-critical="true"]` (batería ≤15%), conmutando el cristal a superficies satinadas opacas de alto contraste tanto en modo Oscuro como en modo Claro.

---

## 4. Catálogo Canónico de 28 Primitivas (`@/components/ui`)

1. **Motor Óptico & Física Liquid Morph (7 primitivas):**
   - `LiquidGlassFilters` — Filtros ópticos SVG (`#vessel-liquid-refraction` y `#vessel-liquid-goo` metaball).
   - `GlassEffectContainer` — Agrupador `<LayoutGroup>` con control `spacing` y fusión `morphMode="layout" | "metaball"`.
   - `GlassEffectUnion` — Cápsula continua unificada con divisores especulares de `0.5px`.
   - `LiquidMorphTransition` — Morphing compartido `glassEffectID` con presets de resorte (`droplet`, `snappy`, `fluid`).
   - `LiquidGlassDropdown` — Menú desplegable / listbox accesible con Liquid Morph, lente deslizante por teclado/puntero y portal anti-desborde.
   - `LiquidGlassPopoverMenu` — Menú contextual flotante (`role="menu"`) con morphing anclado al disparador y navegación espacial por flechas.
   - `ScrollEdgeGlassMask` — Máscara difractiva progresiva (`top` / `bottom`) bajo barras flotantes.
2. **Acción, Navegación & Cabeceras (5 primitivas):**
   - `BrutalistButton` (`StealthButton` / `Button`) — Incluye `glass` y `glass-prominent` + tracking especular `.interactive()`.
   - `SubrouteGlassHeader` (`StealthSubrouteHeader`) — Barra sticky difractiva para subrutas Zero-Modal con `GlassEffectContainer`.
   - `SegmentedTabGroup` — Pestañas con lente líquida elástica Dual-Theme.
   - `SortSegmentedControl` — Selector `radiogroup` con lente líquida elástica Dual-Theme.
   - `TacticalMenuItem` (`StealthMenuItem` / `MenuItem`) — Fila de menú de `44px+` con lente de hover compartida.
3. **Formularios 16px Mobile Safe (5 primitivas):**
   - `BrutalistInput`, `BrutalistTextarea`, `TacticalSearchInput` (con micro-gota morphing de limpieza), `BrutalistSelect` (integrado con `LiquidGlassDropdown`) y `BrutalistSwitch` (pulgar Liquid Glass con estiramiento elástico tipo gota).
4. **Superficies, Selección, Overlays & Telemetría (11 primitivas):**
   - `StealthCard` (con `tone="glass"`, `.interactive()` y modo `accented`), `SectionHeroHeader`, `StealthChoiceChip`, `FilterPill` (con `GlassEffectUnion`), `BrutalistModal` (con resorte Framer Motion y `cinemaSurface`), `TacticalBottomSheet` (con Liquid Morph *peek* ↔ *expanded*), `StealthDrawer` (`left` hamburguesa / `right` dossier / `bottom`), `TacticalAvatar`, `TacticalBadge`, `TelemetryPill` (`cinema` / `adaptive`) y `TacticalMorphingLock`.
