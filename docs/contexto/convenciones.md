# Convenciones de Código y Diseño en VESSEL

Estándares visuales, arquitectura óptica **Apple Liquid Glass & Liquid Morph v5.0 (Dual Appearance)**, tokens semánticos Oscuro/Claro + Cinema, física de resorte, concentricidad geométrica y reglas de accesibilidad WCAG 2.2 AA/AAA para **VESSEL** (2026).

---

## 1. Sistema de Tokens de Color Dual-Theme y Jerarquía Material de 3 Capas

Definidos normativamente en [`DESIGN.md`](file:///Users/ojitos/Documents/vessel%20app/DESIGN.md), [`.agents/skills/apple-liquid-glass/SKILL.md`](file:///Users/ojitos/Documents/vessel%20app/.agents/skills/apple-liquid-glass/SKILL.md), [`globals.css`](file:///Users/ojitos/Documents/vessel%20app/src/app/globals.css) y [`tokens.ts`](file:///Users/ojitos/Documents/vessel%20app/src/components/ui/design-system/tokens.ts):

### Apariencia Dual (`html[data-glass-theme="dark" | "light"]` + `data-cinema-surface="true"`)
- **Liquid Glass Oscuro (`dark`, predeterminado)**: Lienzo `--vessel-bg-canvas: #060608`, cristal azabache ahumado y tipografía `--vessel-text-primary: #FFFFFF` / `--vessel-text-secondary: #D4D4DF` / `--vessel-text-muted: #9696A8`.
- **Liquid Glass Claro (`light`, Opción A seleccionable en `/account/settings`)**: Lienzo `--vessel-bg-canvas: #F2F4F8` (alabastro perlado iOS 26), cristal esmerilado luminoso (`rgba(255,255,255,0.66–0.82)`) y tinta grafito `--vessel-text-primary: #0F111A` / `--vessel-text-secondary: #3B3F51` / `--vessel-text-muted: #5E6478`.
- **Aislamiento Cinema (`[data-cinema-surface="true"]`)**: Visores multimedia/cámara fullscreen (`ChatMediaViewerModal`, `AlbumDetailModal` lightbox, `LivenessVerificationModal`, `VesselWrappedModal`) y HUDs superpuestos directamente a fotografías (`ProfileCard` HUD, `ProfileGlanceHero`, portada de eventos, retrato `4:5` en drawer) fijan `color-scheme: only dark` y tokens oscuros incluso cuando la app opera en modo Claro.
- **Regla Semántica de Texto**: Usar `text-glass-primary`, `text-glass-secondary` y `text-glass-muted` en superficies adaptativas; reservar `text-white` exclusivamente para botones/chips con fondo de acento sólido (`bg-electricViolet`, `bg-bloodNeon`, `bg-emerald-600`, `bg-amber-600`) o dentro de `[data-cinema-surface="true"]`.

### Jerarquía Óptica de 3 Capas & Física Liquid Morph
1. **Capa 0 — Lienzo Espacial Ambiental & Multimedia (`bg-glass-canvas` + `SpatialAmbientCanvas`)**:
   - Lienzo raíz adaptativo con auroras radiales GPU de cero costo CPU para dotar al cristal de luz real que refractar durante el scroll.
2. **Capa 1 — Superficies Satinadas de Contenido (`satin-surface-card`, `satin-well-input`)**:
   - Tarjetas de contenido, celdas Bento, filas de chat y pozos de formulario con bisel especular cenital (`--vessel-specular-top`) sin acumular `backdrop-blur` anidados en listas largas.
3. **Capa 2 — Cromo Flotante, Menús & Overlays (`liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-lens`)**:
   - Reservada para barra superior flotante (`BrutalistHeader`, `SubrouteGlassHeader`), dock inferior de 5 nodos (`BrutalistNav`), lentes activas deslizantes, píldoras flotantes, desplegables (`LiquidGlassDropdown`, `LiquidGlassPopoverMenu`), drawers (`StealthDrawer`) y hojas/modales (`BrutalistModal`, `TacticalBottomSheet`), acompañada de `ScrollEdgeGlassMask` y física `GlassEffectContainer` / `GlassEffectUnion` / `LiquidMorphTransition`.
   - Prohibidos los bordes de alambre blancos opacos de 360° (`border-white/25`) y la combinación de `bg-obsidian-surface/90` sobre `liquid-glass-sheet`.

### Acentos Semánticos (Texto `#FFFFFF` Obligatorio en Fondos Sólidos)
| Token | Hex / Valor | Uso Semántico |
| :--- | :--- | :--- |
| `primary` / `electricViolet` | `#8B5CF6` (glow `#A78BFA`, dim `#6D28D9`) | Acento primario de marca, foco, lentes activas y CTAs principales. |
| `crimson` / `bloodNeon` | `#F43F5E` (glow `#FB7185`, dim `#BE123C`) | Logotipo oficial, mensajes *Burn-on-View*, alertas críticas y acciones destructivas. |
| `emerald` / `mintNeon` | `#10B981` (glow `#34D399`, dim `#059669`) | Estado disponible, verificación biométrica 3D, protocolo Anti-Ghost y salud preventiva. |
| `amber` / `champagneGold` | `#F59E0B` (glow `#FBBF24`, dim `#B45309`) | Membresía VESSEL UNLIMITED, favoritos y reputación destacada. |

---

## 2. Disciplina Tipográfica, Concentricidad e Iconografía Vectorial

### Escala Tipográfica (`Sentence case` por Defecto)
- **Sans UI (`font-sans`)**: Predeterminada en toda la interfaz en **Sentence case** natural (`font-medium`, `font-semibold`, `font-bold`, tracking `-0.01em` a `-0.015em`). Prohibido aplicar `font-mono uppercase tracking-wider` en botones, pestañas, chips, etiquetas de formulario o encabezados de sección.
- **Mono Quirúrgico (`font-mono`)**: Reservado **exclusivamente para telemetría**: distancias discretizadas S2 (`~150m`), PIN de 4 dígitos, cuentas regresivas, timestamps, contadores numéricos, coordenadas y versiones de build.
- **Seguridad Mobile 16px**: Todo `input`, `select` y `textarea` utiliza `text-base sm:text-sm` para evitar el zoom forzado en iOS Safari.

### Concentricidad Matemática (`r_inner = r_outer - padding`)
- Dock flotante `rounded-[28px]` con `p-1.5` (`6px`) → nodos y lente activa interior `rounded-[22px]`.
- Tarjeta `rounded-[20px]` con margen interior `8px` (`inset-2`) → HUD flotante interior `rounded-[12px]`.
- Control segmentado `rounded-[14px]` con `p-1` (`4px`) → lente activa deslizante `rounded-[10px]`.
- Píldoras interactivas, clusters de cabecera, chips y avatares → **Cápsula** (`rounded-full`).

### Iconografía 100% Vectorial (Cero Emojis Estructurales)
- Queda prohibido el uso de emojis del sistema operativo como iconos de navegación, botones de acción, filtros rápidos o insignias estructurales.
- Todo icono estructural debe provenir de `lucide-react` con grosor de trazo consistente (`stroke-[1.75]` a `stroke-[2]`, y `stroke-[2.25]` en estado activo).

---

## 3. Los 5 Estados Obligatorios, Ergonomía Táctil & Degradación Adaptativa

1. **5 Estados Explícitos**: Todo control interactivo define *Default, Hover, Active (`active:scale-[0.97]`), Focus-Visible (`focus-visible:ring-2`)* y *Disabled (`disabled:opacity-40 disabled:pointer-events-none`)*.
2. **Targets Táctiles Reales (≥ 44×44px sin Colisión)**:
   - Todo control táctil cumple un área mínima efectiva de `44×44px`.
   - En carruseles o filas compactas con separación `< 16px`, evitar pseudo-elementos `after:-inset-2` que solapen las áreas clicables de botones vecinos; usar altura real o espaciado seguro.
3. **Degradación Óptica y Energética**:
   - Respetar `@media (prefers-reduced-transparency: reduce)` y `BatteryStateEngine` en estado crítico (`≤ 15%`), sustituyendo `backdrop-filter` por superficies satinadas opacas de alto contraste.
   - Respetar `@media (prefers-reduced-motion: reduce)` desactivando animaciones no esenciales.

---

## 4. Registro de Voz en Interfaz (Español Rioplatense Contemporáneo)

1. **Voseo Natural en Copy de Usuario**: En textos orientados al usuario en idioma `es`, utilizar voseo argentino natural y directo (*tenés, elegí, mandá, fijate*) con traducción equivalente en `en` a través de `src/lib/i18n/translations.ts`.
2. **Mapeo Reactivo de Roles**: Renderizar siempre roles mediante `getRoleDisplayLabel(role, language)` de `src/data/roleActionCatalog.ts`.
3. **Protocolo Anti-Ghost**: Respuestas claras y amables en 1 toque para cerrar conversaciones con respeto.

---

## 5. Catálogo Canónico de la Biblioteca de Componentes (`src/components/ui/`)

Todo desarrollo, vista o subruta debe construirse **exclusivamente** sobre las **28 primitivas oficiales** de `@/components/ui/` (y sus alias `Stealth*`) junto con el cromo global (`BrutalistHeader` y `BrutalistNav`):

0. **Motor Óptico & Física Liquid Morph (7 primitivas iOS 26)**:
   - `LiquidGlassFilters`: Filtros ópticos SVG (`#vessel-liquid-refraction` y `#vessel-liquid-goo` metaball) con desactivación automática por batería crítica (`<= 15%`) o `prefers-reduced-transparency`.
   - `GlassEffectContainer`: Contenedor `<LayoutGroup>` con `spacing` y fusión `morphMode="layout" | "metaball"`.
   - `GlassEffectUnion`: Cápsula continua unificada con divisores especulares de `0.5px`.
   - `LiquidMorphTransition`: Morphing compartido `glassEffectID` con presets de resorte (`droplet`, `snappy`, `fluid`).
   - `LiquidGlassDropdown`: Menú desplegable accesible (`role="listbox"`) con Liquid Morph desde el disparador, navegación por teclado y lente deslizante.
   - `LiquidGlassPopoverMenu`: Menú contextual flotante (`role="menu"`) con morphing anclado al origen y navegación espacial por flechas.
   - `ScrollEdgeGlassMask`: Máscara difractiva progresiva (`top` / `bottom`) adaptativa al tema bajo barras flotantes.

1. **Cromo Global Flotante y Cabeceras de Subruta**:
   - `BrutalistHeader` (`src/components/brand/BrutalistHeader.tsx`): Cápsula flotante en cristal líquido (`liquid-glass-chrome`) con compactación suave en scroll (`isCompact`), cápsulas vivas (PIN / Reducción de daños), cluster concéntrico `[ Audio · Escudo · QR ]` de 44×44px y avatar óptico `TacticalAvatar` limpio en móvil (con alias visible desde `sm:`).
   - `BrutalistNav` (`src/components/navigation/BrutalistNav.tsx`): Dock flotante suspendido (`liquid-glass-chrome`) de 5 nodos canónicos (`/radar`, `/chat`, `/nightlife`, `/diary`, `/account`) con lente activa concéntrica (`rounded-[28px]` → `rounded-[22px]`) animada por resorte y gemas de notificación especulares.
   - `SubrouteGlassHeader` (`StealthSubrouteHeader`, `src/components/ui/SubrouteGlassHeader.tsx`): Barra superior translúcida sticky (`liquid-glass-sticky-bar`, `z-[45]`) para subrutas inmersivas Zero-Modal con retorno ergonómico en cápsula, título centrado en Sentence case, acción derecha opcional y `bottomSlot` para pestañas.
2. **Acción y Navegación Segmentada**:
   - `BrutalistButton` (`StealthButton` / `Button`): Botón polimórfico con cáustica especular superior, variantes sólidas y de cristal (`primary`, `glass`, `secondary`, `subtle`, `ghost`, `outline`, `danger`/`crimson`, `mint`, `amber`, `tactical`, `favorite`, `surface`), estados asíncronos (`isLoading`, `isSaving`, `isSuccess` con texto blanco de alto contraste) y audio Sub-Bass.
   - `SegmentedTabGroup`: Pestañas segmentadas (`tablist`/`tab`) en Sentence case con lente deslizante Liquid Glass animada por resorte.
   - `SortSegmentedControl`: Selector de ordenamiento (`radiogroup`/`radio`) unificado visual y cinéticamente con `SegmentedTabGroup`.
   - `TacticalMenuItem` (`StealthMenuItem` / `MenuItem`): Fila de menú concéntrica de 44px+ con soporte de icono, subtítulo, badge, chevron opcional y variante `destructive`.
3. **Formularios (16px Mobile Safe & Pozos Satinados)**:
   - `BrutalistInput` (`StealthInput` / `Input`): Campo de texto con pozo satinado recesivo (`inset shadow`), halo de foco suave, iconos laterales y variante `bare` o `mono`.
   - `BrutalistSelect` (`StealthSelect` / `Select`): Selector estilizado consistente con `BrutalistInput`.
   - `BrutalistTextarea` (`StealthTextarea` / `Textarea`): Área multilínea con contador `font-mono` y halo de foco unificado.
   - `BrutalistSwitch` (`StealthSwitch` / `Switch`): Interruptor tipo cápsula Liquid Glass con pista translúcida, pulgar especular e icono morphing.
   - `TacticalSearchInput` (`StealthSearchInput` / `SearchInput`): Buscador en cápsula/control de cristal con limpieza rápida de 44×44px.
4. **Superficies, Píldoras y Superposiciones**:
   - `StealthCard` (`SurfaceCard`): Tarjeta de Capa 1 (`Smoked Obsidian Satin`) o variante interactiva/elevada con bisel especular cenital, compatible con `React.memo`.
   - `StealthChoiceChip` (`ChoiceChip`): Cápsula seleccionable (`aria-pressed`) en cristal ahumado con estados `solid` y `tinted` luminosos.
   - `FilterPill`: Cápsula de filtrado rápido unificada ópticamente con `StealthChoiceChip`, con contador `font-mono` y botón de limpieza independiente sin colisión de targets táctiles.
   - `BrutalistModal` (`StealthModal` / `Modal`): Diálogo en portal (`z-[70]`) con contención estricta de viewport (`min(88dvh, ...)`), lámina Liquid Glass y cabecera/pie translúcidos fijos.
   - `TacticalBottomSheet` (`StealthBottomSheet` / `BottomSheet`): Hoja inferior progresiva (*peek* y *expanded*) alineada en z-index y materialidad con `BrutalistModal`.
   - `StealthDrawer` (`Drawer`): Panel deslizable (`right`, `left`, `bottom`) con animación direccional real, focus trap, manejo de historial y cristal líquido.
5. **Identidad, Estado y Cabeceras**:
   - `TacticalAvatar` (`StealthAvatar` / `Avatar`): Avatar circular con bisel óptico de cristal, anillo de estado corporal concéntrico, soporte `Fog Mode` e imagen optimizada.
   - `TacticalBadge` (`StealthBadge` / `Badge`): Insignia tipo cápsula con tinte translúcido, micro-reflejo superior y soporte `backdrop-blur` sobre fotografía.
   - `TelemetryPill`: Cápsula de telemetría S2 en `font-mono` con difracción `backdrop-blur-md`, punto de estado corporal e internacionalización completa (`es`/`en`).
   - `TacticalMorphingLock`: Candado vectorial animado por resorte sobre cápsula de cristal con síntesis Sub-Bass e i18n.
   - `SectionHeroHeader`: Cabecera hero espacial con luz radial ambiental, cápsula de icono concéntrica y acciones integradas.

---

## 6. Tríada de Rendimiento & Invariante de Despliegue (2026)

1. **Cero Monolitos de Contexto**: Prohibido `useVessel()`. Consumir únicamente hooks atómicos por dominio (`useAuth`, `useRadarMatrix`, `useChat`, `useSettings`, `useLogistics`, `useDiary`, `useSafety`, `usePact`, `useNocheViva`) y preservar `PureProfileCard` memorizado.
2. **Next.js 16 App Router Zero-Modal**: Navegación real sobre los 5 nodos (`/radar`, `/chat`, `/nightlife`, `/diary`, `/account`) y sus subrutas nativas con `safeStartViewTransition`.
3. **Protección del Main Thread**: Web Workers para proximidad geoespacial, IndexedDB para colas asíncronas y Next Image adaptativo.
4. **Invariante de Versión en `main`**: Incremento obligatorio en `src/lib/version/systemVersion.ts`, ejecución de `npm run version:sync` y validación completa (`npm run validate`) antes de publicar en `main`.
