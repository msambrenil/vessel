# Material Design 3 Expressive — Web & React Reference (`mde-ojitos` / VESSEL)

Implementation presets and exact token mappings for **React 19 + Vite 8 + React Router v7 + Tailwind CSS v4 (`src/app/globals.css`) + Editorial Warmth v6.0** in VESSEL.

---

## 1. Framer Motion Spring Presets (`m = 1`, `c = 2ζ√k`)

Import from `@/lib/ui/m3eMotion` when JS spring physics are genuinely needed (`layoutId`, drag gestures, unmount choreography):
- Expressive (`Hero`, `1-2` max per viewport): `expressiveFastSpatial` ($k=800, c=34$), `expressiveDefaultSpatial` ($k=380, c=31.2$), `expressiveSlowSpatial` ($k=200, c=22.6$)
- Standard (`Admin`, dense settings): `standardFastSpatial` ($k=1400, c=67.4$), `standardDefaultSpatial` ($k=700, c=47.6$), `standardSlowSpatial` ($k=300, c=31.2$)
- Effects ($\zeta = 1.0$, ZERO overshoot): `fastEffects` ($k=3800, c=123.3$), `defaultEffects` ($k=1600, c=80$), `slowEffects` ($k=800, c=56.6$)

### CSS Fallback Curves (`src/app/globals.css`)

| Token | CSS Custom Property | Curve | Duration |
|---|---|---|---|
| `fast.spatial` | `--ease-m3e-fast-spatial` | `cubic-bezier(0.42, 1.67, 0.21, 0.90)` | `350ms` |
| `default.spatial` | `--ease-m3e-default-spatial` | `cubic-bezier(0.38, 1.21, 0.22, 1.00)` | `500ms` |
| `slow.spatial` | `--ease-m3e-slow-spatial` | `cubic-bezier(0.39, 1.29, 0.35, 0.98)` | `650ms` |
| `fast.effects` | `--ease-m3e-fast-effects` | `cubic-bezier(0.31, 0.94, 0.34, 1.00)` | `150ms` |
| `default.effects` | `--ease-m3e-default-effects` | `cubic-bezier(0.34, 0.80, 0.34, 1.00)` | `200ms` |
| `slow.effects` | `--ease-m3e-slow-effects` | `cubic-bezier(0.34, 0.88, 0.34, 1.00)` | `300ms` |

---

## 2. CSS-First Micro-Interaction Classes in `globals.css`

- `.m3e-connected-group` / `.m3e-connected-item`: Flex `1 -> 1.18` active (`min-width: 0`), morphing between `--vessel-radius-control` and `9999px`.
- `.m3e-switch-track` / `.m3e-switch-thumb`: 3-state CSS toggle (`16px` Off -> `24px` On -> `28px` `:active`) inside `44x44px` hit target using `var(--vessel-*)` Dual-Theme variables.
- `.m3e-checkbox-path`: SVG checkmark `stroke-dasharray: 24; stroke-dashoffset: 24 -> 0` in `180ms var(--ease-m3e-fast-effects)`.
- `.m3e-slider` / `.m3e-slider-active` / `.m3e-slider-thumb` / `.m3e-slider-inactive`: Physical `6px` gap + `4x44px` handle + `4px` NTC stop dot.
- `.m3e-auto-textarea`: `field-sizing: content; width: 100%; height: auto; min-block-size: 3lh; max-block-size: 10lh;`.
- `.m3e-table-wrapper`: `container-type: inline-size`, sticky `thead`, `@container (width < 640px)` stacked mobile cards with `td::before { content: attr(data-label) ": "; }`.
