# Sistema VESSEL — Manual de Contexto & Vinculación Maestra (GEMINI.md)

Bienvenido al repositorio central de **VESSEL**. Este documento sirve como punto de anclaje maestro para la indexación contextual, reglas operativas y arquitectura del proyecto para modelos y agentes de IA.

---

## 📌 Vinculación de Reglas Globales, Guardas y Telemetría

- @.agents/rules/antigravity_global_rules.md — **Operating System, Reglas Globales y Estándares de Calidad de Gentle-AI (`trigger: always_on`)**.
- **Tríada de Rendimiento & Arquitectura Moderna 2026 (`trigger: always_on`)**: Mandato obligatorio en cada cambio: (1) Cero Context Hell (`useVessel` prohibido, hooks atómicos por dominio y componentes puros), (2) React Router v7 nativo Zero-Modal (`/radar`, `/chat`, `/nightlife`, `/diary`, `/account`, `/safety`, `/upgrade` con `View Transitions` nativas, deep-linking y cero modales secundarias), (3) Protección del Main Thread (Web Workers para cálculo geoespacial, mutaciones a IndexedDB y `<ResponsiveImage>` adaptativo sin proxy local).
- **Invariante de Versión & Despliegue en Main (`trigger: git_push_main`)**: Actualización obligatoria de versión en cada push a `main`, sincronización de Service Worker (`npm run version:sync`), purga de caché forzada en navegadores clientes y reflejo en el panel de Admin ("Versión & Despliegues").
- @DESIGN.md — **Sistema de Diseño Editorial Warmth v6.0 & Apple Liquid Glass (Dual Appearance — VESSEL 2026)**: Autoridad normativa obligatoria N°1 para diseño visual, física animada Liquid Morph (`GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`), Apariencia Dual (`Automático / system` por defecto resolviendo **Claro · Lino `#FAF7F2`** de día y **Oscuro · Terciopelo Espresso `#161311`** de noche con acento Terracota `#E05A47`, más aislamiento `data-cinema-surface="true"` en `#120F0E` para visores multimedia y HUDs fotográficos), micro-reflejos especulares `.interactive()` y jerarquía ergonómica (Thumb-First 44×44px, dock/rail base de 4 nodos `[Radar, Mensajes, Agenda, Perfil]` + `Noche` opcional vía flag).
- @.agents/skills/apple-liquid-glass/SKILL.md — **Apple Liquid Glass & Liquid Morph (iOS 26 → Web)**: Skill normativa con equivalencias SwiftUI/UIKit/WidgetKit a React 19 / Vite 8 / React Router v7 / Tailwind v4 / Framer Motion 14 / filtros SVG, arquitectura óptica de 3 capas, menús/dropdowns/drawers/modales Liquid Glass y checklist anti-patrones Dual-Theme.
- @.agents/skills/mde-ojitos/SKILL.md — **M3 Expressive & CSS-First Engineering (`mde-ojitos`)**: Reglas de física CSS-first vs springs de Framer Motion 14, tipografía `tabular-nums`, tokens semánticos y accesibilidad subordinada a `DESIGN.md` v6.0.
- @.agents/skills/ui-ux-pro-max/SKILL.md — **UI/UX Pro Max (On-Demand)**: Inteligencia de diseño y consultas puntuales de UX/accesibilidad (`search.py`) subordinadas a `DESIGN.md` y `apple-liquid-glass`.
- @.agents/skills/google-stitch/SKILL.md — **Google Stitch**: Prototipado e ideación AI (Google Labs) con tokens normativos de `DESIGN.md` v6.0, ergonomía Thumb-First y exportación a componentes puros de React 19 / Vite 8 / Tailwind v4.
- @.agents/skills/ponytail/SKILL.md — **Ponytail**: Skill de ingeniería senior pragmática (YAGNI, The Ladder, reutilización interna, cero dependencias infladas y corrección de causa raíz).
- @REGLAS_DE_NEGOCIO.md — **Reglas de Negocio y Producto**: Cuotas de cuentas Free/Premium, doble consentimiento, protocolo Anti-Ghost, desconexión gradual y salud preventiva.
- @HABILIDADES_Y_TELEMETRIA.md — **Habilidades, Telemetría y Experiencia Sensorial**: Mapeo acústico sub-bass (45-80Hz), eventos de ciclo de vida y telemetría de hardware.
- **Cadencia de Mantenimiento Periódico por Fases (`trigger: periodic_maintenance`)**: Ciclo de auditoría recurrente obligatorio estructurado en 5 fases: Fase 1 (Higiene, Poda & Tipos), Fase 2 (Sistema de Diseño, Ergonomía & Primitivas), Fase 3 (Vitest, Batería & Rendimiento), Fase 4 (Contexto Vivo & Engram) y Fase 5 (Versionado, Despliegue & Purga SW).

