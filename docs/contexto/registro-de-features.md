# Registro de Features, Entregas y Control de Estado — Sistema VESSEL
*(Feature Ledger & Release Tracker — Sprint Activo)*

Este documento constituye la **fuente única de verdad (Single Source of Truth)** sobre las características, soluciones y refactors del **sprint activo**.

> [!NOTE]
> **Archivo Histórico Completo**: El inventario histórico íntegro con más de 178 entregas anteriores (BASE-001 a FEAT-178) está preservado en [registro-de-features-historico.md](./historico/registro-de-features-historico.md).

---

## 📌 Estándar Operativo de Registro (SOP)

Cada vez que se implemente una nueva característica o fix relevante en el sprint activo, agregar una entrada formal con:
- **ID y Fecha**
- **Tipo y Módulo**
- **Estado Actual y Descripción**
- **Componentes y Archivos Clave**
- **Criterios de Aceptación & Verificación (DoD)**

---

## 📊 Matriz Resumen del Sprint Activo

| **FEAT-247** | 2026-11-01 | `src/app/layout.tsx`, `src/app/globals.css`, `src/components/shell/AppShell.tsx`, `src/components/shell/SpatialAmbientCanvas.tsx`, `src/app/chat/[id]/page.tsx`, `src/app/chat/[id]/pact/page.tsx`, `src/app/chat/[id]/boundaries/page.tsx`, `src/components/chat/ChatHeader.tsx`, `src/components/chat/ChatMessageStream.tsx`, `src/components/chat/ChatQuickActionBar.tsx`, `src/components/chat/ChatInputBar.tsx`, `src/components/chat/DarkroomChatModal.tsx`, `src/components/chat/ChatMessageItem.tsx`, `src/components/chat/DarkroomListView.tsx`, `src/components/ui/LiquidGlassSlider.tsx`, `src/components/ui/LiquidGlassFilters.tsx`, `src/components/ui/TelemetryPill.tsx`, `src/components/ui/TacticalBadge.tsx`, `src/components/ui/design-system/TacticalBottomSheet.tsx`, `src/app/safety/page.tsx`, `src/app/radar/echo/page.tsx`, `src/app/radar/filters/page.tsx`, `src/app/nightlife/page.tsx`, `src/app/nightlife/[id]/page.tsx`, `src/components/nightlife/NightlifeSkeleton.tsx`, `src/components/matrix/ProfileCard.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/matrix/ProfileGridSkeleton.tsx`, `src/components/matrix/PlacesGrid.tsx`, `src/components/pulses/PulsesListSkeleton.tsx`, `src/components/profile/ProfileDetailModal.tsx`, `src/components/profile/PrivateVault.tsx`, `src/components/account/ProtocolView.tsx`, `src/components/account/AppSettingsSection.tsx`, `src/components/brand/BrutalistHeader.tsx`, `tests/unit/chat/DarkroomChatModal.test.tsx`, `tests/unit/ui/AtomicUiPrimitives.test.tsx` | Aplicación Integral del Roadmap de Adaptación Mobile & Estandarización Liquid Glass v5.2 + Blindaje de Header/Footer en `/chat/[id]`: (1) Fase 1: Blindaje de viewport en `/chat/[id]` (`AppShell` + `ChatRoomPage` + `DarkroomChatModal` en `h-[100dvh] max-h-[100dvh] min-h-0 overflow-hidden`, `ChatHeader` y `footer` unificado con `shrink-0`, eliminación de colisión `sticky + relative` y reemplazo de `scrollIntoView()` por `streamContainerRef.scrollTo()` confinado), corrección de clave Zero-FOUC (`vessel_app_settings_v1`) en `layout.tsx`, calibración exterior en Modo Claro (`--vessel-satin-card-bg: 0.84`, `--vessel-specular-rim: 0.11`) y paridad Dual-Theme en `/safety`, `/radar/echo`, `/radar/filters`, `/nightlife/[id]`, `PlacesGrid` y tickets/burbujas de `ChatMessageItem`; (2) Fase 2: Nueva primitiva `LiquidGlassSlider` (`>=44px` táctil), conversión de modales centrados (`KindClosure`, `isClearConfirmOpen`, `isPinVerifyModalOpen`, `Denunciar`/`Calificar` en `PlacesGrid`) a `TacticalBottomSheet`, teclado virtual sin re-renders (`--vessel-vv-h` vía `rAF`), swipe-back táctil desde borde izquierdo (`<=24px`) y `<GlassEffectUnion>` en `ProfileDetailModal`, y migración total `min-h-screen` -> `min-h-[100dvh]`; (3) Fase 3 & 4: Presupuesto de 1 shader `backdrop-filter` por `ProfileCard` (`cinema-satin-pill` + `TelemetryPill noBlur` + `contain-[layout_paint]`), consolidación de 3 auroras en 1 capa multi-radial en `SpatialAmbientCanvas`, `@utility liquid-glass-skeleton` estacionario (`ProfileGridSkeleton`, `PulsesListSkeleton`, `NightlifeSkeleton`), condensación sin reflow en `BrutalistHeader` con micro-cápsula offline/cola pendiente, `[content-visibility:auto]` en listas densas y validación con 117 suites / 755 tests en verde (100%) y 0 errores TypeScript | **100% Completado & Verificado** ✅ |
| **FEAT-246** | 2026-11-01 | `src/app/globals.css`, `src/app/layout.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`, `src/components/auth/BetaVipGateScreen.tsx`, `src/components/ui/StealthCard.tsx`, `src/components/ui/ScrollEdgeGlassMask.tsx`, `src/components/ui/GlassEffectUnion.tsx`, `src/components/ui/SegmentedTabGroup.tsx`, `src/components/ui/BrutalistModal.tsx`, `src/components/ui/design-system/TacticalBottomSheet.tsx`, `src/components/chat/ChatHeader.tsx`, `src/components/chat/ChatInputBar.tsx`, `src/components/chat/DarkroomListView.tsx`, `src/components/chat/DarkroomChatModal.tsx`, `src/components/chat/ChatMediaViewerModal.tsx`, `src/components/chat/BoundaryManagerModal.tsx`, `src/components/chat/PermanentCircleView.tsx`, `src/components/chat/PactsAndAgendaView.tsx`, `src/components/nightlife/NightlifeView.tsx`, `src/components/matrix/ProfileCard.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/matrix/ProfileGridSkeleton.tsx`, `src/components/matrix/PlacesGrid.tsx`, `src/components/radar/TideFeedView.tsx`, `src/components/pulses/PulsesListSkeleton.tsx`, `src/components/shell/SpatialAmbientCanvas.tsx`, `src/components/diary/DiaryScheduleSection.tsx`, `src/components/diary/DateDiaryView.tsx`, `src/components/account/AppSettingsSection.tsx`, `src/components/account/AlbumDetailModal.tsx`, `src/components/profile/QuickShareQrModal.tsx`, `src/components/admin/tabs/BetaManagementTab.tsx`, `src/components/admin/tabs/HotspotsManagementTab.tsx`, `tests/unit/ui/AppleLiquidGlassMorph.test.tsx` | Ejecución Integral del Roadmap Mobile-First & Maestría Liquid Glass (Fases 1 a 4): (1) Fase 1: Unificación de cascada CSS `@utility` en `globals.css` (eliminando duplicados descapados que pisaban tonos de `StealthCard`), registro de tokens huérfanos en `@theme`, bloque progresivo `@supports not (backdrop-filter)`, sincronización Zero-FOUC de `<meta name="theme-color">` y `<meta name="color-scheme">` en `layout.tsx`, y erradicación de fugas `1.04:1` en Modo Claro (`BetaVipGateScreen`, `error`, `not-found`, `DarkroomListView`, `PactsAndAgendaView`, `AppSettingsSection`); (2) Fase 2: Posicionamiento `absolute -z-10` en `ScrollEdgeGlassMask` y `material="satin"` en `GlassEffectUnion` (recuperando ~176px de viewport y bajando de 3 a 1 pase GPU de blur en `/chat/[id]`), guardia IME (`isComposing`) en `ChatInputBar`, offset sticky exacto en `DarkroomListView`, erradicación de auto-zoom iOS `<16px` en 7 inputs crudos, migración universal `vh` -> `dvh`, `accentClass` condicional en `SegmentedTabGroup` y flujo sin scroll anidado en `NightlifeView`; (3) Fase 3: Geometría concéntrica `20px -> 8px -> 12px -> 9px` con hit-slop `>=44x44px` y separación `gap-2` en `ProfileCard`, reubicación de chevrons verticales al pulgar derecho (`bottom-36`) + `liquid-glass-hud` en `TideFeedView`, y apertura GPU compositada sin `transition-all` en `TacticalBottomSheet`; (4) Fase 4: Reemplazo de 3 pases `filter: blur(96px)` en `SpatialAmbientCanvas` por gradientes radiales puros y keyframes `scale3d` + `opacity` (120fps), eliminación de fila fantasma de Stories (~100px CLS) en `ProfileGridSkeleton`, iconos vectoriales `lucide-react` en `ProfileGrid` y validación con 117 suites / 752 tests en verde y 0 errores TypeScript | **100% Completado & Verificado** ✅ |
| **FEAT-245** | 2026-10-31 | `src/components/matrix/ProfileGrid.tsx`, `src/components/radar/*`, `src/components/chat/*`, `src/app/chat/[id]/page.tsx`, `src/components/nightlife/*`, `src/app/nightlife/[id]/page.tsx`, `src/components/diary/*`, `src/components/profile/*`, `src/components/admin/*`, `src/components/pulses/*`, `src/components/account/*`, `src/components/auth/*`, `src/lib/version/systemVersion.ts`, `tests/unit/admin/systemVersionControl.test.ts`, `public/sw.js`, `package.json` | Auditoría UX/UI Integral & Rollout Completo Módulos 1 a 4 Apple Liquid Glass & Liquid Morph v5.1 (v2.16.0): (1) Módulo 1 (Shell & Radar): GlassEffectContainer en toolbar, LiquidMorphTransition en ECO y Filtros, erradicación de bordes de alambre en carruseles y banners; (2) Módulo 2 (Chat & Hilos): GlassEffectUnion en cluster multimedia, burbujas de chat liquid-glass-prominent y satin-surface-card border-0, headers satinados con gradientes reflectivos; (3) Módulo 3 (Noche & Agenda): GlassEffectUnion en acciones RSVP/Check-in, GlassEffectContainer con morph en filtros de planes, hero card de citas liquid-glass-prominent, bento KPIs satinados; (4) Módulo 4 (Perfil, Admin, Pulses, Auth, Account): Bento Hub con GlassEffectUnion en acciones y body state switcher, erradicación de bordes de alambre en tabs de ajustes y bio, modernización de los 11 paneles administrativos con LiquidGlassDropdown y liquid-glass-sheet, aislamiento cinema en bóvedas y visores; (5) QA & Lanzamiento: 117 suites y 748/748 tests pasando en Vitest (100% verde), 0 errores TypeScript, bump mayor v2.16.0 sincronizado con Service Worker y purga de caché forzada | **100% Completado & Verificado** ✅ |
| **FEAT-244** | 2026-10-31 | `DESIGN.md`, `.agents/skills/apple-liquid-glass/SKILL.md`, `.agents/rules/antigravity_global_rules.md`, `GEMINI.md`, `docs/contexto/arquitectura.md`, `docs/contexto/convenciones.md`, `docs/contexto/decisiones.md`, `src/types/vessel.ts`, `src/context/domains/SettingsContext.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/shell/SpatialAmbientCanvas.tsx`, `src/components/shell/AppShell.tsx`, `src/components/ui/*` (28 primitivas), `src/components/brand/BrutalistHeader.tsx`, `src/components/navigation/BrutalistNav.tsx`, `src/components/modals/*` (33 modales/sheets), `src/components/matrix/*`, `src/components/profile/*`, `src/components/chat/*`, `src/components/nightlife/*`, `src/components/diary/*`, `src/components/account/*`, `src/components/admin/*`, `src/app/**`, `tests/unit/ui/AppleLiquidGlassMorph.test.tsx`, `src/lib/version/systemVersion.ts`, `public/sw.js`, `package.json` | Despliegue Integral Apple iOS 26 Liquid Glass & Liquid Morph v5.0 — Opción A (Apariencia Dual + Aislamiento Cinema): (1) Fase 0: Skill normativa `.agents/skills/apple-liquid-glass/SKILL.md` v5.0, tokens en `DESIGN.md` y actualización de guardas en `GEMINI.md` y `antigravity_global_rules.md`; (2) Fase 1: Motor óptico de Apariencia Dual en `globals.css` (Oscuro obsidiana espacial por defecto, Claro alabastro perlado con cristal esmerilado y Automático según el sistema), `SpatialAmbientCanvas` adaptativo, script Zero-FOUC en `layout.tsx` y persistencia en `SettingsContext`; (3) Fase 2: Biblioteca completa de 28 primitivas (7 nuevas: LiquidGlassFilters, GlassEffectContainer, GlassEffectUnion, LiquidMorphTransition, ScrollEdgeGlassMask, LiquidGlassDropdown, LiquidGlassPopoverMenu + 21 refactorizadas); (4) Fase 3: Cromo global, menús contextuales y 33 modales/sheets elevados con `liquid-glass-sheet`, targets >=44x44px y aislamiento cinema; (5) Fase 4: Vistas nucleares de Radar y Chat (`ProfileCard`, `TideFeedView`, `DarkroomChatModal`, `ChatInputBar` con morph, `ProfileDetailModal`, `PrivateVault`); (6) Fase 5: Vistas nucleares de Perfil, Noche Viva, Agenda, Safety, Upgrade y Consola Admin (`StaffManagementTab`, `AuditLogsTab`, `MembershipsTab`, `KinksManagementTab` con `LiquidGlassDropdown`); (7) Fase 6: Suite Vitest `AppleLiquidGlassMorph.test.tsx` (14/14 tests pasando), validación integral con 116 suites y 744 tests en verde (100%), 0 errores de TypeScript (`npm run typecheck`), 0 warnings de linter (`npm run lint`), bump a `v2.15.0` sincronizado con Service Worker y purga forzada de caché | **100% Completado & Verificado** ✅ |
| **FEAT-243** | 2026-10-30 | `DESIGN.md`, `.agents/rules/antigravity_global_rules.md`, `docs/contexto/convenciones.md`, `docs/contexto/decisiones.md`, `src/app/globals.css`, `src/components/ui/design-system/tokens.ts`, `src/components/shell/AppShell.tsx`, `src/components/brand/BrutalistHeader.tsx`, `src/components/navigation/BrutalistNav.tsx`, `src/components/ui/SubrouteGlassHeader.tsx`, `src/components/ui/BrutalistButton.tsx`, `src/components/ui/SegmentedTabGroup.tsx`, `src/components/ui/SortSegmentedControl.tsx`, `src/components/ui/FilterPill.tsx`, `src/components/ui/StealthChoiceChip.tsx`, `src/components/ui/BrutalistInput.tsx`, `src/components/ui/BrutalistSelect.tsx`, `src/components/ui/BrutalistTextarea.tsx`, `src/components/ui/BrutalistSwitch.tsx`, `src/components/ui/TacticalSearchInput.tsx`, `src/components/ui/StealthCard.tsx`, `src/components/ui/SectionHeroHeader.tsx`, `src/components/ui/BrutalistModal.tsx`, `src/components/ui/design-system/TacticalBottomSheet.tsx`, `src/components/ui/StealthDrawer.tsx`, `src/components/ui/TacticalAvatar.tsx`, `src/components/ui/TacticalBadge.tsx`, `src/components/ui/TelemetryPill.tsx`, `src/components/ui/TacticalMenuItem.tsx`, `src/components/ui/TacticalMorphingLock.tsx`, `src/components/matrix/ProfileCard.tsx`, `src/components/profile/ProfileDetailModal.tsx`, `src/components/chat/ChatHeader.tsx`, `src/components/chat/ChatInputBar.tsx`, `src/components/chat/ChatQuickActionBar.tsx`, `src/components/chat/DarkroomListView.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/diary/DateDiaryView.tsx`, `src/app/radar/filters/page.tsx`, `src/app/nightlife/[id]/page.tsx`, `src/app/safety/page.tsx`, `src/app/account/photos/page.tsx`, `src/app/account/vibe/page.tsx`, `src/app/account/kinks/page.tsx`, `src/app/account/logistics/page.tsx`, `src/app/account/security/page.tsx`, `src/lib/version/systemVersion.ts`, `public/sw.js`, `package.json` | Upgrade UX/UI Apple Liquid Glass & Obsidian Sapphire v4.0 — Despliegue Integral Fases 0 a 5 Completado (v2.14.0): (1) Fase 0: Motor óptico de 3 capas en `globals.css` (Capa 0 Lienzo `#060608`, Capa 1 Superficies Satinadas, Capa 2 Cromo Flotante), `VESSEL_TOKENS` v4.0 concéntricos y degradación inteligente por batería crítica `<= 15%` y `prefers-reduced-transparency`; (2) Fase 1: `BrutalistHeader` como cápsula flotante `liquid-glass-chrome` (`z-[45]`) con condensación por scroll, cluster concéntrico `[ Audio · Escudo · QR ]` de 44×44px y avatar táctil móvil (Opción A); `BrutalistNav` (5 nodos, lente activa concéntrica de resorte `28px -> 22px` con `liquid-glass-lens-violet`, gemas especulares sin loop de CPU); y creación de primitiva canónica `SubrouteGlassHeader`; (3) Fase 2: 10 controles interactivos y formularios optimizados sin parpadeo (Capa 1 `satin-well-input` sin nested backdrop-filter a 120 FPS), caústicas directas, WAI-ARIA en tabs/radios, offset focus rings y `hitSlopY` para toque vertical de 44px; (4) Fase 3: Superficies y overlays `liquid-glass-sheet` con headers/footers difractivos sticky, corrección del hueco de 80px en `variant="embedded"`, `StealthCard` con `tone="glass"`, `TacticalBadge` con prop `glass`, `TelemetryPill` en `liquid-glass-hud` con i18n, `TacticalMenuItem` con variante destructiva, `TacticalMorphingLock` con labels localizados y `StealthDrawer` con animaciones direccionales GPU; (5) Fase 4: Armonización de vistas completas (`ProfileCard` con geometría concéntrica `rounded-[14px]` HUD y `rounded-[10px]` en botones con iconos vectoriales; `ProfileDetailModal` con header/footer Liquid Glass con caústicas especulares; `ChatHeader`, `ChatInputBar` y `ChatQuickActionBar` elevados; `DarkroomListView` con filas satinadas y anillos especulares; `ProfileGrid` con botones ECO y Filtros en `rounded-[14px]`; `DateDiaryView` con HUD Liquid Glass y Sentence case en CTAs; e integración de `SubrouteGlassHeader` en `/radar/filters`, `/nightlife/[id]`, `/safety`, y todas las subrutas de `/account/*`: `photos`, `vibe`, `kinks`, `logistics`, `security`, `settings`); (6) Fase 5: QA integral con 114 suites y 720 tests en Vitest pasando al 100%, 0 errores de TypeScript (`npm run typecheck`), versión mayor v2.14.0 sincronizada con Service Worker (`public/sw.js`) y `package.json` | **100% Completado & Verificado** ✅ |
| **FEAT-242** | 2026-10-28 | `src/app/radar/echo/page.tsx`, `src/app/radar/travel/page.tsx`, `src/app/radar/en-route/page.tsx`, `src/app/radar/places/new/page.tsx`, `src/app/chat/[id]/pact/page.tsx`, `src/app/chat/[id]/boundaries/page.tsx`, `src/app/chat/[id]/en-route/page.tsx`, `src/app/account/verify/page.tsx`, `src/app/auth/page.tsx`, `src/app/onboarding/intent/page.tsx`, `src/app/diary/exposure/page.tsx`, `src/app/diary/backup/page.tsx`, `src/app/diary/wrapped/page.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/chat/DarkroomChatModal.tsx`, `src/components/diary/DateDiaryView.tsx`, `src/components/radar/ProposePlaceForm.tsx`, `src/lib/version/systemVersion.ts`, `public/sw.js`, `package.json` | Reintegración de "Enviar ECO" en Radar & Erradicación Total de Modales Secundarias (v2.13.0): (1) Indicador reactivo y botón de emisión de ECO en la barra superior de Radar (`ProfileGrid.tsx`) con telemetría en tiempo real y subruta `/radar/echo`; (2) Erradicación del 100% de las 16 ventanas modales secundarias mediante 12 subrutas nativas de Next.js 16 App Router con View Transitions e historial nativo (`/chat/[id]/pact`, `/chat/[id]/boundaries`, `/chat/[id]/en-route`, `/radar/travel`, `/radar/places/new`, `/account/verify`, `/auth`, `/onboarding/intent`, `/diary/exposure`, `/diary/backup`, `/diary/wrapped`) y 4 hojas tácticas transaccionales efímeras; (3) Lanzamiento mayor v2.13.0 sincronizado con Service Worker y changelog; (4) Suite completa de 111 archivos de tests (699/699 tests en verde) y 0 errores de TypeScript (`npm run typecheck`) | **100%** ✅ |
| **FEAT-241** | 2026-10-28 | `src/components/brand/BrutalistHeader.tsx`, `src/lib/version/systemVersion.ts`, `public/sw.js`, `package.json`, `tests/unit/ui/BrutalistHeader.test.tsx`, `tests/unit/admin/systemVersionControl.test.ts` | Arquitectura Zero-Modal — Fases 5 & 6 (Colapso del Header 48px, Validación Integral & Bump Mayor v2.11.0): (1) Colapso y refactor de `BrutalistHeader.tsx` eliminando el menú táctico desplegable de 700 líneas; implementación de una barra limpia de 48px con logo VESSEL, toggle rápido de audio sub-bass (mute/unmute), acceso directo a `/safety`, acceso a `/account/qr` y cápsula de usuario vinculada a `/account`; (2) Píldoras centrales dinámicas para punto de encuentro activo (PIN bilateral) y sesión de reducción de daños; (3) Lanzamiento mayor v2.11.0 con sincronización PWA (`public/sw.js` y `package.json`) y changelog oficial; (4) Suite completa de 111 archivos de test (705/705 tests en verde) y 0 errores de TypeScript (`npm run typecheck`) | **100%** ✅ |
| **FEAT-240** | 2026-10-28 | `src/app/safety/page.tsx`, `src/app/diary/page.tsx`, `src/app/diary/new/page.tsx`, `src/app/diary/[id]/page.tsx`, `src/app/nightlife/[id]/page.tsx`, `src/components/shell/AppShell.tsx`, `src/components/modals/ModalHost.tsx`, `src/components/brand/BrutalistHeader.tsx`, `src/components/nightlife/NightlifeView.tsx`, `tests/unit/routes/Phase4ZeroModal.test.tsx` | Arquitectura Zero-Modal — Fase 4 (Noche Viva, Bitácora Táctica & Reducción de Daños): (1) Creación de ruta nativa `/safety` para Reducción de Daños y Emergencias (hidratación con alarma 45m, registro confidencial de dosis, posición lateral PLS, amparo legal y botón de emergencia 107/911); (2) Restauración completa de `/diary` conectando `DateDiaryView` canónico; (3) Creación de sub-rutas inmersivas `/diary/new` (registro de citas) y `/diary/[id]` (dossier confidencial del amante); (4) Creación de sub-ruta `/nightlife/[id]` para inspección de eventos y boliches con toggle de RSVP, check-in y visualización de comunidad asistente; (5) Blindaje en `AppShell` (`isImmersiveSubroute`) y `ModalHost` previniendo colisiones de overlays; (6) 111 suites de pruebas unitarias (706/706 tests) al 100% en verde y 0 errores de TypeScript (`npm run typecheck`) | **100%** ✅ |
| **FEAT-239** | 2026-10-28 | `src/app/account/*`, `src/components/account/ProtocolView.tsx`, `tests/unit/routes/Phase3ZeroModal.test.tsx`, `tests/unit/ui/ProtocolView.test.tsx` | Arquitectura Zero-Modal — Fase 3 (Centro de Identidad y Ajustes en Subrutas `/account/*`): (1) Migración completa de los 7 módulos del perfil a rutas dedicadas: `/account/photos` (UserAlbumManager), `/account/vibe` (BioTab), `/account/kinks` (KinksTab), `/account/logistics` (LogisticsTab), `/account/security` (BoundariesTab + ReputationTab), `/account/settings` (AppSettingsSection) y `/account/qr` (QuickShareQrModal); (2) Bento Hub modular en `ProtocolView` conectado directamente a estas subrutas mediante `router.push()` con preservación del historial nativo y transiciones de vista; (3) Actualización de la suite de pruebas unitarias con nueva suite de rutas y alineación de `ProtocolView.test.tsx`; (4) 110 suites (700/700 tests) al 100% en verde y 0 errores de TypeScript (`npm run typecheck`) | **100%** ✅ |
| **FEAT-238** | 2026-10-28 | `src/types/vessel.ts`, `src/components/navigation/BrutalistNav.tsx`, `src/app/nightlife/page.tsx`, `src/components/nightlife/NightlifeView.tsx`, `src/app/radar/filters/page.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/shell/AppShell.tsx`, `tests/unit/routes/Phase2ZeroModal.test.tsx`, `tests/unit/ui/BrutalistNav.test.tsx` | Arquitectura Zero-Modal — Fase 2 (Navegación 5 Nodos & Filtros de Radar en Ruta Dedicada): (1) Expansión canónica de la barra inferior a 5 nodos ergonómicos (`[ Radar, Noche, Señal, Hilos, Perfil ]`) garantizando áreas táctiles >=48×54px; (2) Creación de ruta nativa `/nightlife` conectando la vista de pulso barrial, planes espontáneos y circuito queer; (3) Creación de pantalla completa dedicada para filtros en `/radar/filters`, erradicando el bottom sheet modal de filtrado; (4) Vinculación directa desde el botón "Filtros" de `ProfileGrid` hacia `/radar/filters` con View Transitions; (5) Suite de pruebas unitarias actualizada: 109 suites (693/693 tests) al 100% en verde y 0 errores de TypeScript (`npm run typecheck`) | **100%** ✅ |
| **FEAT-237** | 2026-10-28 | `src/app/radar/[id]/page.tsx`, `src/app/chat/[id]/page.tsx`, `src/app/radar/page.tsx`, `src/app/chat/page.tsx`, `src/app/pulses/page.tsx`, `src/app/diary/page.tsx`, `src/components/shell/AppShell.tsx`, `src/components/modals/ModalHost.tsx`, `tests/unit/routes/ZeroModalRoutes.test.tsx` | Arquitectura Zero-Modal — Fase 1 (Rutas Dinámicas de Alta Frecuencia): (1) Creación de ruta nativa `/radar/[id]` para la Ficha de Perfil con View Transitions, historial de navegación intacto y soporte de deep-linking directo; (2) Creación de ruta nativa `/chat/[id]` para la Sala de Conversación Darkroom a pantalla completa; (3) Migración de navegación en `RadarPage`, `ChatPage`, `PulsesPage` y `DiaryPage` mediante `router.push()` con `safeStartViewTransition`; (4) Blindaje en `AppShell` para omitir cabecera global y barra inferior en sub-rutas inmersivas (`isImmersiveSubroute`), entregando 100% del viewport; (5) Desacople en `ModalHost` previniendo colisiones de overlays en rutas dedicadas; (6) 0 errores de TypeScript (`npm run typecheck`) y 108 suites (690/690 tests) al 100% en verde | **100%** ✅ |
| **FEAT-236** | 2026-10-28 | `src/lib/firebase/seedService.ts`, `src/context/domains/*`, `src/lib/storage/localStorageSync.ts`, `src/components/admin/*`, `src/components/subscription/UnlimitedPaywallModal.tsx`, `src/components/auth/BetaVipGateScreen.tsx`, `tests/*` | Erradicación Total de "Modo Prueba" y Unificación del Runtime en Firestore Real-Time: (1) Eliminada la bifurcación paralela de la app (appMode 'test' vs 'real') y unificada en un solo runtime conectado siempre a Firestore; (2) Construido el Seed Engine (`seedService.ts`) para sembrar y purgar datos demo ({ isDemo: true }) en base de datos desde la consola de Admin; (3) Unificados contextos de dominio (RadarMatrix, Auth, Logistics, Diary, Settings, Signal, Eco) y almacenamiento local sin prefijos 'test_'/'real_'; (4) Erradicados modales y bypasses de prueba (eliminado `AppModeModal.tsx`, depurado `BetaVipGateScreen.tsx` y eliminados bypasses de $0 en paywall); (5) Suite completa validada: 0 errores de TypeScript, 0 advertencias/errores de linter, y 107 suites (691/691 tests) al 100% en verde en Vitest | **100%** ✅ |
| **FEAT-235** | 2026-10-24 | `src/components/admin/`, `src/components/chat/`, `src/components/pact/`, `src/components/profile/`, `src/components/matrix/`, `src/components/ui/` | Estandarización Universal Obsidian Stealth Craft (Batches 1 a 5 Completados al 100%): (1) Migración exhaustiva de 5 lotes arquitectónicos a primitivas canónicas (`BrutalistButton`, `StealthCard`, `StealthChoiceChip`, `StealthDrawer`, `BrutalistSwitch`); (2) Erradicación absoluta de botones HTML `<button>` crudos y wireframe borders (`border-white/*` > 4%) en toda la app y consola Admin; (3) Incorporado encadenamiento opcional defensivo en `BrutalistButton` para audio resiliente; (4) Verificación con 0 errores de TypeScript (`npm run typecheck`) y 107 suites (688/688 tests) al 100% en verde en Vitest | **100%** ✅ |

