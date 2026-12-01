---
name: "google-stitch"
description: "Generación, refinamiento e ingesta de prototipos UI con Google Stitch (Google Labs / StitchMCP) para VESSEL. Garantiza que las pantallas generadas respeten el sistema Editorial Warmth v6.0 & Apple Liquid Glass de DESIGN.md (Apariencia Dual Automática Claro/Oscuro + aislamiento Cinema, jerarquía óptica de 3 capas, cero bordes de alambre blancos), ergonomía Thumb-First (dock base de 4 nodos + Noche opcional), arquitectura Zero-Modal en React Router v7 (React 19 + Vite 8) y componentes puros de Tailwind CSS v4."
risk: "low"
source: "vessel-team"
source_type: "internal"
date_added: 2026-10-14
author: "VESSEL Architecture Team"
tags: ["google-stitch", "ui-design", "prototyping", "google-labs", "design-system", "vessel", "apple-liquid-glass"]
tools: []
---

# Google Stitch — Integración & Prototipado AI para VESSEL

Esta skill rige la interacción con **Google Stitch** (`stitch.withgoogle.com`, y el servidor MCP `StitchMCP` disponible en el entorno), asegurando que cualquier prototipo o pantalla generada mantenga la fidelidad absoluta al sistema normativo de VESSEL (**Editorial Warmth v6.0 & Apple Liquid Glass — Dual Appearance**) y se ingeste limpiamente en el codebase sin deuda técnica ni "AI Slop".

---

## 1. Configuración de Contexto en Google Stitch (System Vibe)

Cada vez que se inicie un proyecto o flujo en Stitch para VESSEL (o se invoque `StitchMCP` con `create_design_system_from_design_md` / `generate_screen_from_text`), alimentar la herramienta con la especificación canónica:

1. **Tokens Normativos**: Cargar o referenciar [`DESIGN.md`](../../../DESIGN.md) y [`.agents/skills/apple-liquid-glass/SKILL.md`](../apple-liquid-glass/SKILL.md).
2. **System Vibe Prompt (Base para Stitch)**:
   ```text
   Eres el diseñador principal de VESSEL, una red social y radar táctico de alta precisión basada en Editorial Warmth v6.0 & Apple iOS 26 Liquid Glass (Dual Appearance, modo Automático por defecto). La interfaz debe proyectar calidez editorial, materialidad óptica refinada y nitidez artesanal.
   Jerarquía óptica de 3 capas:
   - Capa 0 (Spatial Ambient Canvas): Lienzo cálido adaptable en Lino (#FAF7F2) de día y Terciopelo Espresso (#161311) de noche con sutiles halos ambientales.
   - Capa 1 (Superficies Satinadas): Tarjetas y filas de contenido en satén translúcido calibrado (sin apilar backdrop-filter pesado dentro de listas scrolleables).
   - Capa 2 (Cromo Flotante Liquid Glass): Headers flotantes, dock/rail suspendido, píldoras y hojas con difracción óptica real (backdrop-blur-2xl saturate-[190%]), reflejo especular cenital Fresnel y micro-reflejos perimetrales (nunca bordes blancos opacos de alambre 360°).
   - Aislamiento Cinema (data-cinema-surface="true"): Visores multimedia/cámara y HUDs directos sobre fotografía permanecen siempre en cacao oscuro (#120F0E) en ambos temas.
   - Acentos semánticos: Terracota (#E05A47), Carmesí (#D63D42), Salvia (#2E7D5B), Ámbar Cobre (#C47424).
   Tipografía: SF Pro Display / Inter para títulos, SF Pro Text / Inter en Sentence case para interfaces, tabular-nums (y JetBrains Mono quirúrgico solo en telemetría estricta).
   Regla de oro ergonómica: Diseño móvil 'Thumb Zone' y desktop full-width. Dock inferior suspendido de 4 nodos base [Radar, Mensajes, Agenda, Perfil] (+ Noche si el flag está activo). Touch targets mínimos de 44x44px. Cero carruseles de stories en Radar: el radar utiliza el botón táctico con Liquid Morph 'Publicar estado' (/radar/echo) y filtros rápidos 1-tap con iconos vectoriales Lucide (cero emojis estructurales).
   ```

