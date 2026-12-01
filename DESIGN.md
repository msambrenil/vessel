---
name: VESSEL
version: "6.0"
description: Editorial Warmth (Linen & Espresso Velvet) + Clean iOS 26 Sans-Serif Dual-Appearance Design System
colors:
  obsidian-deep: "#110E0D"
  obsidian: "#161311"
  obsidian-surface: "#201C19"
  obsidian-card: "#241F1C"
  obsidian-hover: "#2E2824"
  concrete: "#38302B"
  pearl-canvas: "#FAF7F2"
  pearl-deep: "#F1ECE4"
  pearl-surface: "rgba(255, 255, 255, 0.90)"
  pearl-card: "rgba(255, 253, 250, 0.92)"
  graphite-ink: "#181512"
  graphite-secondary: "#574F47"
  graphite-muted: "#786E65"
  primary: "#E05A47"
  primary-glow: "#B83B2A"
  primary-dim: "#C44331"
  primary-subtle: "rgba(224, 90, 71, 0.12)"
  crimson: "#D63D42"
  crimson-glow: "#B22A30"
  crimson-dim: "#9E2328"
  crimson-subtle: "rgba(214, 61, 66, 0.12)"
  emerald: "#2E7D5B"
  emerald-glow: "#1F5C41"
  emerald-dim: "#184833"
  emerald-subtle: "rgba(46, 125, 91, 0.12)"
  amber: "#C47424"
  amber-glow: "#8F4F0E"
  amber-dim: "#78350F"
  amber-subtle: "rgba(196, 116, 36, 0.12)"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', system-ui, sans-serif"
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

# DESIGN.md — Sistema de Diseño VESSEL v6.0: Editorial Warmth (Lino & Terciopelo) + Clean Sans-Serif

Documento normativo de tokens, física óptica y especificación visual canónica para **VESSEL**. Establece el sistema de diseño **Editorial Warmth Dual Appearance + Clean iOS 26 Sans-Serif**: **Automático (`system`)** por defecto (resolviendo **Claro · Lino `#FAF7F2`** de día y **Oscuro · Terciopelo Espresso `#161311`** de noche), con selector rápido de 1 toque en cabecera y completo en Ajustes, más aislamiento **Cinema (`data-cinema-surface="true"`, `#120F0E`)** para visores multimedia inmersivos y HUDs superpuestos sobre fotografía.

---

## 1. Filosofía Óptica & Física Liquid Morph (Apple iOS 26 → Web 2026)

* **Materialidad Nuclear:** *Apple Liquid Glass* — un material dinámico translúcido que difumina y satura el contenido subyacente, refracta la luz ambiental en sus cantos mediante brillo especular de Fresnel, responde al tacto/puntero (`.interactive()`) y se transforma orgánicamente entre estados mediante física de resorte **Liquid Morph** (`GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`).
* **Ley de Jerarquía de 3 Capas Materiales (Prevención de Glass-on-Glass):**
  1. **Capa 0 — Lienzo Espacial Ambiental & Fotografía (`bg-glass-canvas` + `SpatialAmbientCanvas`):** El cristal no puede refractar un fondo plano opaco. `AppShell` proyecta un lienzo GPU cálido adaptativo (`#FAF7F2` lino cálido en `light` con halos suaves terracota/ámbar; `#161311` terciopelo espresso en `dark` con sutiles brumas cálidas), permitiendo que cada lámina de cristal curve la luz real durante el scroll con cero costo de CPU.
  2. **Capa 1 — Superficies Satinadas de Contenido (`satin-surface-card`, `satin-well-input`):** Tarjetas de contenido, celdas Bento, filas de conversación y pozos de formulario utilizan satén translúcido calibrado sin anidar `backdrop-filter` pesados dentro de listas largas.
  3. **Capa 2 — Cromo Flotante, Controles, Menús & Overlays (`liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-lens`):** Reservada para cabeceras flotantes (`BrutalistHeader`, `SubrouteGlassHeader`), el Dock / Rail de navegación (`BrutalistNav`: 4 nodos base `Radar, Mensajes, Agenda, Perfil` + `Noche` opcional vía flag), lentes activas deslizantes, píldoras flotantes, menús desplegables (`LiquidGlassDropdown`, `LiquidGlassPopoverMenu`), drawers (`StealthDrawer`) y hojas/modales (`BrutalistModal`, `TacticalBottomSheet`). Utiliza translucidez real (`62%–80%`) + `backdrop-filter: blur(24px–36px) saturate(190%–200%)` + máscaras difractivas de borde (`ScrollEdgeGlassMask`). Prohibido combinar `bg-obsidian-surface/90` con `liquid-glass-sheet`.
