---
name: "google-stitch"
description: "Generación, refinamiento e ingesta de prototipos UI con Google Stitch (Google Labs) para VESSEL. Garantiza que las pantallas generadas respeten el diseño Obsidian Stealth Craft de DESIGN.md (cero bordes de alambre, jerarquía tonal pura), ergonomía Thumb-First (dock de 5 nodos), arquitectura Zero-Modal en Next.js 16 App Router y componentes puros de React 19 / Tailwind v4."
risk: "low"
source: "vessel-team"
source_type: "internal"
date_added: 2026-10-14
author: "VESSEL Architecture Team"
tags: ["google-stitch", "ui-design", "prototyping", "google-labs", "design-system", "vessel", "obsidian-stealth-craft"]
tools: []
---

# Google Stitch — Integración & Prototipado AI para VESSEL

Esta skill rige la interacción con **Google Stitch** (`stitch.withgoogle.com`, de Google Labs), el lienzo de diseño UI asistido por IA, asegurando que cualquier prototipo o pantalla generada mantenga la fidelidad absoluta a la identidad de VESSEL (**Obsidian Stealth Craft**) y se ingeste limpiamente en el codebase sin generar deuda técnica ni "AI Slop".

---

## 1. Configuración de Contexto en Google Stitch (System Vibe)

Cada vez que se inicie un proyecto o flujo en Stitch para VESSEL, se debe alimentar la herramienta con la especificación de diseño canónica.

1. **Tokens Normativos**: Cargar o referenciar el archivo [`DESIGN.md`](../../DESIGN.md) ubicado en la raíz del proyecto.
2. **System Vibe Prompt (Pegar al inicio de la sesión en Stitch)**:
   ```text
   Eres el diseñador principal de VESSEL, una red social y radar táctico de lujo oscuro basada en el sistema High-End Dark Glassmorphism (Liquid Obsidian Glass). La interfaz debe proyectar una sensación de software sumamente costoso, exclusivo y artesanal.
   Paleta obligatoria:
   - Fondo raíz: Obsidiana profunda (#040406) y lienzo base azabache (#060608).
   - Superficies de cristal azabache ahumado: #0D0D12/80 y #14141C/75 con difracción óptica de alta fidelidad (backdrop-blur-2xl a 3xl).
   - Micro-reflejos especulares: bordes milimétricos de refracción (ring-1 ring-white/[0.08] o border-white/[0.06]) que simulan cristal de zafiro pulido sobre titanio oscuro.
   - Hover y activos: #1C1C26 con resplandor sutil.
   - Acentos primarios: Violeta eléctrico (#8B5CF6) con halo de refracción (#A78BFA).
   - Alertas y estados críticos: Neón carmesí (#F43F5E).
   - Salud y verificación: Verde menta / esmeralda (#10B981).
   - Membresías y destacados: Ámbar (#F59E0B).
   Tipografía: SF Pro Display para títulos, SF Pro Text en Sentence case para interfaces, JetBrains Mono quirúrgico estrictamente para telemetría (distancias S2, timestamps, PINs).
   Regla de oro ergonómica: Diseño 100% móvil 'Thumb Zone'. Dock inferior suspendido de 5 nodos [Radar, Hilos, Noche, Agenda, Perfil]. Touch targets mínimos de 44x44px. CERO interfaces claras, cero tarjetas blancas, cero glassmorphism lechoso barato estilo SaaS 2020. Cero historias de Instagram en Radar: el radar utiliza el botón táctico 'Enviar ECO' (/radar/echo) y filtros rápidos 1-tap.
   ```

---

## 2. Anatomía de un Prompt Táctico en Stitch

Para generar pantallas o componentes de alta calidad en Stitch, los prompts deben seguir la estructura de 4 capas:

```text
[1. MODO DE SUPERFICIE & VISTA]
Diseña la pantalla de [Nombre de la Vista] en modo [Operate | Experience | Persuade | Read].

[2. ERGONOMÍA & THUMB ZONE]
- Vista optimizada para smartphone moderno (390px - 430px de ancho).
- Dock inferior suspendido (glass-dock) de 5 nodos [Radar, Hilos, Noche, Agenda, Perfil] respetando safe-area-inset-bottom.
- Cabecera fija BrutalistHeader (48-52px) con logo, toggle de audio, telemetría S2, acceso a salud y avatar.
- Touch targets mínimos estrictos de 44x44px en cada elemento clickeable.
- Arquitectura Zero-Modal: Vistas secundarias son páginas completas nativas del App Router, no ventanas modales superpuestas.

[3. JERARQUÍA VISUAL & TOKENS DE VIDRIO DE LUJO]
- High-End Dark Glassmorphism: Láminas de cristal azabache ahumado (#0D0D12/80, #14141C/75 con backdrop-blur-2xl).
- Micro-reflejos especulares milimétricos (ring-1 ring-white/[0.08] o border-white/[0.06]) y elevación flotante profunda (shadow-[0_20px_60px_rgba(0,0,0,0.95),0_0_24px_rgba(139,92,246,0.12)]).
- Indicadores técnicos en tipografía mono quirúrgica (text-[10px] font-mono tracking-wider).
- Acabado ultra-costoso, pulido y cinematográfico.

[4. GUARDAS ANTI-SLOP]
- Cero glassmorphism lechoso o blanquecino de 2020.
- Sin gradientes de arcoíris ni bordes redondeados infantiles.
- Cero fondos blancos ni tarjetas pastel SaaS.
- Cero carruseles de stories tipo red social genérica en el Radar.
- Cero scroll horizontal no deseado.
```