---

## 2. Anatomía de un Prompt Táctico en Stitch

Para generar pantallas o componentes en Stitch (`generate_screen_from_text` o UI web), seguir la estructura de 4 capas:

```text
[1. MODO DE SUPERFICIE & VISTA]
Diseña la pantalla de [Nombre de la Vista] en modo [Operate | Experience/Cinema | Persuade | Read] con Apariencia Dual (Claro Lino #FAF7F2 / Oscuro Terciopelo Espresso #161311, Automático por defecto).

[2. ERGONOMÍA & THUMB ZONE]
- Vista optimizada para smartphone moderno (390px - 430px de ancho) respetando safe-area-inset y escalable a desktop full-width.
- Dock inferior suspendido / Rail desktop (BrutalistNav) de 4 nodos base [Radar, Mensajes, Agenda, Perfil] (+ Noche opcional) o SubrouteGlassHeader en subrutas.
- Cabecera fija BrutalistHeader (48-52px) con logo, toggle de audio, telemetría S2, acceso a salud y avatar.
- Touch targets mínimos estrictos de 44x44px sin colisiones adyacentes.
- Arquitectura Zero-Modal: Flujos secundarios son subrutas reales de React Router v7 con View Transitions, no modales apiladas.

[3. JERARQUÍA VISUAL & TOKENS LIQUID GLASS]
- 3 Capas estrictas: SpatialAmbientCanvas (Capa 0) -> satin-surface-card (Capa 1) -> liquid-glass-chrome / liquid-glass-sheet (Capa 2).
- Física Liquid Morph: GlassEffectContainer, GlassEffectUnion y LiquidMorphTransition en controles agrupados.
- Geometría concéntrica estricta (r_inner = r_outer - padding).
- Indicadores numéricos con tabular-nums (font-mono únicamente en telemetría puntual como PINs o celdas S2).

[4. GUARDAS ANTI-SLOP]
- Cero bordes de alambre blancos uniformes (border-white/25, border-gray-*).
- Cero text-white duro en superficies adaptativas Operate/Read/Persuade (usar tokens text-glass-primary/secondary/muted; reservar text-white solo para acentos sólidos o superficies data-cinema-surface="true").
- Cero emojis estructurales (usar exclusivamente Lucide icons).
- Cero carruseles de stories en Radar y cero scroll horizontal no deseado.
```

---

## 3. Pipeline de Ingesta (De Stitch al Código de VESSEL)

Cuando Stitch entregue el prototipo HTML/Tailwind, ejecutar este pipeline antes de integrarlo:

```text
[ Stitch: Prototipo UI / StitchMCP ]
                  │
                  ▼
[ Paso 1: Poda de Estilos Ad-Hoc y Tokens Dual-Theme ]
  - Erradicar estilos inline, border-white/25, border-gray-* y hexes oscuros duros en superficies adaptativas.
  - Usar tokens semánticos (text-glass-primary, text-glass-secondary, bg-glass-canvas, satin-surface-card, liquid-glass-chrome).
  - Aplicar data-cinema-surface="true" solo en visores multimedia y HUDs sobre foto.
                  │
                  ▼
[ Paso 2: Reemplazo por Primitivas de src/components/ui/ ]
  - Botones ➔ <BrutalistButton variant="glass" | "glass-prominent" | ...>
  - Inputs / Selectores ➔ <BrutalistInput>, <BrutalistTextarea>, <LiquidGlassDropdown>, <LiquidGlassPopoverMenu>
  - Tarjetas / Contenedores Morph ➔ <StealthCard>, <GlassEffectContainer>, <GlassEffectUnion>, <LiquidMorphTransition>
  - Headers / Scrolls ➔ <SubrouteGlassHeader>, <ScrollEdgeGlassMask>
  - Chips / Badges ➔ <TacticalBadge>, <FilterPill>, <StealthChoiceChip>
  - Navegación ➔ Subrutas reales React Router v7 en src/router.tsx (Cero modales secundarias)
                  │
                  ▼
[ Paso 3: Aislamiento como Componente Puro & Hooks Atómicos ]
  - Envolver en React.memo si es elemento de grilla/lista de alta frecuencia.
  - Prohibido useVessel(): conectar únicamente a hooks atómicos de dominio en src/context/domains/
    (useAuth, useSettings, useRadarMatrix, useLogistics, useSafety, useChat, useDiary, useEco, usePact, etc.).
                  │
                  ▼
[ Paso 4: Capa Sensorial Acústica ]
  - Disparadores orgánicos de SubBassAudioEngine (y vibración háptica) únicamente donde corresponda según HABILIDADES_Y_TELEMETRIA.md.
                  │
                  ▼
[ Paso 5: Validación Automática ]
  - npm run typecheck (0 errores)
  - npm run lint (0 errores)
  - npm run test (100% verde)
```

