# Google CSS-First Web Platform Patterns (`mde-ojitos` / VESSEL)

Reference matrix harmonized with `modern-web-guidance` for React 19 + Vite 8 + React Router v7 + Tailwind CSS v4 + PWA/iOS Safari/Android WebView:

| Primitive | Baseline Tier | Mandatory VESSEL Rule & Fallback |
|---|---|---|
| `linear()` spring easing | Baseline Widely Available | Precede with `cubic-bezier()` fallback + explicit `transition-duration`; never apply overshoot `linear()` to `opacity`. |
| `:user-invalid` / `:user-valid` | Baseline Widely Available | Pair with `aria-invalid` + visible `<p role="alert">` error text; keep hints *above* inputs. |
| `@starting-style` + `transition-behavior: allow-discrete` | Baseline Newly Available | Declare `transition-behavior: allow-discrete` *separately* after `transition`; include `overlay` for top-layer `<dialog>`/`[popover]`. |
| `field-sizing: content` | Baseline Newly Available | Always set explicit `width: 100%; height: auto; min-block-size: 3lh; max-block-size: 10lh;` + `text-base sm:text-sm`. |
| `text-wrap: balance` / `pretty` | Baseline Newly Available | `balance` on headings (`<= 6` lines); `pretty` on body `<p>` copy; never `*`. |
| Same-document `startViewTransition` | Baseline Newly Available | Wrap safely with fallback (`safeStartViewTransition`), manage focus on destination, respect `prefers-reduced-motion: reduce`. |
| `interpolate-size: allow-keywords` | Limited (`@supports`-safe) | Declared on `:root` (`interpolate-size: allow-keywords`) so `<details>` / accordions degrade cleanly without JS DOM measurements. |
| `text-box: trim-both cap alphabetic` | Limited | Apply inside badge/pill `<span>` children only for optical centering; ignored safely where unsupported. |
| `@container (width < 640px)` tables | Baseline Widely Available | Wrap `<DataTable>` in `container-type: inline-size`, use `role="region"` + `tabIndex={0}`, stack cells on mobile with `data-label`. |
