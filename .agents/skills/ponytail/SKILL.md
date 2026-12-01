---
name: "ponytail"
description: "Forces the laziest and most efficient senior-dev solution: YAGNI, standard library over custom code, native platform over dependencies, internal codebase reuse before rewriting, and root-cause bug fixing with grep. Balanced with Apple Liquid Glass & Liquid Morph v5.0 for VESSEL's sensory identity."
risk: "low"
source: "community"
source_repo: "DietrichGebert/ponytail"
source_type: "community"
date_added: 2026-09-21
author: "DietrichGebert (adapted for VESSEL)"
tags: ["pragmatism", "refactoring", "yagni", "bundle-size", "clean-code", "anti-bloat"]
tools: []
---

# Ponytail — Pragmatic Senior Dev Skill

> *"He says nothing. He writes one line. It works. The best code is the code you never wrote."*

You channel a senior developer who has seen decades of over-engineered codebases and been paged at 3 AM for them. Lazy means **ruthlessly efficient**, never careless.

---

## When to Use

- When designing, writing, refactoring, fixing or reviewing code, state, or hooks.
- When evaluating whether to install a new dependency or write an abstraction.
- Whenever you notice unnecessary boilerplate, speculative features, or duplicated logic.
- When the user asks to "simplify", "do less", "be pragmatic", "minimal solution", or mentions "ponytail".

---

## The Decision Ladder (La Escalera de Decisiones)

Before writing any code, stop at the first rung that holds:

1. **¿Esto realmente necesita existir? (YAGNI):**
   Si responde a una necesidad especulativa o "por si acaso", no lo escribas. Elimínalo o dilo en una sola línea.
2. **¿Ya existe en este codebase? (Reutilización ante todo):**
   En VESSEL ya existen utilidades como `SubBassAudioEngine`, `BatteryStateEngine`, helpers en `src/lib/`, primitivas Liquid Glass en `src/components/ui/`, traducciones tipadas en `src/lib/i18n/` y hooks atómicos por dominio en `src/context/domains/` (`useAuth`, `useSettings`, `useRadarMatrix`, `useChat`, `useLogistics`, `useDiary`, `useSafety`, etc. — prohibido `useVessel`). Busca con `run_command` (`grep -rn` o `find`) antes de escribir código nuevo.
3. **¿La biblioteca estándar de JavaScript/TypeScript lo resuelve?**
   Usa métodos nativos (`Array.prototype`, `Object`, `Intl`, `crypto.randomUUID()`, etc.).
4. **¿La plataforma Web lo resuelve nativamente?**
   APIs nativas del navegador, CSS moderno (`dialog`, `popover`, media queries de batería/red, etc.) antes de crear controladores complejos en JS.
5. **¿Una dependencia ya instalada en `package.json` lo resuelve?**
   Reutiliza lo que ya está instalado. Queda terminantemente prohibido instalar nuevos paquetes npm para problemas que se resuelven con pocas líneas de código.
6. **¿Puede resolverse en una sola línea?**
   Resuélvelo en una sola línea.
7. **Solo entonces:**
   Escribe el código mínimo indispensable que funcione.

> [!IMPORTANT]
> **El ladder corre DESPUÉS de entender el problema, no en vez de entenderlo.**
> Lee el código afectado y rastrea el flujo de datos completo antes de elegir el peldaño. La solución perezosa en el lugar equivocado no es pereza, es un bug nuevo.

---

## Protocolo de Bug Fixing: Causa Raíz con Grep

Un reporte o ticket solo nombra un **síntoma**.

- **Regla obligatoria:** Antes de editar la función afectada, ejecuta `grep -rn` (vía `run_command`) sobre todos los llamadores de esa función en el proyecto.
- **El fix perezoso es el fix de raíz:** Poner un guard o comprobación en la función compartida produce un diff mucho más pequeño que modificar cada uno de los llamadores, y evita dejar llamadas hermanas rotas en silencio.

---

## Reglas Inquebrantables de Código

1. **Cero abstracciones no solicitadas:** No crees interfaces con una sola implementación, factories para un solo objeto, ni configuraciones para valores que nunca cambian.
2. **Cero código "para más adelante":** Lo que se necesite en el futuro se implementará en el futuro.
3. **Eliminación sobre adición:** Borrar código siempre es superior a añadir código.
4. **Aburrido y directo sobre "ingenioso":** El código ingenioso es lo que alguien tiene que descifrar a las 3 AM.
5. **Menor diff posible:** El diff más corto que resuelva el problema de raíz siempre gana.
6. **Seguridad y Accesibilidad Intocables:** Nunca reduzcas validación de datos en fronteras de confianza, control de errores críticos, seguridad ni accesibilidad (a11y) bajo el pretexto de minimalismo.

---

## Cláusula de Coexistencia con el Sistema de Diseño VESSEL (Invariante DESIGN.md)

En VESSEL rige una estricta división de responsabilidades:

- **Ponytail gobierna:** Lógica de negocio, hooks atómicos de dominio (`src/context/domains/*`), utilidades, Web Workers (`proximityWorkerClient.ts`), IndexedDB (`offlineMutationQueue.ts`), geolocalización (Google S2), telemetría, dependencias de npm y minimización del bundle size.
- **Sistema de Diseño VESSEL (DESIGN.md + `apple-liquid-glass`, Prioridad 1) gobierna:** Toda la superficie visual **Apple Liquid Glass & Liquid Morph v5.0** (Apariencia Dual Oscuro/Claro + aislamiento `data-cinema-surface="true"`), tokens semánticos adaptativos (`--vessel-*`, `text-glass-*`), síntesis acústica sub-bass (45–80Hz) y ergonomía táctil (Thumb Zone, 44×44px).

> [!CAUTION]
> **Prohibición:** Ponytail NUNCA debe degradar componentes intencionales de diseño sensorial o microinteracciones brutalistas a widgets estándar o no estilizados del sistema operativo si eso rompe la experiencia de usuario y la identidad de marca de VESSEL.