---

## 4. Ejemplos de Prompts Listos para Usar en Stitch

### A. Pantalla Nativa de Pacto Táctico (/chat/[id]/pact)
```text
Crea la pantalla completa nativa para confirmar un Pacto Táctico de encuentro en VESSEL (/chat/[id]/pact).
Lienzo ambiental adaptativo Automático (Claro Lino #FAF7F2 / Oscuro Terciopelo Espresso #161311), sin bordes de alambre blancos.
Cabecera flotante SubrouteGlassHeader con botón 'Volver al Chat' (>=44x44px) y título 'Pacto Táctico' con badge de disponibilidad en salvia (#2E7D5B).
Tres bloques satinados (satin-surface-card) con geometría concéntrica:
1. Ubicación discretizada (distancia S2 en metros con icono Radar de Lucide y tabular-nums).
2. Protocolo de seguridad y palabra clave de escape.
3. Selector de horario estimado de llegada dentro de un GlassEffectUnion con botones táctiles grandes (+15m, +30m, YA).
Botón inferior fijo 'Confirmar Pacto con PIN' estilo glass-prominent en acento Terracota (#E05A47) de 52px de altura.
```

### B. Tarjeta de Grilla para la Matriz de Usuarios (/radar)
```text
Diseña una tarjeta de perfil vertical (aspect ratio 4:5) para la grilla responsive del Radar Social de VESSEL.
Fotografía cinematográfica con HUD inferior aislado mediante data-cinema-surface="true" y degradado suave para contraste WCAG AA en ambos temas.
Badge superior izquierdo: Píldora de estado corporal 'YA' o 'LISTO' en tinte semántico con icono Lucide.
Badge superior derecho: Distancia discretizada S2 '350m' con tabular-nums.
Parte inferior: Codename (o alias privado) en bold blanco (dentro de superficie Cinema), edad y rol/movilidad en fila compacta.
Al pie, acciones circulares de 1-tap con hit-slop de 44px o tap para navegar a la subruta nativa /radar/[id].
```

---

## 5. Criterios de Aceptación Pre-Merge (DoD)

1. **Tokens Dual-Appearance Verificados**: Usa clases/tokens de `globals.css`, `DESIGN.md` v6.0 y `apple-liquid-glass` sin romper Claro Lino ni Oscuro Terciopelo Espresso.
2. **Aislamiento Cinema**: HUDs sobre fotografía y visores multimedia llevan `data-cinema-surface="true"`.
3. **Zero-Modal & Hooks Atómicos**: Subruta real en React Router v7 con View Transitions y cero usos de `useVessel()`.
4. **Cero Bordes de Alambre**: Sin `border-white/25` ni `border-gray-*`; usa refracción especular Fresnel y jerarquía de 3 capas.
5. **Cero Regresiones**: Pasa `npm run typecheck`, `npm run lint` y `npm run test`.
6. **Ergonomía Thumb-First & Voz Rioplatense**: Touch targets ≥ 44×44px y copy integrado en `src/lib/i18n/translations.ts` (`es`/`en`/`pt`).