* **Física Animada Liquid Morph (Equivalencia Web con SwiftUI / UIKit iOS 26):**
  - `GlassEffectContainer`: Agrupa controles de cristal hermanos bajo un `<LayoutGroup>` aislado y aplica fusión tipo gota (*metaball* `#vessel-liquid-goo`) opcional cuando elementos cercanos se unen o expanden.
  - `GlassEffectUnion`: Une controles adyacentes (`[Audio · Escudo · QR]`, `[Filtro | ×]`, barra de chat) en una sola cápsula continua con divisores ópticos internos de `0.5px`.
  - `LiquidMorphTransition`: Transiciones *shared-element* con resortes físicos (`morphDropletSpring`: `stiffness: 380, damping: 28, mass: 0.65`; `lensLiquidSpring`: `stiffness: 440, damping: 30, mass: 0.55`) al expandir/colapsar píldoras (`Publicar estado` ↔ estado activo), pestañas, menús y hojas inferiores.
  - `.interactive()` (`liquid-glass-interactive`): Campo especular radial vivo que sigue las coordenadas de puntero/tacto (`--glass-px`, `--glass-py`) sin disparar re-renders de React, acompañado de compresión táctil elástica (`active:scale-[0.965]`).
  - `ScrollEdgeGlassMask`: Sustituye los antiguos degradados negros fijos (`from-[#040406]`) bajo barras flotantes por difracción progresiva adaptativa al tema activo (`dark` / `light`).
* **Reflejos Especulares Direccionales & Geometría Concéntrica (`r_inner = r_outer - padding`):**
  - Luz especular cenital (`--vessel-specular-top`) + micro-anillo de refracción (`--vessel-specular-rim`), sin bordes de alambre blancos uniformes.
  - Concentricidad estricta: Dock `28px` (`p-1.5`) → lente interior `22px`; Tarjeta `20px` (`p-1.5`) → HUD `14px` → acción `10px`; Grupo segmentado `14px` (`p-1`) → lente activa `10px`; clusters y píldoras → `rounded-full`.

---

## 2. Arquitectura de Apariencia Dual (`Automático` por Defecto: `Claro · Lino` + `Oscuro · Terciopelo` + `Cinema`)

El atributo raíz `html[data-glass-theme="light" | "dark"]` (con `"system"` como preferencia inicial e inicializado sin parpadeo mediante script inline Zero-FOUC en `layout.tsx`) gobierna los tokens semánticos de toda la aplicación:

| Variable CSS Semántica | Modo Claro (`light` — Lino & Espresso) | Modo Oscuro (`dark` — Terciopelo Espresso) | Excepción Cinema (`[data-cinema-surface="true"]`) |
| :--- | :--- | :--- | :--- |
| `--vessel-bg-canvas` | `#FAF7F2` (Lino cálido) | `#161311` (Terciopelo espresso) | `#120F0E` (Cacao profundo) |
| `--vessel-bg-deep` | `#F1ECE4` | `#110E0D` | `#0E0C0B` |
| `--vessel-bg-surface` | `rgba(255, 255, 255, 0.90)` | `rgba(32, 28, 25, 0.88)` | `rgba(20, 17, 15, 0.80)` |
| `--vessel-bg-card` | `rgba(255, 253, 250, 0.92)` | `rgba(36, 31, 28, 0.88)` | `rgba(28, 24, 21, 0.78)` |
| `--vessel-bg-well` | `#EFEAE2` | `#1B1715` | `rgba(16, 13, 12, 0.82)` |
| `--vessel-glass-chrome-bg` | `rgba(255, 253, 250, 0.86)` + `blur(28px)` | `rgba(30, 26, 23, 0.84)` + `blur(28px)` | `rgba(18, 15, 14, 0.72)` + `blur(28px)` |
| `--vessel-glass-sheet-bg` | `rgba(252, 249, 244, 0.96)` + `blur(36px)` | `rgba(32, 28, 25, 0.92)` + `blur(36px)` | `rgba(18, 15, 14, 0.86)` + `blur(36px)` |
| `--vessel-glass-pill-bg` | `rgba(255, 255, 255, 0.90)` + `blur(20px)` | `rgba(38, 33, 30, 0.86)` + `blur(20px)` | `rgba(22, 19, 17, 0.72)` + `blur(20px)` |
| `--vessel-accent-primary` | `#E05A47` (Terracota coral) | `#EC6B56` (Coral ámbar) | `#EC6B56` |
| `--vessel-accent-ink` | `#B83B2A` (Contraste AAA sobre claro) | `#F79480` (Contraste sobre oscuro) | `#F79480` |
| `--vessel-sage` / `--vessel-sage-ink` | `#2E7D5B` / `#1F5C41` | `#52C48E` / `#74DBA9` | `#52C48E` / `#74DBA9` |
| `--vessel-amber` / `--vessel-amber-ink` | `#C47424` / `#8F4F0E` | `#E59A46` / `#F3B56B` | `#E59A46` / `#F3B56B` |
| `--vessel-text-primary` | `#181512` (>15.8:1) | `#F5F0EA` (Cero halación ocular) | `#FFFFFF` |
| `--vessel-text-secondary` | `#574F47` (>7.4:1) | `#C7BCB1` | `#E8E1D9` |
| `--vessel-text-muted` | `#786E65` (>4.7:1 WCAG AA) | `#968B80` | `#B5AAA0` |

### Alcance de Opción A (Modo Claro Nativo + Aislamiento Cinema)
1. **Superficies Adaptativas (`Operate`, `Read`, `Persuade`)**: `Radar`, `Hilos / Chat` (incluyendo sala `/chat/[id]` estilo iMessage iOS 26), `Noche`, `Agenda`, `Perfil`, `Ajustes`, `Seguridad`, `Onboarding`, `Upgrade` y `Admin`, así como barras flotantes, menús desplegables y hojas transaccionales, se adaptan íntegramente entre Liquid Glass Oscuro y Liquid Glass Claro.
2. **Aislamiento Cinema (`data-cinema-surface="true"`)**: Visores multimedia/cámara a pantalla completa (`ChatMediaViewerModal`, `AlbumDetailModal` lightbox, `LivenessVerificationModal`, `VesselWrappedModal`) y HUDs superpuestos directamente sobre fotografía (`ProfileCard` HUD, `ProfileGlanceHero`, portada de `EventDetailModal`, retrato `4:5` de `ChatProfileDrawer`) fuerzan `color-scheme: only dark` y cristal ahumado oscuro para preservar contraste fotográfico óptimo en ambos temas.
3. **Acentos Sólidos**: Los botones con fondo de acento sólido (`bg-electricViolet`, `bg-bloodNeon`, `bg-emerald-600`, `bg-amber-600`) mantienen texto `#FFFFFF` en ambos temas.

---

## 3. Disciplina Tipográfica, Iconografía & Ergonomía

* **Sans UI (`font-sans`, Sentence case + `tabular-nums`):** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif` con `font-feature-settings: "cv02", "cv03", "cv04", "cv11"`. Prohibido usar `font-mono uppercase tracking-wider` en botones, pestañas, chips, badges, etiquetas, distancias o títulos.
* **Mono Quirúrgico (`font-mono`):** `'JetBrains Mono', 'SF Mono', monospace`, reservado exclusivamente para códigos alfanuméricos literales (invitaciones VIP o hashes criptográficos).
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