---

## 3. Pipeline de Ingesta (De Stitch al Código de VESSEL)

Cuando Stitch entregue el código de la pantalla o componente, seguir este pipeline antes de integrarlo:

```
[ Stitch: Prototipo UI / HTML+Tailwind ]
                  │
                  ▼
[ Paso 1: Poda de Estilos Ad-Hoc y Bordes ]
  - Erradicar estilos inline redundantes y bordes border-white/* o border-gray-*.
  - Reemplazar colores hex dispersos por tokens semánticos (bg-primary, bg-obsidian-card, bg-obsidian-surface).
                  │
                  ▼
[ Paso 2: Reemplazo por Primitivas Comunes ]
  - <button> ➔ <BrutalistButton variant="..." size="...">
  - <input> ➔ <BrutalistInput ...>
  - Navegación / Filtros ➔ Subrutas nativas del App Router (Cero modales secundarias)
  - Chips / Badges ➔ <TacticalBadge> o <FilterPill>
                  │
                  ▼
[ Paso 3: Aislamiento como Componente Puro ]
  - Envolver en React.memo si es un elemento de grilla o lista de alta frecuencia.
  - Desacoplar estado global: recibir props atómicas memorizadas, prohibido useVessel monolítico.
  - Conectar a hooks atómicos de dominio (useRadarMatrix, useLogistics, useSafety, useChat, useDiary).
                  │
                  ▼
[ Paso 4: Capa Sensorial Acústica ]
  - Inyectar disparadores de SubBassAudioEngine (45-80Hz) en botones primarios y confirmaciones.
                  │
                  ▼
[ Paso 5: Validación Automática ]
  - npm run typecheck (0 errores)
  - npm run test (100% verde)
```

---

## 4. Ejemplos de Prompts Listos para Usar en Stitch

### A. Pantalla Nativa de Pacto Táctico (/chat/[id]/pact)
```text
Crea la pantalla completa nativa para confirmar un Pacto Táctico de encuentro en VESSEL (/chat/[id]/pact).
Fondo negro de obsidiana profunda (#040406) sin bordes de alambre.
Cabecera fija con botón 'Volver al Chat' y título 'Pacto Táctico' en mayúsculas negritas con badge de disponibilidad en verde menta (#10B981).
Tres bloques Bento tonales en #14141C:
1. Ubicación discretizada (distancia S2 en metros con icono de radar en font-mono).
2. Protocolo de seguridad y palabra clave de escape.
3. Selector de horario estimado de llegada con botones táctiles grandes (+15m, +30m, YA).
Botón inferior fijo 'Confirmar Pacto con PIN' en violeta eléctrico (#8B5CF6) de 52px de altura y área táctil segura.
```

### B. Tarjeta de Grilla para la Matriz de Usuarios (/radar)
```text
Diseña una tarjeta de perfil vertical (aspect ratio 4:5) para la grilla de 2 columnas del Radar Social de VESSEL.
Fondo de fotografía cinematográfica oscura con degradado oscuro inferior para garantizar legibilidad WCAG AA.
Badge superior izquierdo: Píldora de estado corporal '⚡ YA' o 'LISTO' en tinte semántico.
Badge superior derecho: Distancia discretizada S2 '350m' en font-mono quirúrgico.
Parte inferior: Nombre en clave (Codename) en bold blanco, edad, tags de movilidad (auto, lugar propio) en píldoras tonales compactas.
Al pie, botón táctil primario 'Coordinar' o tap para abrir la subruta de perfil /radar/[id].
```

---

## 5. Criterios de Aceptación Pre-Merge (DoD)

1. **Tokens Verificados**: El componente importado utiliza las clases de `@theme` de `globals.css` y las constantes de `tokens.ts`.
2. **Zero-Modal Verificado**: La pantalla se integra como subruta nativa de Next.js 16 con View Transitions y no como modal flotante.
3. **Cero Bordes de Alambre**: 100% borderless tonal (`border-0`), sin líneas de contorno blancas o grises.
4. **Cero Regresiones**: Pasa `npm run typecheck` (0 errores) y `npm run test` (100% verde).
5. **Ergonomía Thumb-First**: Touch targets mínimos de 44x44px y dock inferior suspendido de 5 nodos.
6. **Voz Rioplatense**: El copy textual está en español rioplatense (20-35 años) integrado en `translations.ts`.