---

## 📚 Documentos de Contexto del Sistema

Los siguientes 9 documentos contienen el conocimiento arquitectónico, histórico, operativo y técnico de VESSEL:

1. @docs/contexto/arquitectura.md — **Arquitectura del Sistema**: Stack tecnológico (React 19, Vite 8, React Router v7, Tailwind CSS v4, Web Audio API, Google S2), capas de componentes, servicios i18n y hooks por dominio.
2. @docs/contexto/convenciones.md — **Convenciones de Código y Diseño**: Estándares de TypeScript, uniones discriminadas estrictas, tokens editoriales (`obsidian` `#161311`, `pearl` `#FAF7F2`, acento `#E05A47`) y reglas de i18n (`es`/`en`/`pt`).
3. @docs/contexto/decisiones.md — **Registro de Decisiones (ADR)**: Registro de decisiones fundacionales y del sprint activo (historial previo en `docs/contexto/historico/decisiones-historicas.md`).
4. @docs/contexto/glosario.md — **Glosario y Jerga de Dominio**: Definiciones de términos clave (*Body State, Rendezvous PIN, Double Consent, Facial Privacy, Date Diary, No Ghost Mode, Respect Karma Score, Soft-Block, Google S2 Geohashing*).
5. @docs/contexto/flujo-de-trabajo.md — **Flujo de Trabajo y Desarrollo**: Comandos de ejecución, ciclo de desarrollo para nuevas características, protocolo de pruebas y Definition of Done (DoD).
6. @docs/contexto/errores-conocidos.md — **Errores Conocidos y Mitigaciones**: Manejo de políticas de autoplay de audio, cuotas de álbumes, compatibilidad multiplataforma y caché/HMR de Vite.
7. @docs/contexto/registro-de-features.md — **Registro de Features, Entregas y Control de Estado (Sprint Activo)**: Bitácora del sprint actual con ID, fecha, % de avance y DoD (historial previo en `docs/contexto/historico/registro-de-features-historico.md`).
8. @docs/contexto/arquetipos.md — **Arquetipos de Usuario y Psicografía de Mercado**: 20 perfiles tácticos detallados para el lanzamiento inicial en Argentina (tecnologías, dispositivos, dolores, hooks funcionales y oportunidades de mejora).
9. @docs/contexto/vision-estrategica-2026.md — **Visión Estratégica & Manifiesto de Producto 2026**: Rediseño desde primeros principios (Orbe Háptico, Marea Viva, Matriz de Deseo Ciega, Pacto Táctico con PIN y Noche Viva).

---

## ⚡ Comandos Rápidos del Proyecto

```bash
# Desarrollo local (Servidor Vite dev en puerto 3001)
npm run dev

# Verificación de tipos en caliente (Seguro con dev server activo)
npm run typecheck

# Suite de pruebas unitarias y de integración (Vitest, 719 tests en 109 suites)
npm run test

# Análisis estático de código (ESLint 9)
npm run lint

# Validación completa previa a push (Version Sync + Tipos + Tests)
npm run validate

# Compilación y empaquetado para producción (dist/)
npm run build
```