---

## 📝 Detalle de Entregas del Sprint Activo

### [FEAT-245] · [2026-10-31] Auditoría UX/UI Integral & Rollout Completo Módulos 1 a 4 Apple Liquid Glass & Liquid Morph v5.1 (v2.16.0)
- **Tipo**: `UX/UI System Audit & Complete Refactor (P0)`, `Apple iOS 26 Liquid Glass & Liquid Morph Rollout (P0)`, `Universal Wireframe Border Eradication (P0)`, `Release & Service Worker Sync (P0)`
- **Módulo / Eje**: Módulos 1 a 4 (Shell/Radar, Chat/Hilos, Noche/Agenda, Perfil/Admin/Pulses/Auth/Account)
- **Estado Actual**: `100% — Auditoría y Rollout de 4 Módulos Completado & Verificado (117 Suites / 748 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Módulo 1 — Shell & Radar**:
     - `src/components/matrix/ProfileGrid.tsx`: Envoltorio `<GlassEffectContainer namespace="radar-toolbar">` con `<LiquidMorphTransition>` en los botones de "Enviar ECO" y "Filtros".
     - `src/components/radar/ProposePlaceForm.tsx`, `TideStoriesCarousel.tsx`, `EnRouteBanner.tsx`: Reemplazo de fondos opacos y bordes de alambre por `satin-surface-card border-0` y `border-glass-rim`.
  2. **Módulo 2 — Chat & Hilos**:
     - `src/components/chat/ChatInputBar.tsx`: Envoltorio molecular `<GlassEffectUnion unionId="chat-media-cluster" shape="control">` para el cluster de adjuntos, audio y cámara.
     - `src/components/chat/ChatMessageStream.tsx` & `ChatMessageItem.tsx`: Lienzo translúcido reflectivo de fondo; mensajes salientes elevados a `liquid-glass-prominent` y entrantes a `satin-surface-card border-0`.
     - `PulsesHorizontalRail.tsx`, `BoundaryManagerModal.tsx`, `EncounterContextBar.tsx`, `ChatHeader.tsx`, `DarkroomListView.tsx`, `src/app/chat/[id]/page.tsx`: Reemplazo sistemático de bordes `border-white/[0.04]` por `border-glass-rim` y fondos adaptativos `bg-glass-canvas`.
  3. **Módulo 3 — Noche & Agenda**:
     - `src/components/nightlife/EventDetailModal.tsx`: Fusión molecular `<GlassEffectUnion>` para los controles táctiles de RSVP y Check-in con micro-reflejos especulares.
     - `src/components/nightlife/UserPlansFeed.tsx`: `<GlassEffectContainer namespace="nightlife-plan-filters">` con `<LiquidMorphTransition>` en el selector segmentado de categorías.
     - `CityPulseHeatMap.tsx`, `src/app/nightlife/[id]/page.tsx`: Conversión a `satin-well-input` y `satin-surface-card` respetando Apariencia Dual.
     - `src/components/diary/DateDiaryView.tsx`: Próxima cita destacada elevada a `liquid-glass-prominent`, riel de pactos y amantes vinculados con `<GlassEffectUnion>`, bento de química y lovers cards elevados a `satin-surface-card border-0`.
     - `DiaryEntryCard.tsx`, `DiaryScheduleSection.tsx`, `DiaryHealthSection.tsx`, `DiaryLoversVaultSection.tsx`, `DiaryInsights.tsx`: Erradicación de wireframe borders y actualización tonal a la jerarquía de 3 capas.
  4. **Módulo 4 — Perfil, Admin, Pulses, Auth & Account**:
     - `src/components/profile/MyProfileBentoHub.tsx`: Identidad satinada, acciones rápidas (preview/QR) y selector de body state con `<GlassEffectUnion>` fluida. Bento cards 1 a 4 con `satin-surface-card border-0`.
     - `src/components/profile/ProfileDetailModal.tsx`: Modernización de todas las tarjetas (bio, energía, intenciones, límites, morbos y hospedaje) con `satin-surface-card`.
     - `src/components/profile/PrivateVault.tsx`: Aislamiento `data-cinema-surface="true"` en visor DRM y fondo `satin-surface-card border-0`.
     - Consola de Administración (`src/components/admin/tabs/*`): `SystemVersionTab.tsx`, `StaffManagementTab.tsx`, `BetaManagementTab.tsx`, `HotspotsManagementTab.tsx`, `AuditLogsTab.tsx`, `DashboardOverviewTab.tsx`, `MembershipsTab.tsx`, `KinksManagementTab.tsx`, `ModerationTab.tsx`, `UserManagementTab.tsx`, `AdminAuthGuard.tsx`, `AdminNav.tsx`, `AdminHeader.tsx`: Erradicación total de `bg-obsidian-surface` y bordes de alambre en favor de `satin-surface-card border-0`, `satin-well-input`, modales en `liquid-glass-sheet` y selectores nativos con `LiquidGlassDropdown`.
     - `src/components/pulses/PulsesView.tsx` & `PulsesListSkeleton.tsx`: Elevación a `bg-glass-canvas`, `satin-surface-card border-0` y `border-glass-rim`.
     - `src/components/account/tabs/BioTab.tsx` & `AppSettingsSection.tsx`: Limpieza de 5 separadores legacy `border-white/[0.04]`.
     - `src/components/auth/IdentityVerificationModal.tsx` & `BetaVipGateScreen.tsx`: Modernización de fondos y estados de escaneo a `satin-surface-card` y `bg-glass-canvas`.
  5. **QA Integral, Pruebas Unitarias y Release v2.16.0**:
     - 117 archivos de suite de pruebas ejecutados con Vitest: 748/748 tests pasando al 100% en verde.
     - 0 errores de TypeScript (`npm run typecheck`).
     - Incremento de versión canónica a `v2.16.0` en `src/lib/version/systemVersion.ts`, sincronizada con `public/sw.js` y `package.json` vía `npm run version:sync`.

### [FEAT-244] · [2026-10-31] Despliegue Integral Apple iOS 26 Liquid Glass & Liquid Morph v5.0 — Opción A (v2.15.0)
- **Tipo**: `Design System Architecture (P0)`, `Apple iOS 26 Liquid Glass & Liquid Morph (P0)`, `Dual Appearance & Cinema Isolation (P0)`, `Universal Component & Route Overhaul (P0)`
- **Módulo / Eje**: `DESIGN.md`, `.agents/skills/apple-liquid-glass/SKILL.md`, `src/app/globals.css`, `src/types/vessel.ts`, `src/context/domains/SettingsContext.tsx`, `src/components/ui/*` (28 primitivas), `src/components/brand/BrutalistHeader.tsx`, `src/components/navigation/BrutalistNav.tsx`, `src/components/modals/*` (33 modales/sheets), `src/components/matrix/*`, `src/components/chat/*`, `src/components/nightlife/*`, `src/components/diary/*`, `src/components/account/*`, `src/components/admin/*`, `src/app/**`, `tests/unit/ui/AppleLiquidGlassMorph.test.tsx`, `src/lib/version/systemVersion.ts`
- **Estado Actual**: `100% — Despliegue Integral Fases 0 a 6 Completado & Verificado (116 Suites / 744 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 0 (Skill Normativa, Reglas & Docs Vivos)**:
     - Creación de `.agents/skills/apple-liquid-glass/SKILL.md` (v5.0): especificación técnica exhaustiva con equivalencias SwiftUI/UIKit/WidgetKit a Web (React 19 / Tailwind v4 / Framer Motion 13 / SVG filters), arquitectura óptica de 3 capas, física Liquid Morph y checklist anti-patrones.
     - Actualización de `DESIGN.md` (v5.0), `GEMINI.md`, `.agents/rules/antigravity_global_rules.md`, `docs/contexto/arquitectura.md`, `docs/contexto/convenciones.md` y registro del ADR-164 en `docs/contexto/decisiones.md`.
  2. **Fase 1 (Motor Óptico de Apariencia Dual & Persistencia de Tema)**:
     - Tipos `GlassAppearanceMode` (`"dark" | "light" | "system"`) y `ResolvedGlassTheme` (`"dark" | "light"`) en `src/types/vessel.ts`.
     - Script inline Zero-FOUC en `src/app/layout.tsx` con meta tags adaptativos `theme-color` y `color-scheme`.
     - Tokens de color CSS adaptativos en `src/app/globals.css` bajo `:root` (`dark` por defecto: `#060608` obsidiana espacial + cristal azabache ahumado), `html[data-glass-theme="light"]` (`#F2F4F8` alabastro perlado + cristal esmerilado luminoso + tinta grafito `#0F111A`) y aislamiento cinema `[data-cinema-surface="true"]`.
     - `SpatialAmbientCanvas.tsx` con auroras espaciales adaptativas (violeta/azul oscuro vs perla suave claro).
     - Persistencia reactiva en `SettingsContext.tsx` con sincronización `matchMedia` (`prefers-color-scheme`) y `storage` event.
  3. **Fase 2 (Biblioteca Completa de 28 Primitivas en `src/components/ui/`)**:
     - 7 Nuevas Primitivas: `LiquidGlassFilters` (filtros SVG dinámicos), `GlassEffectContainer` (contexto óptico), `GlassEffectUnion` (fusión molecular de controles), `LiquidMorphTransition` (interpolación de geometría fluida con física droplet spring), `ScrollEdgeGlassMask` (máscaras de desvanecimiento por gradiente), `LiquidGlassDropdown` (selector flotante accesible con teclado y portal) y `LiquidGlassPopoverMenu` (menú contextual).
     - Refactorización de 21 primitivas existentes (`BrutalistButton`, `BrutalistHeader`, `BrutalistNav`, `BrutalistModal`, `BrutalistSelect`, `BrutalistSwitch`, `BrutalistTextarea`, `SubrouteGlassHeader`, `TacticalBottomSheet`, `TacticalAvatar`, `TacticalBadge`, `TacticalMenuItem`, `TacticalMorphingLock`, `SegmentedTabGroup`, `SortSegmentedControl`, `FilterPill`, `StealthChoiceChip`, `StealthCard`, `StealthDrawer`, `TelemetryPill`, `SectionHeroHeader`) incorporando micro-reflejos especulares `.interactive()`, tokens concéntricos y targets mínimos de 44×44px.
  4. **Fase 3 (Cromo Global, Menús/Drawers & 33 Modales/Sheets)**:
     - Actualización del dock flotante suspendido de 5 nodos con `GlassEffectContainer` y lente líquida `liquid-glass-lens-violet`.
     - Elevación de las 33 modales y hojas tácticas con `liquid-glass-sheet`, contención en viewport `max-height: min(88dvh, ...)`, headers/footers sticky y cierre accesible de 44×44px.
     - Aislamiento cinema `data-cinema-surface="true"` en visores multimedia fullscreen (`ChatMediaViewerModal`, `AlbumDetailModal`, `LivenessVerificationModal`, `VesselWrappedModal`).
  5. **Fase 4 (Vistas Nucleares: Radar & Chat/Hilos)**:
     - `/radar/*`: `ProfileCard` (HUD concéntrico con `data-cinema-surface="true"` para contraste fotográfico en ambos temas), `ProfileGrid`, `TideFeedView` (Marea Viva con aura y Voice Vibe), `PlacesGrid`, `MatrixUnlimitedPromoCard`, `EnRouteBanner`, `UpcomingEncounterBanner`, `EcoCardInline`, `ProfileGlanceHero`, `ProfileDetailModal`, `PrivateVault` (bóveda privada con countdown y lightbox cinema).
     - `/chat/*`: `DarkroomChatModal` (header satinado, mensajes en burbujas con gradiente adaptativo y `ChatInputBar` con morph fluido entre texto y grabador de voz mediante `LiquidMorphTransition`), `ChatHeader`, `ChatMessageItem`, `ChatVoiceMessageBubble`, `PreFlightCard`, `PactBannerHeader` y `DarkroomListView`.
  6. **Fase 5 (Vistas Nucleares: Perfil, Noche, Agenda, Safety, Upgrade & Admin)**:
     - `/account/*`: `AppSettingsSection` con selector segmentado de 3 pestañas (Oscuro 🌙, Claro ☀️, Automático 💻) y tarjetas preview interactivas; `ProtocolView` con bento hub y hero fotográfico cinema; `UserAlbumManager` con cuotas adaptativas; `LocationPrivacySection`; `IdentityVerificationCard`; `PendingTestimonialsManager`; pestañas `BoundariesTab`, `ReputationTab`, `LogisticsTab`, `KinksTab`, `BioTab`, y las 8 subrutas de `/account/*` con raíces transparentes.
     - `/nightlife/*`: `NightlifeView`, `UserPlansFeed`, `EventDetailModal` (portada cinema) y `CityPulseHeatMap` con tipografía adaptativa.
     - `/diary/*`: `DateDiaryView`, `DiaryInsights` (bento KPIs y desglose de satisfacción con `satin-surface-card` y `satin-well-input`), `DoxyPepTrackerCard` y subrutas `/diary/*`.
     - `/safety`: Reducción de daños, hidratación y emergencias con tarjetas tácticas y salida rápida panic exit.
     - `/upgrade`: `UnlimitedPaywallModal` embebido en layout sin modal secundaria.
     - `/admin`: Consola completa con reemplazo de los 6 `<select>` nativos por `LiquidGlassDropdown` en `StaffManagementTab`, `AuditLogsTab`, `MembershipsTab` y `KinksManagementTab`, y navegación de módulos con `GlassEffectContainer`.
  7. **Fase 6 (Validación Integral, Suite Vitest & Version Bump v2.15.0)**:
     - Suite automatizada `tests/unit/ui/AppleLiquidGlassMorph.test.tsx` con 14 pruebas pasando al 100% (Dual Appearance, Aislamiento Cinema, Primitivas Morph, Accesibilidad por Teclado en Dropdowns y Batería Crítica).
     - Ejecución de `npm run validate` exitosa: 116 suites y 744 tests pasando (100% en verde).
     - 0 errores en TypeScript (`npm run typecheck`) y 0 advertencias/errores en linter (`npm run lint`).
     - Incremento de versión oficial a `v2.15.0` en `src/lib/version/systemVersion.ts`, sincronizado automáticamente con Service Worker (`public/sw.js`) y `package.json` vía `npm run version:sync`.

### [FEAT-243] · [2026-10-30] Upgrade UX/UI Apple Liquid Glass & Obsidian Sapphire v4.0 (v2.14.0)
- **Tipo**: `Design System Architecture (P0)`, `Modern Stealth Luxury & Liquid Glass (P0)`, `Component Library Overhaul (P0)`
- **Módulo / Eje**: `DESIGN.md`, `src/app/globals.css`, `src/components/ui/*`, `src/components/brand/BrutalistHeader.tsx`, `src/components/navigation/BrutalistNav.tsx`, `src/components/matrix/ProfileCard.tsx`, `src/components/profile/ProfileDetailModal.tsx`, `src/components/chat/*`, `src/app/*`, `src/lib/version/systemVersion.ts`
- **Estado Actual**: `100% — Despliegue Integral Fases 0 a 5 Completado & Verificado (720/720 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 0 (Motor Óptico & Tokens v4.0)**:
     - Jerarquía óptica de 3 capas en `src/app/globals.css`: Capa 0 Lienzo (`#060608`), Capa 1 Superficies Satinadas (`satin-surface-card`, `satin-well-input`) y Capa 2 Cromo Flotante (`liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-hud`, `liquid-glass-pill`, `liquid-glass-lens`, `liquid-glass-lens-violet`).
     - Degradación inteligente automática: `@media (prefers-reduced-transparency: reduce)` y selector `[data-battery-critical="true"]` en `AppShell.tsx` (batería <= 15% desconectada) que conmuta a satén opaco de alto contraste eliminando el costo de GPU a 120 FPS.
     - Tokens semánticos de elevación y z-index monotónico en `src/components/ui/design-system/tokens.ts`.
  2. **Fase 1 (Cromo Global Flotante & Navegación)**:
     - `BrutalistHeader.tsx`: Cápsula flotante suspendida `liquid-glass-chrome` (`z-[45]`) con condensación real por scroll (`isCompact`), cluster concéntrico `[ Audio · Escudo · QR ]` de 44×44px, píldoras dinámicas para PIN/seguridad, y anillo táctil de avatar en móvil (Opción A).
     - `BrutalistNav.tsx`: Dock inferior suspendido de 5 nodos (`rounded-[28px] p-1.5`) con lente activa deslizante concéntrica (`rounded-[22px]` con `liquid-glass-lens-violet`) y gemas especulares sin loop parásito de CPU.
     - `SubrouteGlassHeader.tsx`: Barra canónica adhesiva de cristal azabache ahumado para subrutas con navegación de 44×44px y audio háptico SubBass.
  3. **Fase 2 (Controles Interactivos & Formularios)**:
     - 10 controles interactivos y de formulario (`BrutalistButton`, `SegmentedTabGroup`, `SortSegmentedControl`, `FilterPill`, `StealthChoiceChip`, `BrutalistInput`, `BrutalistSelect`, `BrutalistTextarea`, `BrutalistSwitch`, `TacticalSearchInput`) elevados a Capa 1 `satin-well-input` sin anidar `backdrop-filter` para erradicar el parpadeo en WebKit/Safari.
     - Soporte completo de navegación por teclado WAI-ARIA, caústicas directas y `hitSlopY` para toque vertical de 44px.
  4. **Fase 3 (Superficies, Overlays & Telemetría)**:
     - `StealthCard` con soporte `tone="glass"`, biseles `satin-surface-card` en todos los tonos.
     - `SectionHeroHeader` con hairline specular y concentric icon pod.
     - `BrutalistModal` y `TacticalBottomSheet` con cromo adhesivo difractivo `liquid-glass-sheet` y corrección del gap de 80px en `embedded`.
     - `TacticalAvatar` con anillos concéntricos Liquid Glass y estado de carga suave.
     - `TacticalBadge`, `TelemetryPill`, `TacticalMenuItem` y `TacticalMorphingLock` elevados y accesibles.
  5. **Fase 4 (Armonización de Vistas Completas)**:
     - `ProfileCard`: Geometría concéntrica estricta (`rounded-[20px]` card -> `rounded-[14px]` HUD -> `rounded-[10px]` botones de acción con iconos vectoriales `Flame` y `MessageCircle`).
     - `ProfileDetailModal`: Header y footer como láminas difractivas Liquid Glass con biseles de zafiro pulido y píldoras táctiles 44×44px.
     - `DarkroomListView`: Filas de chat con fondo satinado y anillos sutiles `ring-1 ring-white/[0.06]` (y `ring-purple-500/35` en mensajes no leídos).
     - `ChatQuickActionBar`: Barra compacta de cristal con chips de respuesta rápida y salida respetuosa en Sentence case.
     - `ProfileGrid`: Botón compacto ECO en `rounded-[14px]` con bisel violeta y filtros con `rounded-[14px]`.
     - `DateDiaryView`: Selector con HUD Liquid Glass y Sentence case en botones.
     - Subrutas Nativas: Integración de `SubrouteGlassHeader` en `/radar/filters`, `/nightlife/[id]`, `/safety`, `/account/photos`, `/account/vibe`, `/account/kinks`, `/account/logistics`, `/account/security` y `/account/settings`.
  6. **Fase 5 (Validación, QA & Release v2.14.0)**:
     - 114 archivos de prueba unitaria y 720 tests en Vitest ejecutados y pasando al 100% en verde.
     - 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
     - Versión del sistema incrementada a `v2.14.0` y sincronizada con Service Worker (`public/sw.js`) y `package.json` vía `npm run version:sync`.


---

### [FEAT-240] · [2026-10-28] Arquitectura Zero-Modal Integral: Navegación de 5 Nodos, Subrutas Nativas Next.js 16 y Cabecera Stealth 48px (v2.11.0)
- **Tipo**: `Architecture / Core`, `Zero-Modal`, `Mobile UX`
- **Módulo / Eje**: `App Router`, `Navegación`, `Salud & Reducción de Daños`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**:
  1. **Navegación 5 Nodos**: Reestructuración de `BrutalistNav.tsx` en 5 destinos canónicos: Radar (`/radar`), Hilos (`/chat`), Noche (`/nightlife`), Agenda (`/diary`), Perfil (`/account`).
  2. **Rutas Dinámicas**: Creación de subrutas canónicas para ficha completa (`/radar/[id]`), chat efímero (`/chat/[id]`), filtros (`/radar/filters`), centro de identidad (`/account/*`) y centro de salud (`/safety`).
  3. **Cabecera Stealth**: Reducción a cabecera de 48-52px fija con logo, audio sub-bass, telemetría S2, acceso a salud y avatar.
- **Componentes Clave**:
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/app/radar/[id]/page.tsx`
  - `src/app/chat/[id]/page.tsx`
  - `src/app/safety/page.tsx`

---

### [FEAT-241] · [2026-10-28] Simplicidad y Coherencia Absoluta: Poda de Features Obsoletas y Consolidación Zero-Modal (v2.12.0)
- **Tipo**: `Hygiene / Refactor`, `Performance`, `UX Cleanup`
- **Módulo / Eje**: `Radar`, `Chat`, `Core Architecture`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**:
  1. **Poda de Features Obsoletas**: Erradicación de `EcoDailyModal`, `MorningReflectionModal`, `SignalRadialMenu`, `ProfileBentoQuickPeek` y eliminación de carruseles de historias tipo red social en el Radar.
  2. **Redirección de Rutas**: Redirección automática de `/pulses` hacia `/chat`.
  3. **Desmontaje de ModalHost**: Erradicación de sub-hosts para aligerar el bundle inicial.
- **Componentes Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/app/pulses/page.tsx`

---

### [FEAT-242] · [2026-10-28] Enviar ECO con Telemetría en Radar & Erradicación Definitiva del 100% de Modales Secundarias (v2.13.0)
- **Tipo**: `Feature`, `Core Architecture`, `Mobile UX`
- **Módulo / Eje**: `Radar ECO`, `Chat Pacto & Límites`, `Logística & Agenda`
- **Estado Actual**: `100% — Completado & Verificado (Versión Activa v2.13.0)`
- **Descripción**:
  1. **Barra de Telemetría ECO en Radar**: Reintegración de la emisión y telemetría de presencia efímera en `ProfileGrid.tsx` mediante el botón táctico `Enviar ECO` / `● ECO (Xm)` con cuenta regresiva en vivo y ruta dedicada `/radar/echo`.
  2. **Filtros 1-Tap**: Carrusel táctico con píldoras de 1 toque (`⚡ Pinta ya`, `🏠 Pone casa`, `✨ Morbos mutuos`, `⭐ Favoritos`, `🛡️ Verificados`).
  3. **Migración del 100% de Modales Secundarias a Subrutas Nativas**:
     - Chat: `/chat/[id]/pact` (Pacto táctico con PIN) y `/chat/[id]/boundaries` (Límites personales).
     - Logística: `/radar/en-route`, `/chat/[id]/en-route` y `/radar/travel` (Modo viajero).
     - Lugares: `/radar/places/new` (Alta de hotspots comunitarios).
     - Identidad & Biometría: `/account/verify`, `/auth`, `/onboarding/intent`.
     - Agenda & Salud: `/diary/exposure`, `/diary/backup`, `/diary/wrapped`.
- **Componentes Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/app/radar/echo/page.tsx`
  - `src/app/chat/[id]/pact/page.tsx`
  - `src/app/chat/[id]/boundaries/page.tsx`
  - `src/app/radar/places/new/page.tsx`
  - `src/lib/version/systemVersion.ts`

---

### [FEAT-243] · [2026-10-30] Upgrade UX/UI Apple Liquid Glass & Obsidian Sapphire v4.0 (Fases 0, 1, 2 y 3)
- **Tipo**: `Design System`, `Core UX/UI Architecture`, `Component Library Upgrade`
- **Módulo / Eje**: `Cromo Global`, `Navegación`, `Primitivas UI`, `Formularios & Controles Interactivos`, `Superficies, Overlays & Identidad`
- **Estado Actual**: `Fases 0, 1, 2 y 3 Completadas (114 suites / 720 tests en verde, 0 errores de TypeScript)`
- **Descripción**:
  1. **Fase 0 — Motor Óptico CSS & Tokens v4.0**:
     - Motor óptico de 3 capas en `src/app/globals.css`: Capa 0 (Lienzo `#060608`), Capa 1 (Superficies satín `satin-surface-card` y wells `satin-well-input` con cero backdrop-filter para suprimir parpadeo), Capa 2 (Cromo flotante `liquid-glass-chrome`, `liquid-glass-sheet`, `liquid-glass-lens`, `liquid-glass-pill`).
     - Degradación reactiva automática ante accesibilidad (`prefers-reduced-transparency: reduce`) y telemetría de hardware con batería crítica (`data-battery-critical="true"` al `<=` 15% desconectado).
     - Tokens `VESSEL_TOKENS` v4.0 en `src/components/ui/design-system/tokens.ts`: radios concéntricos matemáticos (`r_inner = r_outer - padding`), z-index monótono (`10..90`), caústicas cenitales y `touch.hitSlopY`.
  2. **Fase 1 — Cromo Global Flotante & SubrouteGlassHeader**:
     - `BrutalistHeader`: Cápsula flotante `liquid-glass-chrome` (`z-[45]`) con compresión real por scroll (`isCompact`), cluster de instrumentos concéntrico `[ Audio · Escudo · QR ]` con áreas táctiles de 44×44px y avatar óptico limpio en móvil (Opción A).
     - `BrutalistNav`: Dock flotante ergonómico de 5 nodos (`rounded-[28px] p-1.5`) con lente deslizante activa concéntrica (`rounded-[22px]` con `liquid-glass-lens-violet`), i18n reactivo completo y gemas de zafiro estáticas para notificaciones sin bucle de CPU.
     - `SubrouteGlassHeader`: Primitiva canónica para subrutas con botón Volver de 44×44px, badge contextual y slot para acciones secundarias.
  3. **Fase 2 — Controles Interactivos, Lentes Deslizantes & Formularios Satín**:
     - `BrutalistButton`: Incorporada variante canónica `variant="glass"` (`liquid-glass-pill`), caústicas direccionales cenitales en todas las variantes (`primary`, `danger`, `mint`, `amber`), y garantía de contraste WCAG con texto blanco puro `#FFFFFF`.
     - `SegmentedTabGroup` & `SortSegmentedControl`: Contenedor Capa 1 `satin-well-input` (`rounded-[14px] p-1`), botones concéntricos (`rounded-[10px]`), lente activa deslizante `motion.div layoutId`, navegación completa por teclado WAI-ARIA (flechas) y `hitSlopY`.
     - `FilterPill` & `StealthChoiceChip`: Estado de reposo `liquid-glass-pill`, caústicas especulares en activo, soporte real de `size="sm"` con `hitSlopY` vertical sin colisión horizontal.
     - `BrutalistInput`, `BrutalistSelect`, `BrutalistTextarea` & `TacticalSearchInput`: Capa 1 `satin-well-input bg-obsidian-card/80`, anillos de foco con offset oscuro (`ring-offset-2 ring-offset-[#060608]`), soporte de `shape="control" | "capsule"` y botón de limpieza táctil accesible.
     - `BrutalistSwitch`: Track inactivo satín profundo, caústica cenital en estado activo y física de rebote elástica en el thumb.
  4. **Fase 3 — Superficies, Hojas Superpuestas, Identidad & Telemetría**:
     - `StealthCard`: Capa 1 `satin-surface-card` con bisel superior especular en todos los tonos, anillos especulares semánticos teñidos y soporte canónico de `tone="glass"` (`liquid-glass-hud`).
     - `SectionHeroHeader`: Superficie `satin-surface-card` con gradiente ambiental especular en hairline, icono dentro de pod de cristal concéntrico (`rounded-[14px]` dentro de `rounded-[20px]`) y tag con micro-anillo.
     - `BrutalistModal`: Cápsula `liquid-glass-sheet`, cabecera y pie sticky translúcidos difractivos (`bg-[#0D0D14]/85 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.06)]`), corrección del hueco de 80px en `variant="embedded"` y manija luminosa `bg-white/20`.
     - `TacticalBottomSheet`: Monotonía de z-index (`z-[60]` expandido, `z-[58]` backdrop), materialidad `liquid-glass-sheet` y cabecera/pie translúcidos.
     - `StealthDrawer`: Deslizamiento espacial GPU (`slide-in-from-right` / `slide-in-from-left` / `slide-in-from-bottom`), lámina `liquid-glass-sheet` y cabeceras/pies difractivos.
     - `TacticalAvatar`: Biseles ópticos Liquid Glass con halos especulares suaves, fallback satinado con iniciales y carga suave de imágenes.
     - `TacticalBadge`: Incorporada prop `glass?: boolean` con `backdrop-blur-md backdrop-saturate-150` para uso directo sobre fotografía sin overrides con `!important`.
     - `TelemetryPill`: Cápsula `liquid-glass-hud` (`backdrop-blur-md backdrop-saturate-150 ring-1 ring-inset ring-white/[0.10]`) y prop `remoteLabel` para localización completa.
     - `TacticalMenuItem`: Variante destructiva semántica (`text-bloodNeon hover:bg-bloodNeon/15`), anillos de foco con offset y geometría concéntrica (`rounded-[10px]` en icono).
     - `TacticalMorphingLock`: Cápsula `liquid-glass-pill` con `ring-1 ring-inset ring-white/[0.08]` y soporte para `lockedAriaLabel` y `unlockedAriaLabel`.
- **Componentes Clave**:
  - `src/app/globals.css`
  - `src/components/ui/design-system/tokens.ts`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/ui/SubrouteGlassHeader.tsx`
  - `src/components/ui/BrutalistButton.tsx`
  - `src/components/ui/SegmentedTabGroup.tsx`
  - `src/components/ui/SortSegmentedControl.tsx`
  - `src/components/ui/FilterPill.tsx`
  - `src/components/ui/StealthChoiceChip.tsx`
  - `src/components/ui/BrutalistInput.tsx`
  - `src/components/ui/BrutalistSelect.tsx`
  - `src/components/ui/BrutalistTextarea.tsx`
  - `src/components/ui/BrutalistSwitch.tsx`
  - `src/components/ui/TacticalSearchInput.tsx`
  - `src/components/ui/StealthCard.tsx`
  - `src/components/ui/SectionHeroHeader.tsx`
  - `src/components/ui/BrutalistModal.tsx`
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/ui/StealthDrawer.tsx`
  - `src/components/ui/TacticalAvatar.tsx`
  - `src/components/ui/TacticalBadge.tsx`
  - `src/components/ui/TelemetryPill.tsx`
  - `src/components/ui/TacticalMenuItem.tsx`
  - `src/components/ui/TacticalMorphingLock.tsx`
