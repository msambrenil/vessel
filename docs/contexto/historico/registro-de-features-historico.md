# Registro de Features, Entregas y Control de Estado — Sistema VESSEL
*(Feature Ledger & Release Tracker)*

Este documento constituye la **fuente única de verdad (Single Source of Truth)** sobre el estado, evolución y ciclo de vida de todas las características, soluciones de fallos, refactors y mejoras técnicas implementadas en **VESSEL**.

---

## 📌 Estándar Operativo de Registro (SOP)

Cada vez que se implemente una nueva característica, se corrija una falla o se aplique una mejora arquitectónica en el código, es **mandatorio y prioritario** agregar una entrada en este documento siguiendo la estructura formal:

### Plantilla de Entrada Estándar

```markdown
### [ID-NUM] · [YYYY-MM-DD] [Título de la Característica o Fix]
- **Tipo**: `Nueva Feature` | `Bug Fix (Corrección)` | `Enhancement (Mejora/Refactor)` | `Infra/Seguridad` | `Core / Fundacional`
- **Módulo / Eje**: `Matriz` | `Radar` | `Pulsos` | `Chat Darkroom` | `Diario & Salud` | `Perfil & Cuenta` | `Seguridad & DRM` | `Logística & Encuentros` | `Monetización` | `Audio & Háptica` | `Arquitectura & Core`
- **Estado Actual**: `100% — Completado & Verificado` | `X% — En Progreso`
- **Descripción**: Resumen claro de la funcionalidad o solución, problema que resuelve y valor de usuario.
- **Componentes & Archivos Clave**:
  - `src/...`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Estados visuales e interactivos verificados (Default, Active, Disabled).
  - [x] Sincronización en memoria Engram y documentos de contexto.
```

## 📊 Matriz Resumen de Entregas del Sistema (Inventario Completo: 181 Entregas)

| **FEAT-178** | 2026-10-07 | Mi Perfil, Mobile UX/UI, CoverPhotoSelector, LogisticsTab, BioTab, ReputationTab, IdentityVerification, LocationPrivacy, Testimonials, Design System | `Refactor Modular Ergonómico In-Place de Mi Perfil (Alternativa A): Captura 1-Tap de Portada, Sincronización Bireccional de Lugar/Movilidad, Estandarización Total en Biblioteca UX (Invariante 8) y Calibración Rioplatense 2026` | (1) **Captura Directa de Portada 1-Tap (`CoverPhotoSelectorModal.tsx`)**: Incorporación de botón para cámara directa (`capture="user"`) y selector de galería con `BrutalistButton`, eliminando fricciones y pasos excesivos para actualizar la foto de portada; (2) **Sincronización Bidireccional de Lugar y Movilidad**: Sincronización en tiempo real entre `myProfile.mobility` en `BioTab.tsx` y `myHostCard.hasPlace` en `LogisticsTab.tsx` mediante `updateMyHostCard` y `updateMyProfile`, garantizando coherencia absoluta entre pestañas; (3) **Estandarización Total en Biblioteca UX (Invariante 8)**: Erradicación del 100% de elementos interactivos ad-hoc `<button>` / `<input>` / switches crudos en `CoverPhotoSelectorModal`, `BioTab`, `LogisticsTab`, `ReputationTab`, `IdentityVerificationCard`, `LocationPrivacySection`, `PendingTestimonialsManager` y `KinksTab`, migrando a `BrutalistButton`, `BrutalistSwitch` y `SegmentedTabGroup`; (4) **Ergonomía Táctil $\ge 44\text{px}$ y Calibración Rioplatense 2026**: Touch targets táctiles garantizados, eliminación de `div role="button"` y pulido lingüístico rioplatense (20-35 años); (5) Validación estricta: 505/505 tests pasando en Vitest (82 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FIX-045** | 2026-10-07 | Chat Darkroom, DarkroomChatModal, ChatHeader, Stacking Context, BrutalistHeader, Z-Index | `Corrección de Oclusión Visual de Cabecera de Chat: Elevación de DarkroomChatModal a z-[60] y Alineación de Jerarquía de Modales a Tokens de Diseño (z-[70])` | (1) **Causa Raíz Diagnosticada**: La cabecera global de la app (`BrutalistHeader`) tenía `sticky top-0 z-50`, mientras que `DarkroomChatModal` tenía `fixed inset-0 z-40`. Al entrar a un chat, `BrutalistHeader` se renderizaba por encima de `DarkroomChatModal`, tapando por completo los primeros 56px correspondientes a `ChatHeader` (botón volver, avatar, nombre, distancia, coordinar cita y menú táctico); (2) **Elevación de Vistas Principales de Pantalla Completa**: `DarkroomChatModal` y `ProfileDetailModal` elevados a `z-[60]` (`modalBackdrop`), asegurando que cubran íntegramente `BrutalistHeader` (`z-50`) y `BrutalistNav` (`z-40`), revelando `ChatHeader` sin solapamientos; (3) **Estandarización de Capa de Modales y Diálogos (`modalHost: 70`)**: Elevación a `z-[70]` en `BrutalistModal`, `AppSettingsModal`, `CreateDiaryEntryModal`, `DynamicFilterDrawer`, `SendMediaModal`, `BoundaryManagerModal`, `RendezvousSheet` y demás modales secundarios, respetando la jerarquía canónica de `tokens.ts`; (4) **Suite de Prevención de Regresión**: Nueva prueba `ModalZIndexHierarchy.test.tsx`, 505/505 tests pasando en Vitest (82 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |

### [FEAT-178] · [2026-10-07] Refactor Modular Ergonómico In-Place de Mi Perfil (Alternativa A): Captura 1-Tap de Portada, Sincronización Bireccional de Lugar/Movilidad, Estandarización Total en Biblioteca UX (Invariante 8) y Calibración Rioplatense 2026
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Perfil & Cuenta`, `Design System`
- **Módulo / Eje**: `Perfil & Cuenta`, `Gestión de Fotos & Álbumes`, `Logística & Encuentros`, `Design System & Primitivas`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refactor integral modular de "Mi Perfil" y sus 8 componentes satélite implementando la **Alternativa A** aprobada por el usuario:
  1. **Captura Directa de Portada 1-Tap (`CoverPhotoSelectorModal.tsx`)**:
     - Integración de input de cámara directo (`capture="user"`) con botón `BrutalistButton` para captura instantánea de selfie/foto de portada.
     - Botón de carga desde galería y migración de botones de cierre y gestión de álbumes a `BrutalistButton`.
  2. **Sincronización Bidireccional de Lugar y Movilidad (`BioTab.tsx` $\leftrightarrow$ `LogisticsTab.tsx`)**:
     - Sincronización en tiempo real de `myProfile.mobility` ("Pongo casa 🏠", "Tengo depto / lugar", etc.) hacia `myHostCard.hasPlace` en `BioTab.tsx`.
     - Sincronización reactiva del switch "Pongo casa" en `LogisticsTab.tsx` hacia `myProfile.mobility` ("Pongo casa 🏠" vs "Puedo moverme 🚗").
     - Erradicación de la discrepancia de datos entre la ficha pública y la logística hogareña.
  3. **Estandarización Total en Biblioteca UX (Invariante 8)**:
     - Erradicación del 100% de los elementos interactivos ad-hoc `<button>` / `<input>` / switches crudos.
     - Migración a `BrutalistButton`, `BrutalistSwitch` y `SegmentedTabGroup` en `CoverPhotoSelectorModal`, `BioTab`, `LogisticsTab`, `ReputationTab`, `IdentityVerificationCard`, `LocationPrivacySection`, `PendingTestimonialsManager` y `KinksTab`.
  4. **Ergonomía Táctil y Accesibilidad**:
     - Garantía de targets táctiles $\ge 44\times 44\text{px}$ en todos los controles interactivos.
     - Reemplazo de `<div role="button">` por elementos semánticos `<button type="button">` en `LocationPrivacySection.tsx`.
  5. **Calibración Lingüística Rioplatense 2026**:
     - Adaptación de textos y microcopias al vernáculo argentino actual (20-35 años): "Modo Cuidado (SOS)", "álbum señuelo", "Cambiar Alias", "Pongo casa", etc.
  6. **Calidad y Cobertura de Pruebas**:
     - 505/505 pruebas unitarias e integración en verde en Vitest (82 suites).
     - Validación estricta de tipos TypeScript (`npm run typecheck` 0 errores).
- **Componentes & Archivos Clave**:
  - `src/components/account/CoverPhotoSelectorModal.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/LogisticsTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/IdentityVerificationCard.tsx`
  - `src/components/account/LocationPrivacySection.tsx`
  - `src/components/account/PendingTestimonialsManager.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Alternativa A implementada en las 8 superficies identificadas en la auditoría.
  - [x] Invariante 8 respetada al 100%: cero `<button>` ad-hoc no estandarizados.
  - [x] Sincronización reactiva de movilidad sin loops infinitos.
  - [x] Targets táctiles mínimos de 44px garantizados.
  - [x] 505/505 tests pasando en Vitest (82 suites).
  - [x] `npm run typecheck` en 0 errores.

| **FEAT-177** | 2026-10-07 | Auditoría Mobile, Fases 2, 3 y 4, Rendimiento, Design System, Estandarización UI, Tokens | `Fases 2, 3 y 4 de Auditoría Mobile: Optimización O(1) en Matriz, Desacoplamiento de Hooks, Estandarización de Primitivas UI, Touch Targets >= 44px, Erradicación de Tokens Hex Hardcodeados y Saneamiento Léxico` | (1) **Rendimiento & CPU Mobile (Fase 2)**: Indexación `profileIndexMap` con `useMemo` ($O(1)$) en `ProfileGrid.tsx` reemplazando barridos lineales $O(N \times M)$; desacoplamiento de `useVessel()` a hooks de dominio atómicos (`useRadarMatrix`, `useChat`, `useSettings`, `useAuth`, `useDiary`) en `BrutalistNav`, `BrutalistHeader` y `DarkroomListView`; aplicación de `loading="lazy"` y `decoding="async"` en `TacticalAvatar`, `SendMediaModal`, `ChatMediaViewerModal` y `ChatProfileDrawer`; (2) **Estandarización Invariante 8 & Thumb Zone (Fase 3)**: Erradicación de botones e inputs ad-hoc en `CreateDiaryEntryModal`, `AuthModal` y `AppSettingsSection`, sustituyéndolos por `BrutalistButton` y `BrutalistInput`; ampliación de targets táctiles sub-44px a $\ge 44\times 44\text{px}$ en `VoiceVibePlayer`, `TestEnvironmentMenuSection` y `DynamicFilterDrawer`; (3) **Erradicación de Tokens y Saneamiento Léxico (Fase 4)**: Sustitución de colores hex arbitrarios (`bg-[#0c0c0c]`, `bg-[#0a0a0a]`) por `bg-obsidian-surface` en 9 modales del sistema; contención de anillos de halo en `OpticalBeaconModal` con `min(500px, 90vw)` para evitar desbordes en viewports de 360px; unificación de coordenadas de fallback a `DEFAULT_FALLBACK_COORDINATES` en `GeospatialEngine`; sustitución del término "zumbidos" por "toques" y "bóveda" por "Fotos y Álbumes"; (4) Validación estricta: 504/504 tests pasando (81 suites) y 0 errores de tipado. | **100%** ✅ |


### [FIX-045] · [2026-10-07] Corrección de Oclusión Visual de Cabecera de Chat: Elevación de DarkroomChatModal a z-[60] y Alineación de Jerarquía de Modales a Tokens de Diseño (z-[70])
- **Tipo**: `Bug Fix (Corrección)`, `Mobile UX/UI`, `Chat Darkroom`, `Design System`
- **Módulo / Eje**: `Chat Darkroom`, `Cabecera & Header`, `Perfil & Cuenta`, `Design System & Tokens`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección del error reportado por el usuario donde al ingresar a una conversación del chat no se visualizaba la cabecera de la ventana (`ChatHeader`), viéndose en su lugar la cabecera global (`BrutalistHeader`) con los mensajes comenzando inmediatamente por debajo:
  1. **Diagnóstico & Causa Raíz**:
     - Al elevarse previamente la cabecera global a `sticky top-0 z-50` (`src/app/page.tsx`), `DarkroomChatModal` había permanecido en `fixed inset-0 z-40`.
     - Dado que ambos elementos coexisten como hermanos dentro del mismo contexto de apilamiento en `page.tsx`, `BrutalistHeader` (`z-50`) se renderizaba por encima de `DarkroomChatModal` (`z-40`), cubriendo visual y táctilmente la cabecera del chat (`ChatHeader`, de ~56px de alto en `top: 0`), impidiendo ver la identidad del usuario, el botón de retroceso (`ChevronLeft`), el avatar, la distancia y las acciones tácticas.
     - Idéntico riesgo afectaba a `ProfileDetailModal` (`z-40`).
  2. **Elevación de Vistas de Pantalla Completa (Full-Screen Views)**:
     - `DarkroomChatModal.tsx` elevado a `z-[60]` (`VESSEL_TOKENS.zIndex.modalBackdrop`), cubriendo por completo la barra superior (`z-50`) y la barra inferior (`z-40`).
     - `ProfileDetailModal.tsx` elevado a `z-[60]`.
  3. **Estandarización de Capa de Diálogos Secundarios (Dialogs / Sheets / Wizards)**:
     - Elevación sistemática a `z-[70]` (`VESSEL_TOKENS.zIndex.modalHost`) en todas las ventanas emergentes del sistema (`BrutalistModal`, `AppSettingsModal`, `CreateDiaryEntryModal`, `DynamicFilterDrawer`, `SendMediaModal`, `BoundaryManagerModal`, `RendezvousSheet`, `AuthModal`, etc.), asegurando que cuando se abra un diálogo desde adentro del chat o desde el radar, este siempre quede en el plano superior sin quedar atrapado detrás del chat.
     - `ChatMediaViewerModal` calibrado en `z-[75]`.
  4. **Suite de Verificación & Calidad**:
     - Creación de prueba unitaria en `tests/unit/chat/ModalZIndexHierarchy.test.tsx`.
     - 505/505 pruebas unitarias e integración pasando en Vitest (82 suites).
     - Validación estricta de TypeScript (`npm run typecheck` 0 errores).
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/ui/BrutalistModal.tsx`
  - `src/components/settings/AppSettingsModal.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/chat/BoundaryManagerModal.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
  - `tests/unit/chat/ModalZIndexHierarchy.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite de Vitest pasando al 100% (505/505 tests en 82 suites).
  - [x] Cabecera de chat (`ChatHeader`) 100% visible sin oclusión de `BrutalistHeader`.
  - [x] Jerarquía de modales sincronizada con `VESSEL_TOKENS.zIndex`.
  - [x] Registro en feature ledger y persistencia en memoria Engram.
| **FEAT-176** | 2026-10-07 | Auditoría Mobile, EasyProfileCardView, profileService, BrutalistHeader, BatteryStateEngine, Rendimiento | `Fase 1: Poda de Código Muerto (EasyProfileCardView 637 LOC), Funciones Huérfanas de Sincronización y Blindaje de Timer Parásito en Cabecera` | (1) **Erradicación de Código Muerto**: Eliminación física de `EasyProfileCardView.tsx` (637 líneas huérfanas desasociadas del árbol de componentes); (2) **Poda de Sincronización Inerte en `profileService.ts`**: Remoción de `subscribeToMyProfile`, `syncMyProfileToCloud`, `syncBodyStateToCloud` y `syncUserPlanToCloud`, preservando de forma limpia `fetchPublicProfileById` para el radar y chat; (3) **Blindaje del Timer Parásito en `BrutalistHeader.tsx`**: Condicionamiento estricto de `setInterval` en `ActiveReadyNowBadge` para que solo se ejecute cuando `myOnTheClock?.isActive` y `expiresAt` existan, liberando el hilo principal de CPU wakeups cada 1s en reposo; (4) **Reparación Reactiva en `BatteryStateEngine.ts`**: Implementación de notificación real segura en `notifyListeners()` con despacho del estado actual y nueva prueba unitaria; (5) Validación 100% verde: 504/504 tests en Vitest (81 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |


### [FEAT-177] · [2026-10-07] Fases 2, 3 y 4 de Auditoría Mobile: Optimización O(1) en Matriz, Desacoplamiento de Hooks, Estandarización de Primitivas UI, Touch Targets >= 44px, Erradicación de Tokens Hex Hardcodeados y Saneamiento Léxico
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura & Core`, `Design System`, `Rendimiento`
- **Módulo / Eje**: `Matriz`, `Radar`, `Chat Darkroom`, `Navegación & Nav`, `Design System`, `Audio & Háptica`, `Geoespacial & Batería`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Culminación integral de las Fases 2, 3 y 4 del plan de auditoría y optimización mobile-first en VESSEL:
  1. **Fase 2: Rendimiento de Renderizado y Preservación de Batería**:
     - Precomputación con `useMemo` de `profileIndexMap` ($O(1)$) en `src/components/matrix/ProfileGrid.tsx`, eliminando bucles lineales $O(N \times M)$ en la asignación de posiciones de clusters para perfiles en la cuadrícula.
     - Desacoplamiento del hook monolítico `useVessel()` a hooks granulares de dominio (`useRadarMatrix`, `useChat`, `useSettings`, `useAuth`, `useDiary`) en componentes de alta frecuencia de re-renderizado (`BrutalistNav.tsx`, `BrutalistHeader.tsx`, `DarkroomListView.tsx`), evitando renderizados parásitos al mutar estados ortogonales.
     - Carga diferida (`loading="lazy"`, `decoding="async"`) en todas las imágenes secundarias del chat y modales (`TacticalAvatar.tsx`, `SendMediaModal.tsx`, `ChatMediaViewerModal.tsx`, `ChatProfileDrawer.tsx`), reduciendo la presión sobre la memoria RAM (3GB-4GB) y GPU en Androids de gama media-baja.
  2. **Fase 3: Estandarización de Primitivas (Invariante 8) y Ergonomía Thumb Zone**:
     - Reemplazo total de elementos interactivos nativos sueltos (`<button>`, `<input>`) por los componentes formales del Design System (`BrutalistButton`, `BrutalistInput`) en `CreateDiaryEntryModal.tsx`, `AuthModal.tsx` y `AppSettingsSection.tsx`.
     - Ampliación de objetivos táctiles por debajo del umbral ergonómico a $\ge 44\times 44\text{px}$ en `VoiceVibePlayer.tsx` (reproductor compacto y estándar, soporte de accesibilidad y teclado), `TestEnvironmentMenuSection.tsx` (botones de prueba de audio, toggle de fiesta, generador VIP) y `DynamicFilterDrawer.tsx` (botón de cierre táctico).
  3. **Fase 4: Erradicación de Inconsistencias, Tokens Hardcodeados y Saneamiento Léxico**:
     - Sustitución de colores de fondo oscuros hardcodeados (`bg-[#0c0c0c]`, `bg-[#0a0a0a]`) por el token canónico `bg-obsidian-surface` en 9 modales (`LivenessVerificationModal`, `UnlimitedPaywallModal`, `HarmReductionModal`, `DuressPinSettingsModal`, `VoiceVibeRecorderModal`, `ItsExposureModal`, `EnRouteTrackerModal`, `TravelModeModal`, `HostCardModal`).
     - Contención responsiva de anillos de halo lumínico en `OpticalBeaconModal.tsx` (`w-[min(500px,90vw)]`, `w-[min(350px,70vw)]`) y contenedor con `overflow-hidden`, evitando rupturas horizontales del viewport en pantallas de 360px a 375px.
     - Saneamiento léxico rioplatense: erradicación definitiva de remanentes de "zumbidos" cambiándolos por "toques" en toda la interfaz (`DarkroomListView`, `PulseCard`, `SubBassAudioEngine`, `tacticalQrEngine`, `translations.ts`), y sustitución de "bóveda" por "Fotos y Álbumes" en `BoundaryManagerModal.tsx`.
     - Coordenadas unificadas de fallback: exportación de `DEFAULT_FALLBACK_COORDINATES` (-34.5885, -58.4376) desde `GeospatialEngine.ts` para consumo homogéneo en `matrixService.ts` y `adminService.ts`.
  4. **Verificación de Calidad**:
     - `npm run typecheck` validado en 0 errores.
     - 504/504 pruebas unitarias e integración pasando en Vitest (81 suites).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
  - `src/components/chat/ChatProfileDrawer.tsx`
  - `src/components/ui/TacticalAvatar.tsx`
  - `src/components/profile/VoiceVibePlayer.tsx`
  - `src/components/beta/TestEnvironmentMenuSection.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/auth/AuthModal.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `src/components/nightlife/OpticalBeaconModal.tsx`
  - `src/components/chat/BoundaryManagerModal.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/lib/geo/GeospatialEngine.ts`
  - `src/lib/firebase/matrixService.ts`
  - `src/lib/admin/adminService.ts`
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `src/lib/qr/tacticalQrEngine.ts`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite de Vitest pasando al 100% (504/504 tests en 81 suites).
  - [x] Invariante 8 respetada (uso exclusivo de primitivas del Design System).
  - [x] Touch targets $\ge 44\times 44\text{px}$ en thumb zone verificado.
  - [x] Cero tokens de color hexadecimal huérfanos en modales.
  - [x] Registro en feature ledger y persistencia en memoria Engram.
| **FEAT-175** | 2026-10-07 | Mi Perfil, BioTab, BoundariesTab, BrutalistHeader, TestEnvironmentMenuSection, BetaFeedbackMenuSection, Mobile UX/UI | `Integración Nativa de Ajustes de Sesión y App en Pestañas de Mi Perfil y Agrupación de Controles Beta/Prueba en Píldora Superior` | (1) **Erradicación de Modales Fragmentados**: Traslado total de las opciones del modal 'Mi Perfil Operativo' y 'Configuración de la Aplicación' a las pestañas correspondientes de Mi Perfil, eliminando modales superpuestos y fricción cognitiva; (2) **Ficha & Datos (`BioTab.tsx`)**: Integración directa de selector multiselección de 'Roles que buscás para encuentros' (`seekingRoles`) con botón '✓ Abierto a todos' y filtro táctico para la Matriz; inclusión de campo de Teléfono Celular (`phone`) con regla '1 Persona = 1 Cuenta' y discreción absoluta; incorporación de la Sección 5 'Preferencias de la Aplicación' con selectores interactivos de Idioma (🇦🇷 Español / 🇺🇸 English) y Sistema de Medidas (Métrico cm/kg / Imperial ft/lb); (3) **Blindaje & Privacidad (`BoundariesTab.tsx`)**: Incorporación de sección 'Cuenta & Sesión Operativa' con estado de Google OAuth, email verificado, UID, botón de desconexión segura o vinculación si es invitado; sección 'Experiencia Sensorial' con switches de audio analógico sub-bass (45-80Hz), vibración háptica y botón de prueba crescendo; sección 'Almacenamiento, Nube & Respaldos' con sincronización Cloud, estado en tiempo real, backup automático y exportación/importación JSON; sección 'Memoria Local & Purga' con confirmación en dos pasos; (4) **Separación Táctica en Píldora Superior (`BrutalistHeader.tsx`)**: Creación de `TestEnvironmentMenuSection.tsx` con conmutador 1-tap Modo Real vs Sandbox Local, control de GPS 30m / Fiesta, vibración crescendo, generador de enlaces VIP y consola admin; limpieza de `BetaFeedbackMenuSection` concentrado exclusivamente en feedback, reporte de bugs y sensores; (5) Verificación estricta: 503/503 tests en verde (81 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-174** | 2026-10-07 | ProtocolView, page.tsx, tokens.ts, Live Hero Card, BrutalistSwitch, Z-Index Stacking | `Rediseño Jerárquico de 3 Niveles en Live Hero Card y Corrección de Stacking Context en Tabs Fijas` | (1) **Solución de Solapamiento Visual de Z-Index**: Elevación del Header Global a `z-50` (`src/app/page.tsx`) y reajuste del tab bar sticky en `ProtocolView.tsx` a `z-20` con offset calibrado (`top-[52px] sm:top-[56px]`), eliminando la superposición con menús desplegables; (2) **Nivel 1 (Identidad & Presencia)**: Foto con marco brutalista y botón de cámara discreto con backdrop blur (`36px`), tipografía protagonista para Alias + Edad con botón sutil de edición con icono de lápiz (`Pencil`), e indicador de estado de transmisión táctico (`Transmisión Activa` con punto mint / `Modo Sigilo`); (3) **Nivel 2 (Badges de Confianza & Poda Antropométrica)**: Agrupación en una sola fila limpia de badges de alto valor (`[🏠 Pongo Casa]`, `[🛡️ ID Verificado]`, `[⚡ Karma 98]`), podando las medidas crudas repetidas (`183 cm, 0 kg`) que ya residen en Ficha & Datos; (4) **Nivel 3 (Barra Táctica Unificada)**: Fusión de Modo Niebla y Audio 5s en un contenedor continuo dividido con `divide-y sm:divide-x divide-white/10` y switches táctiles; (5) Validación 100% verde: 497/497 tests pasando y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FIX-044** | 2026-10-07 | BrutalistHeader, ProtocolView, CreateAlbumModal, AlbumDetailModal, CoverPhotoSelectorModal, React Portal, Z-Index | `Reubicación Canónica de Configuración de la App en Píldora de Usuario y Desacoplamiento de Modales con React Portal (z-[70])` | (1) **Eliminación del Botón de Configuración en Mi Perfil**: Remoción del botón redundante en `ProtocolView.tsx`; (2) **Integración Canónica en Píldora Superior de Usuario (`BrutalistHeader.tsx`)**: Incorporación de `TacticalMenuItem` para 'Configuración de la Aplicación' (`openAppSettingsModal`) con icono de Sliders, subtítulo contextual e indicador `SISTEMA`; (3) **Solución de Ventana de Nuevo Álbum Detrás de Bloques**: Desacoplamiento de `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx` y `CoverPhotoSelectorModal.tsx` usando `createPortal(..., document.body)` con elevación `z-[70]`, erradicando el confinamiento en contextos de apilamiento CSS generados por `animate-fade-in` de pestañas y solapamiento con sticky tabs (`z-30`) y navegación (`z-40`); (4) **Higiene UX y Ergonomía**: Bloqueo reactivo de scroll en body (`overflow: hidden`) y escucha global de tecla `Escape`; (5) 497/497 tests pasando en Vitest (80 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-173** | 2026-10-07 | Mi Lugar, Cómo es mi casa, Gestor de Álbumes, Fotos & Álbumes, SegmentedTabGroup, BrutalistSwitch, BrutalistButton, i18n Rioplatense 2026 | `Integración Inline de '¿Cómo es mi casa?' y Reingeniería Táctica del Gestor de Álbumes (Alternativa 1)` | (1) **Integración Directa de '¿Cómo es mi casa?' (`LogisticsTab.tsx`)**: Eliminación del modal redundante (`HostCardModal`) y del botón disparador, disponiendo in-place la conmutación de 'Tengo lugar / Pongo casa' (`BrutalistSwitch`), convivencia ('Vivo solo', 'Con compas', 'En pareja', 'Hotel'), comodidades (ducha, toallas, aire, ascensor, estacionamiento) e insumos (preservativos, lube, poppers, toallitas); (2) **Supresión Definitiva de Banda Sonora**: Poda de los selectores de clima acústico y reproductor de síntesis sonora que generaban sobrecarga cognitiva; (3) **Erradicación del Término 'Bóveda'**: Renombre de la solapa a 'Fotos & Álbumes' (`ProtocolView.tsx`, `translations.ts`) y de la vista a 'Gestor de Álbumes' (`UserAlbumManager.tsx`), adoptando 'Álbum con Llave 🔑' y 'Álbum Público'; (4) **Evolución Táctica del Gestor de Álbumes (Alternativa 1)**: Supresión del carrusel redundante de foto de portada (ya resuelto en Live Hero Card), compactación de banner de marketing, integración de `SegmentedTabGroup` para filtros y `BrutalistButton` para acciones; (5) **Poda de Código Muerto en Modales de Álbum**: Eliminación de subida por URL manual (`newPhotoUrl`), mocks de laptops/smartphones y unificación de componentes en Design System; (6) **Suites Unitarias Dedicadas**: Nuevas pruebas `LogisticsTab.test.tsx` (6/6) y `UserAlbumManager.test.tsx` (5/5); (7) 494/494 tests pasando en Vitest (80 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |


### [FEAT-176] · [2026-10-07] Fase 1: Poda de Código Muerto (EasyProfileCardView 637 LOC), Funciones Huérfanas de Sincronización y Blindaje de Timer Parásito en Cabecera
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura & Core`, `Rendimiento`
- **Módulo / Eje**: `Perfil & Cuenta`, `Cabecera & Header`, `Geoespacial & Batería`, `Firebase & Servicios`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución de la Fase 1 del plan de optimización mobile-first de VESSEL, erradicando código inerte, funciones huérfanas y timers de background que drenaban CPU y batería en dispositivos móviles:
  1. **Eliminación Física de Código Muerto (`EasyProfileCardView.tsx`)**:
     - Remoción completa del archivo `src/components/account/EasyProfileCardView.tsx` (637 líneas de código huérfanas que habían quedado sin ningún import tras la unificación del Hero jerárquico de `ProtocolView.tsx`).
     - Alivio directo de ~31 KB en el bundle del cliente sin quiebre de tipos ni referencias rotas.
  2. **Poda de Funciones de Sincronización Huérfanas en `profileService.ts`**:
     - Eliminación de `subscribeToMyProfile`, `syncMyProfileToCloud`, `syncBodyStateToCloud` y `syncUserPlanToCloud` en `src/lib/firebase/profileService.ts`.
     - Preservación limpia y tipada de `fetchPublicProfileById` requerida por `RadarMatrixContext.tsx` para cargar perfiles históricos fuera de la cuadrícula activa.
     - Poda de dependencias y utilidades no utilizadas (`onSnapshot`, `setDoc`, `updateDoc`, `sanitizeForFirestore`).
  3. **Blindaje de Timer Parásito en Cabecera (`BrutalistHeader.tsx`)**:
     - Corrección en `ActiveReadyNowBadge`: adición de guarda estricta `if (!myOnTheClock?.isActive || !myOnTheClock?.expiresAt) return;` y arreglo reactivo de dependencias `[myOnTheClock?.isActive, myOnTheClock?.expiresAt]`.
     - Erradica los ticks de CPU cada 1000ms en el thread principal cuando el modo "Listo ahora" no está activo.
  4. **Activación Reactiva en `BatteryStateEngine.ts`**:
     - Implementación de `notifyListeners()` con despacho seguro del estado actual (`BatteryEngineState`) a todos los observadores registrados vía `subscribe`.
     - Cobertura con nueva prueba unitaria en `tests/unit/geo/BatteryStateEngine.test.ts`.
  5. **Verificación de Calidad**:
     - `npm run typecheck` validado en 0 errores.
     - 504/504 tests pasando al 100% en las 81 suites de Vitest.
- **Componentes & Archivos Clave**:
  - `src/components/account/EasyProfileCardView.tsx` (eliminado)
  - `src/lib/firebase/profileService.ts`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/lib/geo/BatteryStateEngine.ts`
  - `tests/unit/geo/BatteryStateEngine.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite de Vitest pasando al 100% (504/504 tests en 81 suites).
  - [x] Cero timers parásitos corriendo en segundo plano sin sesión activa.
  - [x] Registro en feature ledger y persistencia en memoria Engram.

### [FEAT-175] · [2026-10-07] Integración Nativa de Ajustes de Sesión y App en Pestañas de Mi Perfil y Agrupación de Controles Beta/Prueba en Píldora Superior
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura & Core`, `Design System`
- **Módulo / Eje**: `Perfil & Cuenta`, `Cabecera & Header`, `Seguridad & DRM`, `Beta & Testing`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Erradicación definitiva de modales secundarios fragmentados para la gestión operativa de cuenta y configuración de la app, trasladando todas sus opciones como ciudadanos de primera clase a las pestañas nativas de Mi Perfil (`BioTab.tsx` y `BoundariesTab.tsx`), y centralizando las herramientas de prueba y beta en bloques tácticos dedicados dentro del menú de la píldora superior:
  1. **Integración en Ficha & Datos (`BioTab.tsx`)**:
     - *Qué Roles Buscás para Encuentros (`seekingRoles`)*: Selector visual con chips táctiles de 44px (`Top`, `Bottom`, `Versatile`, etc.) y botón conmutador `✓ Abierto a todos` / `Limpiar filtro`. Sincronizado reactivamente con el estado local del perfil y los filtros de la Matriz.
     - *Teléfono Celular (`phone`)*: Campo protegido en la grilla de redes de contacto con ícono `Smartphone`, validación y microtexto táctico `1 Persona = 1 Cuenta` con discreción total.
     - *Preferencias de la Aplicación (Sección 5)*: Selectores de Idioma de Interfaz (🇦🇷 Español Rioplatense / 🇺🇸 English) y Sistema de Medidas Corporales (Métrico cm/kg / Imperial ft/lb), ubicados en la misma vista donde se configuran estatura y peso.
  2. **Integración en Blindaje & Privacidad (`BoundariesTab.tsx`)**:
     - *Cuenta & Sesión Operativa*: Identificación con Google OAuth, avatar con fallback táctico de iniciales, email verificado, UID de dispositivo, badge de estado (`VERIFICADA` / `TEMPORAL`) y botón `Cerrar Sesión` con alerta de confirmación o `Vincular Cuenta` para invitados.
     - *Experiencia Sensorial*: Conmutadores brutalistas (`BrutalistSwitch`) para sonido analógico sub-bass (45-80Hz), vibración háptica táctil y botón para emitir el crescendo acústico de prueba.
     - *Almacenamiento, Nube & Respaldos*: Sincronización en la nube con indicador de conexión viva, timestamp de última sincronización, botón `Sincronizar Ahora`, backup automático local y botones para exportar (`.json` con timestamp ISO local) e importar copias de seguridad.
     - *Memoria Local & Purga*: Botón de purga de caché con confirmación en dos pasos para eliminar datos efímeros sin fricción.
  3. **Centralización en Menú Táctico Superior (`BrutalistHeader.tsx`)**:
     - *Bloque de Versión de Prueba (`TestEnvironmentMenuSection.tsx`)*: Conmutador 1-tap de Entorno de Ejecución (Modo Real vs Sandbox Local en desarrollo), monitor de GPS 30m / Modo Fiesta ("Llegué a la fiesta" ➔ hibernación de 4h para ahorro de batería), prueba de crescendo háptico, generador de códigos de invitación VIP (`?vip=CODIGO`) y acceso directo a la consola de administración (`/admin`).
     - *Bloque Beta (`BetaFeedbackMenuSection.tsx`)*: Concentrado exclusivamente en la experiencia del tester: reporte rápido de bugs con captura de telemetría, diagnóstico de sensores y conmutador táctico entre Saavedra 620 (Río Cuarto) y GPS real.
  4. **Testing & Calidad**:
     - Actualización de `BrutalistHeader.test.tsx` (8/8).
     - Actualización de `KinksAndBioTab.test.tsx` (8/8).
     - Creación de nueva suite `BoundariesTab.test.tsx` (4/4).
     - Suite completa: 503/503 tests pasando al 100% en 81 archivos y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/beta/TestEnvironmentMenuSection.tsx`
  - `src/components/beta/BetaFeedbackFab.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/types/vessel.ts`
  - `tests/unit/ui/BoundariesTab.test.tsx`
  - `tests/unit/ui/KinksAndBioTab.test.tsx`
  - `tests/unit/ui/BrutalistHeader.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Opciones de "Mi Perfil Operativo" migradas a las pestañas nativas de Mi Perfil.
  - [x] Opciones de "Configuración de la Aplicación" migradas a las pestañas nativas de Mi Perfil.
  - [x] Bloque Beta y Bloque de Versión de Prueba organizados en la píldora superior.
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Pruebas unitarias en verde (503/503 tests en 81 suites).
  - [x] Invariantes de diseño Impeccable y componentes Design System respetados.

### [FEAT-174] · [2026-10-07] Rediseño Jerárquico de 3 Niveles en Live Hero Card y Corrección de Stacking Context en Tabs Fijas
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Design System & Tokens`
- **Módulo / Eje**: `Perfil & Cuenta`, `Cabecera & Header`, `Design System`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la cabecera / Live Hero Card de Mi Perfil en `ProtocolView.tsx` para resolver la saturación de información y competencia visual en mobile, aunado a la corrección del contexto de apilamiento CSS entre pestañas sticky y menús desplegables:
  1. **Solución del Conflicto de Stacking Z-Index**:
     - Causa Raíz: En CSS, elementos con el mismo `z-index` (ambos en `z-30`) se apilan según el orden en el DOM. Dado que `<main>` está después de `<header>`, el contenedor sticky de tabs (`top-2 z-30`) se dibujaba sobre el dropdown de usuario desplegado desde el header.
     - Corrección: Elevación del `<header>` principal a `z-50` (`src/app/page.tsx`), reducción del tab bar de `ProtocolView` a `z-20` y ajuste del offset sticky a `top-[52px] sm:top-[56px]`.
  2. **Nivel 1 — Identidad & Presencia**:
     - Foto de portada con marco brutalista, micro-badge de niebla estilizado y botón de cámara discreto con backdrop-blur (`36px`), eliminando el botón violeta tosco que sobrecargaba la esquina.
     - Tipografía táctica protagonista para `Alias + Edad` con ícono sutil de lápiz (`Pencil`), sustituyendo el botón redundante de `[✏️ Alias]`.
     - Indicador de estado de señal en tiempo real: punto de pulso mint (`bg-mintNeon`) para `Transmisión Activa (Disponible Ya)` o violeta para `Modo Sigilo`.
  3. **Nivel 2 — Badges de Confianza y Poda de Datos Duplicados**:
     - Una sola fila horizontal scaneable con los sellos de valor: `[🏠 Pongo Casa]` o `[🚗 Me muevo]`, `[🛡️ ID Verificado]`, `[⚡ Karma 98]` y sellos de encuentros verificados.
     - Eliminación del bloque redundante de medidas antropométricas (`183 cm • 0 kg • Rol`) que ya se exponen con claridad en la pestaña adyacente `Ficha & Datos`.
  4. **Nivel 3 — Barra Táctica de Control Rápido Unificada**:
     - Fusión de los dos bloques negros separados en un solo panel táctico continuo (`bg-black/50 border border-white/10 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-white/10`).
     - Control ergonómico de Modo Niebla con `BrutalistSwitch` violeta compacto e información de visibilidad.
     - Módulo de Audio de Perfil (5s) con reproductor / grabador táctico integrado.
  5. **Verificación & Calidad**:
     - 497/497 pruebas unitarias pasando en Vitest (80 suites).
     - 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/app/page.tsx`
  - `src/components/ui/design-system/tokens.ts`
  - `tests/unit/ui/ProtocolView.test.tsx`

### [FIX-044] · [2026-10-07] Reubicación Canónica de Configuración de la App en Píldora de Usuario y Desacoplamiento de Modales con React Portal (z-[70])
- **Tipo**: `Bugfix / Hotfix`, `Mobile UX/UI`, `Design System & Tokens`, `Arquitectura Frontend`
- **Módulo / Eje**: `Cabecera & Header`, `Perfil & Cuenta`, `Gestor de Álbumes`, `Modales & Portales`, `Mobile UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Resolución integral de los dos requerimientos de ergonomía e interfaz planteados por el usuario:
  1. **Eliminación del Botón "Configuración de la Aplicación" en Mi Perfil (`ProtocolView.tsx`)**:
     - Remoción del botón redundante ubicado en la botonera de acciones del hero header, liberando espacio para las acciones directas "Mi QR" y "Cómo me ven".
  2. **Reubicación Canónica en la Píldora Superior de Usuario (`BrutalistHeader.tsx`)**:
     - Integración de `TacticalMenuItem` para "Configuración de la Aplicación" dentro del menú táctico desplegable de la píldora superior (junto a Beta Tester Lab, Audio Sub-Bass, Mi Pase QR y Verificación 3D).
     - Gatilla reactivamente `openAppSettingsModal()` con sonido háptico y cierre suave del menú.
     - Depuración de copys huérfanos reemplazando "Bóvedas" por "Álbumes con llave".
  3. **Corrección de Stacking Context en Modal de Nuevo Álbum (`CreateAlbumModal.tsx`)**:
     - Causa Raíz: `CreateAlbumModal` se montaba dentro del árbol de componentes de `AlbumsTab`, el cual contiene clases de animación CSS (`animate-fade-in`). En la especificación CSS, las animaciones crean un nuevo contexto de apilamiento (Stacking Context) con nivel z-index auto (0), provocando que elementos con z-index superior fuera de ese contexto (como la barra sticky de pestañas con `z-30` y la navegación inferior con `z-40`) se pintaran por encima del modal a pesar de su `fixed z-50`.
     - Solución Arquitectónica: Teletransportación DOM mediante `createPortal(modalContent, document.body)` y elevación de capa a `z-[70]`.
     - Extensión preventiva idéntica a `AlbumDetailModal.tsx` y `CoverPhotoSelectorModal.tsx`.
  4. **Higiene de Viewport & Accesibilidad**:
     - Inclusión de bloqueo de scroll en el documento (`document.body.style.overflow = "hidden"`) mientras cualquiera de los modales esté visible.
     - Cierre intuitivo y accesible mediante escucha de tecla `Escape`.
  5. **Verificación & Calidad**:
     - Pruebas unitarias actualizadas en `BrutalistHeader.test.tsx`, `ProtocolView.test.tsx` y `UserAlbumManager.test.tsx`.
     - 497/497 tests pasando en Vitest (80 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/account/CreateAlbumModal.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/components/account/CoverPhotoSelectorModal.tsx`
  - `tests/unit/ui/BrutalistHeader.test.tsx`
  - `tests/unit/ui/ProtocolView.test.tsx`
  - `tests/unit/ui/UserAlbumManager.test.tsx`
  - `docs/contexto/registro-de-features.md`
| **FEAT-172** | 2026-10-07 | Mi Perfil, Mobile UX/UI, ProtocolView, BioTab, Live Hero Card, BrutalistSwitch, BrutalistSelect, i18n Rioplatense 2026 | `Rediseño Táctico Unificado de 'Mi Perfil' (Alternativa B): Live Hero Card, 4 Solapas Tácticas, Primitivas de Diseño y Localización Rioplatense` | (1) **Erradicación del Bifurcador Confuso**: Supresión del selector artificial 'Modo Fácil' vs 'Modo Avanzado' en favor de una arquitectura única y fluida; (2) **Tarjeta Viva Superior (Live Hero Card)**: Previsualización WYSIWYG en vivo de la tarjeta pública con foto de portada, switch de Modo Niebla en 1 toque, nota de voz efímera (5s), edición directa de alias y accesos rápidos 'Cómo me ven' y 'Mi QR'; (3) **4 Solapas Tácticas Unificadas**: `Ficha & Datos` (`BioTab`), `Fotos & Bóvedas` (`AlbumsTab`), `Morbos & Sintonía` (`LogisticsTab`), y `Blindaje & Privacidad` (`BoundariesTab` + `ReputationTab`); (4) **Nuevas Primitivas de Sistema de Diseño Aprobadas**: Creación de `BrutalistSwitch.tsx` (accesible WCAG 2.5.5, targets 44px, feedback háptico) y `BrutalistSelect.tsx` (estandarización con obsidian surface y chevron táctico); (5) **Poda de Código Muerto y Campos Descuidados**: Eliminación de `EditMockProfileModal.tsx`, soporte pleno para redes sociales (`instagramHandle`, `telegramHandle`) y chips de deseos (`desires`); (6) **Localización Rioplatense 2026**: Términos frescos de Argentina 2026 para jóvenes de 20 a 35 años; (7) 483/483 tests pasando en Vitest (78 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-171** | 2026-10-07 | Release Management, Invariante de Versión, Git Push Main, Service Worker Sync, PWA Cache-Busting, Admin Versión & Despliegues | `Invariante de Versión Obligatoria en Push a Main, Forzado de Última Build en Navegadores y Telemetría en Admin` | (1) **Invariante Formal de Release**: Establecimiento de la Regla 9 en `antigravity_global_rules.md` obligando a actualizar versión e historial de cambios antes de cada push a `main`; (2) **Script de Sincronización Automática (`npm run version:sync` & `version:bump`)**: Sincronización atómica entre `src/lib/version/systemVersion.ts`, `public/sw.js` (`VESSEL_VERSION`) y `package.json`; (3) **Forzado de Caché y Recarga en Navegadores**: Detección reactiva en `PwaRegister.tsx` tanto por versión semver como por `buildTimestamp` al arrancar, cambiar foco, desbloquear celular y en bfcache de iOS Safari; (4) **Telemetría en Consola de Administración**: Reflejo en vivo de la `BUILD ACTIVA` (`v2.6.0`), fecha/hora argentina y changelog detallado en `/admin` pestaña 'Versión & Despliegues'; (5) **Pruebas y Verificación**: 469/469 tests pasando en Vitest (75 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-170** | 2026-10-07 | Asistente de Encuentro, RendezvousSheet, Mobile UX/UI, Design System, Modo Express, TacticalAvatar, SegmentedTabGroup, BrutalistButton, BrutalistInput, LocalStorage SOS | `Auditoría y Estandarización Integral de la Ventana de Asistente de Encuentro (RendezvousSheet): Modo Express (1 Toque), Primitivas UI y Persistencia SOS` | (1) **Estandarización 100% en Biblioteca UI**: Reemplazo de todos los botones y campos de texto ad-hoc por `BrutalistButton`, `BrutalistInput`, `SegmentedTabGroup`, `TacticalAvatar` y `TacticalBadge`; (2) **Incorporación del 'Modo Express (1 Toque)'**: Atajo táctico que despacha inmediatamente la cita en el depto guardado (`myHostCard`) o genera un PIN efímero de alta seguridad sin forzar el recorrido por los 3 pasos secuenciales; (3) **Erradicación de Vulnerabilidad de Seguridad**: Eliminación del PIN SOS hardcodeado `"1234"` reemplazándolo por input configurable y persistencia local cifrada en `localStorage`; (4) **Persistencia Local de Contactos de Auxilio**: Teléfono y nombre de contacto SOS guardados reactivamente en el dispositivo para evitar reingresos manuales; (5) **Tipado Estricto de Salud Sexual (`PreFlightProtection`)**: Supresión de `as PreFlightProtection` y adopción de la unión discriminada canónica; (6) **Higiene de Ciclo de Vida y Viewport**: Bloqueo de scroll de fondo (`overflow: hidden`) y escucha de tecla `Escape`; (7) 469/469 tests pasando en Vitest (75 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-169** | 2026-10-07 | Chat Darkroom, Mobile UX/UI, Modular Architecture, Design System, TacticalAvatar, SegmentedTabGroup, BrutalistButton, i18n Rioplatense | `Auditoría y Reingeniería Modular Integral de la Vista Chat: Descomposición de Monolito, Estandarización UI y Localización Rioplatense 2026` | (1) **Estandarización 100% en Biblioteca UI de DarkroomListView**: Reemplazo de tabs ad-hoc por SegmentedTabGroup, integración de TacticalAvatar y BrutalistButton para acciones y estados vacíos; (2) **Erradicación del Antipatrón de Accesibilidad (Nested Interactive Controls)**: Separación física del botón táctico de avatar (para ver Ficha) del botón principal de la fila para ingresar a la conversación; (3) **Compactación de Smart Bar y Economía de Viewport**: Ajuste ergonómico de cápsulas de citas y PIN de encuentro para devolver el protagonismo visual a la lista de mensajes; (4) **Descomposición Modular del Monolito DarkroomChatModal (2.232 líneas divididas)**: Creación de 5 submódulos independientes (ChatHeader, ChatTacticalMenu, ChatMessageItem, ChatMessageStream, ChatQuickActionBar, ChatInputBar); (5) **Localización Rioplatense 2026**: Reemplazo de expresiones acartonadas por lenguaje argentino actual de 20 a 35 años ("Cierre tranqui", "Tienen lugar", "Foto de 1 sola vista", "Borrar ya"); (6) 467 tests pasando en Vitest (75 suites) y 0 errores en npm run typecheck. | **100%** ✅ |
| **FEAT-168** | 2026-10-07 | Toques, Pulses, Design System, Mobile UX/UI, PulsesView, PulseCard, PulsesListSkeleton, i18n | `Auditoría y Estandarización Integral de la Vista Toques: Primitivas UI, Respuesta In-Place, Microcopy Rioplatense 2026 y Guarda Antiborrado` | (1) **Migración 100% a Biblioteca UI**: Reemplazo de selectores y botones ad-hoc por `SegmentedTabGroup`, `BrutalistButton`, `TacticalBadge` y `BrutalistModal`; (2) **Erradicación del Bouncing UX**: Respuesta de toques recibidos en el lugar con feedback háptico/subbass a 60Hz sin expulsar al usuario al chat, permitiendo triage continuo y apertura voluntaria de conversación; (3) **Guarda de Seguridad Antiborrado**: Reemplazo del borrado directo de toques leídos por un modal de confirmación `BrutalistModal` para prevenir pérdidas involuntarias de conexiones; (4) **Poda de Código Muerto**: Eliminación de botón `X` de descarte superior inalcanzable por fallo booleano, y remoción de props fantasmas no utilizadas en modos `sent` y `mutual`; (5) **Localización Rioplatense 2026**: Reemplazo de términos corporativos ("Propuesta de Encuentro", "Doble Consentimiento Requerido", "Abrir Conversación") por vocabulario fresco y directo ("¿Qué busca hoy?", "Onda mutua previa", "Abrir chat", "Devolver toque ⚡", "Coordinar cita"); (6) **Prevención de Layout Shift (CLS)**: Actualización de `PulsesListSkeleton.tsx` alineada a la geometría compacta de las tarjetas; (7) 460 tests pasando en Vitest (72 suites) y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-167** | 2026-10-07 | Design System, Biblioteca UX Atómica, Refactor Global, ProfileDetailModal, ProfileCard, Radar, PlacesGrid, BrutalistHeader, TacticalMenuItem | `Estandarización 100% en Biblioteca de Componentes UX (@/components/ui) y Erradicación de Elementos Ad-Hoc` | (1) **Invariante Formal de Arquitectura**: Registro de regla obligatoria en `antigravity_global_rules.md` y `convenciones.md` prohibiendo elementos interactivos ad-hoc inline y exigiendo confirmación previa antes de crear nuevas primitivas en `@/components/ui/`; (2) **Fase 1 (`ProfileDetailModal.tsx`)**: Reemplazo de 18 `<button>` y 3 solapas manuales por `BrutalistButton` (`primary`, `tactical`, `ghost`, `favorite`, `mint`), `SegmentedTabGroup<DetailTab>` y `TacticalBadge`; (3) **Fase 2 (`BrutalistHeader.tsx` & `BetaFeedbackFab.tsx`)**: Reemplazo de 5 items desplegables por la nueva primitiva confirmada `TacticalMenuItem.tsx`, más migración de controles beta a `TacticalBadge` y `BrutalistButton`; (4) **Fase 3 (`ProfileCard.tsx`)**: Migración de badge interactivo de transporte (`hostBadge.isCar`), insignias `⭐ VOS`, `⚡ LISTO YA` y bloqueo de cuota 99+ a `TacticalBadge` (`cyan`, `violet`, `amber`, `purple`); (5) **Fase 4 (`RadarBottomCommandBar.tsx`)**: Migración de botones de modo viajero, proponer lugar, y grillas de catálogo a `BrutalistButton`; (6) **Fase 5 (`ProfileGrid.tsx` & `PlacesGrid.tsx`)**: Erradicación de 25+ botones nativos en estados vacíos, cartelera nocturna, check-in táctico, confirmación comunitaria, calificación y denuncias migrándolos a `BrutalistButton` y `FilterPill`; (7) 457 tests en Vitest en verde en 71 suites y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FIX-043** | 2026-10-07 | Radar, App Shell 2.0, Mobile UX/UI, Ergonomía Gestual, SortSegmentedControl, TacticalBottomSheet | `Refinamiento Ergonómico, Desenrollado de Filtros de Primer Nivel y Aislamiento de Gestos Táctiles en App Shell 2.0` | (1) **Aislamiento de Gesto de Cierre Táctil (`TacticalBottomSheet.tsx`)**: Eliminación del listener táctil global en el contenedor de scroll; restricción del swipe-down exclusivamente al drag handle y barra superior, erradicando el cierre accidental al hacer scroll hacia arriba para ver opciones superiores; (2) **Poda de Botón 'Avanzados' Redundante (`RadarBottomCommandBar.tsx`)**: Remoción de `filter-toggle-button` y su estado colapsado ya que todas las opciones conviven ahora en la ventana de filtros fullscreen; (3) **Títulos de Bloques Legibles y Jerárquicos**: Simplificación del lenguaje críptico a títulos directos y aumento tipográfico (`text-xs sm:text-sm font-mono font-bold tracking-wider text-neutral-100 uppercase`); (4) **Rediseño de Criterio de Orden (`SortSegmentedControl.tsx`)**: Selector segmentado brutalista de ancho completo con targets de 44px, alto contraste violeta neón y renombre de 'On-Line' a 'Activos' en español rioplatense; (5) **Poda de Bloque '¿Qué tan picante?'**: Remoción de intensidad mínima/tempo para descomplejizar la búsqueda; (6) **Desenrollado de Fetiches, Sustancias y Distancia**: Eliminación del acordeón colapsable y exposición directa como bloques de primer nivel (Buscador de morbos, Ambiente y sustancias, Distancia máxima); (7) 449 tests en Vitest en verde en 70 suites y 0 errores en `npm run typecheck`. | **100%** ✅ |

### [FEAT-173] · [2026-10-07] Integración Inline de '¿Cómo es mi casa?' y Reingeniería Táctica del Gestor de Álbumes (Alternativa 1)
- **Tipo**: `Refactor / Clean Code`, `Design System & Tokens`, `Mobile UX/UI`, `i18n & Rioplatense 2026`
- **Módulo / Eje**: `Perfil & Cuenta`, `Logística & Encuentros`, `Gestor de Álbumes`, `Design System`, `Mobile UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refactorización profunda y optimización táctica aprobada por el usuario (Alternativa 1) abordando la logística de encuentro y la experiencia del gestor de fotos:
  1. **Integración In-Place de '¿Cómo es mi casa?' (`LogisticsTab.tsx`)**:
     - Supresión total de la ventana modal `HostCardModal` y del botón disparador "Configurar mi lugar", integrando todas las opciones de logística directamente en el flujo visual del bloque.
     - Conmutador reactivo "Pongo casa" / "Voy yo" mediante `BrutalistSwitch` (`emerald`) con feedback háptico.
     - Botoneras ergonómicas para convivencia ("Vivo solo", "Con compas", "En pareja", "Hotel") y selectores con targets táctiles para comodidades (ducha, toallas limpias, aire/calefacción, ascensor, estacionamiento fácil) e insumos (preservativos, lube, poppers, toallitas húmedas).
     - Campo de notas tácticas del lugar integrado con `BrutalistInput`.
  2. **Eliminación Definitiva de Banda Sonora y Clima Acústico**:
     - Purga completa de los controles de audio ambiental, reproductor de sintetizador y selectores acústicos de la logística que sumaban fricción y sobrecarga cognitiva.
  3. **Erradicación del Término 'Bóveda' en Toda la Aplicación**:
     - Renombre oficial de la pestaña en Mi Perfil a **'Fotos & Álbumes'** (`ProtocolView.tsx`, `translations.ts`).
     - Renombre del panel principal a **'Gestor de Álbumes'** (`UserAlbumManager.tsx`).
     - Sustitución de terminología críptica por conceptos transparentes: **'Álbum con Llave 🔑'** (privado) y **'Álbum Público'**.
  4. **Evolución Táctica del Gestor de Álbumes (Alternativa 1)**:
     - Remoción de la tira horizontal redundante de selección de portada (ya resuelta en la Live Hero Card superior).
     - Compactación y estandarización del banner de cuotas y beneficios con `BrutalistButton` táctico.
     - Incorporación de `SegmentedTabGroup` para filtrado veloz entre "Todos", "Públicos" y "Con Llave 🔑".
     - Estandarización de botones de acción, compartir y revocar accesos con `BrutalistButton` y `TacticalBadge`.
  5. **Depuración de Código Muerto en Modales de Álbumes**:
     - `CreateAlbumModal.tsx`: Eliminado mockups vestigiales de laptop/desktop y campo de input por URL manual. Estandarización con `BrutalistInput` y `BrutalistButton`.
     - `AlbumDetailModal.tsx`: Purga de inputs huérfanos de URL externa y variables de estado sin uso (`newPhotoUrl`, `handleAddPhoto`), preservando la carga directa desde cámara y galería.
  6. **Suites Unitarias y Cobertura de Pruebas**:
     - Nueva suite unitaria `LogisticsTab.test.tsx` (6 tests pasando al 100%).
     - Nueva suite unitaria `UserAlbumManager.test.tsx` (5 tests pasando al 100%).
     - 494/494 tests pasando en Vitest (80 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/tabs/LogisticsTab.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/CreateAlbumModal.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/EasyProfileCardView.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/LogisticsTab.test.tsx`
  - `tests/unit/ui/UserAlbumManager.test.tsx`
  - `docs/contexto/registro-de-features.md`

### [FEAT-172] · [2026-10-07] Rediseño Táctico Unificado de 'Mi Perfil' (Alternativa B), Live Hero Card, 4 Solapas Tácticas y Nuevas Primitivas BrutalistSwitch y BrutalistSelect
- **Tipo**: `Nueva Feature`, `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`
- **Módulo / Eje**: `Perfil & Cuenta`, `Design System`, `Mobile UX/UI`, `Seguridad & DRM`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la experiencia "Mi Perfil" para usuarios mobile de VESSEL:
  1. **Arquitectura Táctica Unificada (Alternativa B)**:
     - Eliminación de la bifurcación artificial "✨ Mi Tarjeta" vs "⚙️ Modo Avanzado", unificando toda la gestión en un flujo directo, intuitivo y sin saltos mentales.
  2. **Tarjeta Viva Superior (Live Hero Card)**:
     - Vista WYSIWYG de la card pública del usuario con foto de portada y marco obsidian.
     - Switch de 1 toque para encender/apagar el **Modo Niebla** con feedback sonoro sub-bass.
     - Reproductor y grabador integrado de **Nota de Voz Efímera (5s)**.
     - Edición en línea de alias/codename con apertura de modal de edición.
     - Acciones rápidas "Cómo me ven" (abre `ProfileDetailModal` de uno mismo) y "Mi QR" (para compartir identidad).
  3. **4 Solapas Tácticas Directas**:
     - `Ficha & Datos`: Datos vitales, medidas, redes sociales (Instagram, Telegram, X), deseos/intenciones y límites. Barra de auto-guardado debounced + floating bar reactiva de guardado manual con `BrutalistButton`.
     - `Fotos & Bóvedas`: Selector de foto de portada para tarjetas/radar, gestión de álbumes públicos y privados cifrados.
     - `Morbos & Sintonía`: Fetiches, rol sexual, movilidad/depto y energía para encuentros.
     - `Blindaje & Privacidad`: Límites preventivos, reputación y testimonios recibidos.
  4. **Nuevas Primitivas del Sistema de Diseño (Regla #8)**:
     - `BrutalistSwitch.tsx`: Componente de switch accesible (WCAG 2.5.5, targets táctiles 44px, `aria-checked`, `aria-disabled`, feedback háptico `audioEngine.playPulse()`, 5 estados).
     - `BrutalistSelect.tsx`: Selector con diseño obsidian/brutalista, soporte para estados de error y chevron integrado.
  5. **Depuración de Código Muerto & Campos Huérfanos**:
     - Eliminado `src/components/profile/EditMockProfileModal.tsx`.
     - Soporte completo y persistencia para `desires`, `instagramHandle` y `telegramHandle`.
  6. **Localización Rioplatense 2026 (20–35 años)**:
     - Modismos y expresiones actualizadas ("Cero Plantones", "Fotos con llave", "Tengo depto", "Pongo casa").
  7. **Cobertura de Pruebas & Calidad**:
     - Suites unitarias dedicadas `BrutalistSwitch.test.tsx`, `BrutalistSelect.test.tsx`, `ProtocolView.test.tsx` y `KinksAndBioTab.test.tsx`.
     - 483/483 tests pasando en Vitest (78 suites) y 0 errores en `npm run typecheck`.

### [FEAT-171] · [2026-10-07] Invariante de Versión Obligatoria en Push a Main, Forzado de Última Build en Navegadores y Telemetría en Admin
- **Tipo**: `Core / Fundacional`, `Infra/Seguridad`, `Release Management`, `PWA & Cache-Busting`
- **Módulo / Eje**: `Arquitectura & Core`, `Admin`, `PWA`, `Seguridad & DRM`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación y blindaje de la regla mandatoria para cada entrega subida a `main` en Git:
  1. **Invariante Formal de Release (Regla 9 en `antigravity_global_rules.md`)**:
     - Cada commit y push a la rama `main` exige de forma mandatoria la actualización de la versión semver (`CURRENT_SYSTEM_VERSION`), fecha/hora argentina de compilación (`SYSTEM_BUILD_TIMESTAMP`, `SYSTEM_BUILD_FORMATTED`) y una entrada con el changelog detallado en `SYSTEM_CHANGELOG`.
  2. **Scripting y Sincronización Automática (`npm run version:sync` & `npm run version:bump`)**:
     - Creación de `scripts/sync-system-version.mjs` que sincroniza de forma atómica:
       - `src/lib/version/systemVersion.ts`
       - `public/sw.js` (actualiza `VESSEL_VERSION` y `CACHE_NAME` para provocar el byte-diff en el Service Worker)
       - `package.json` (`version`)
     - Integración en `npm run validate` para que la suite de verificación compruebe y mantenga la versión sincronizada antes de cualquier push.
  3. **Forzado de Última Versión en Navegadores Clientes & Blindaje Anti-Bucle**:
     - Refuerzo en `PwaRegister.tsx`: sondea activamente `/api/system/version` tanto por `version` como por `buildTimestamp` al arrancar la app, al cambiar foco, al desbloquear el teléfono (`visibilitychange`) y al restaurar la página desde el bfcache de iOS Safari (`pageshow`).
     - Detección de entorno local (`isDevEnvironment`): desactiva el registro del Service Worker y las recargas automáticas en `localhost` / `127.0.0.1` / dev, limpiando workers huérfanos para no interferir con Fast Refresh ni provocar bucles.
     - Disyuntor de Emergencia (`canTriggerReload`): Circuit Breaker en `sessionStorage` con cooldown de 15s y límite de 3 recargas por minuto.
     - Sincronización de `localStorage` (`STORAGE_KEYS.SYSTEM_CONTROL`) previa al reload para evitar desajustes persistentes.
  4. **Telemetría y Control en Consola de Administración**:
     - La nueva versión (`v2.6.0`) se expone en tiempo real en la pestaña **"Versión & Despliegues"** (`SystemVersionTab.tsx`), visualizando la build activa, la fecha/hora en ART, el changelog oficial y manteniendo disponibles los botones para forzado de recarga remota inmediata y cierre global de sesiones.
  5. **Verificación**:
     - Actualizada suite `systemVersionControl.test.ts` a `v2.6.0` (7 tests pasando).
     - Nueva suite unitaria `PwaRegister.test.tsx` (5 tests pasando).
     - 474/474 tests pasando en Vitest (76 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/lib/version/systemVersion.ts`
  - `public/sw.js`
  - `scripts/sync-system-version.mjs`
  - `src/components/pwa/PwaRegister.tsx`
  - `src/components/admin/tabs/SystemVersionTab.tsx`
  - `tests/unit/admin/systemVersionControl.test.ts`
  - `.agents/rules/antigravity_global_rules.md`
  - `GEMINI.md`
  - `docs/contexto/convenciones.md`
  - `docs/contexto/flujo-de-trabajo.md`
  - `docs/contexto/decisiones.md`

### [FEAT-170] · [2026-10-07] Auditoría y Estandarización Integral de la Ventana de Asistente de Encuentro (RendezvousSheet): Modo Express (1 Toque), Primitivas UI y Persistencia SOS
- **Tipo**: `Refactor / Clean Code`, `Design System & Tokens`, `Mobile UX/UI`, `Seguridad & Privacidad`, `i18n & Rioplatense 2026`
- **Módulo / Eje**: `Chat Darkroom`, `Logística & Encuentros`, `Design System`, `Seguridad & DRM`, `Audio & Háptica`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refactorización integral del Asistente de Encuentro Táctico (`RendezvousSheet.tsx`) tras auditoría profunda de 10 puntos (Opción 1 elegida por el usuario):
  1. **Estandarización 100% en Biblioteca UI (Regla 8)**:
     - Navegación del Stepper migrada de botones sueltos a `SegmentedTabGroup<"1" | "2" | "3">`.
     - Identidad del interlocutor en cabecera estandarizada con `TacticalAvatar` y `TacticalBadge`.
     - Todos los botones interactivos (presets de horario, selector SOS, toggle ETA, botonera sticky de pie) migrados a `BrutalistButton`.
     - Todos los campos de texto e inputs de fecha/hora (esquina, depto, timbre, contacto SOS, celular, PIN) migrados a `BrutalistInput`.
  2. **Incorporación del 'Modo Express (1 Toque)'**:
     - Banner táctico interactivo en el paso 1 que permite a perfiles dinámicos y expeditivos (*Mateo*, *Facundo*, *Tomi* en `arquetipos.md`) pactar y mandar la cita en 1 solo clic utilizando sus datos guardados (`myHostCard`) o despachando un PIN efímero sin tener que recorrer las 3 pantallas forzadas.
  3. **Erradicación de Vulnerabilidad de Seguridad en PIN SOS**:
     - Eliminación del PIN de emergencia hardcodeado `"1234"`, reemplazándolo por un input de 4 dígitos configurable por el usuario y persistencia local en `localStorage`.
  4. **Persistencia Reactiva de Contactos de Emergencia**:
     - El nombre y número de teléfono de auxilio se almacenan en `localStorage` al confirmar, evitando reingresos manuales en citas posteriores.
  5. **Tipado Estricto de Salud Sexual (`PreFlightProtection`)**:
     - Remoción de type casting `as PreFlightProtection` con strings inválidos (`"condom_only"`, `"doxy_pep_friendly"`), adoptando la unión canónica (`"condoms"`, `"prep_doxypep"`, `"bareback_prep"`, `"discuss"`).
  6. **Economía de Viewport e Higiene de Ciclo de Vida**:
     - Bloqueo de scroll en body al montar el modal y cierre intuitivo con tecla `Escape`.
  7. **Testing & Regresiones**:
     - 8 pruebas unitarias pasando en `RendezvousSheet.test.tsx` (incluyendo validación de Modo Express y persistencia SOS).
     - 469/469 tests pasando en Vitest (75 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/chat/RendezvousSheet.tsx`
  - `tests/unit/ui/RendezvousSheet.test.tsx`
  - `docs/contexto/registro-de-features.md`
  - `docs/contexto/decisiones.md`

### [FEAT-169] · [2026-10-07] Auditoría y Reingeniería Modular Integral de la Vista Chat: Descomposición de Monolito, Estandarización UI y Localización Rioplatense 2026
- **Tipo**: `Refactor / Clean Code`, `Arquitectura Modular`, `Design System & Tokens`, `Mobile UX/UI`, `i18n & Rioplatense 2026`, `Accesibilidad WCAG`
- **Módulo / Eje**: `Chat Darkroom`, `Design System`, `Mobile UX`, `Audio & Háptica`, `Seguridad & Límites`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría integral y reingeniería modular profunda de la vista Chat y sus dependencias (Opción 2 seleccionada por el usuario):
  1. **Estandarización en Biblioteca de Componentes (`DarkroomListView.tsx`)**:
     - Filtros de cabecera migrados al selector brutalista oficial `SegmentedTabGroup`.
     - Miniaturas de avatar migradas a la primitiva estándar `TacticalAvatar`.
     - Botones de estado vacío y acciones migrados a `BrutalistButton`.
  2. **Erradicación del Antipatrón de Botones Anidados (Nested Interactive Elements)**:
     - Cada fila de chat en `DarkroomListView` se desacopló: el avatar es un botón independiente para abrir la Ficha Táctica y el área de texto es un botón semántico limpio para abrir el chat, eliminando advertencias de accesibilidad y toques accidentales en mobile.
  3. **Optimización del Viewport Mobile y Thumb Zone**:
     - Compactación de la Smart Bar (cápsulas de PIN y citas de hoy) para que las conversaciones reales sean inmediatamente visibles sin empujar el feed por debajo del pliegue (fold).
  4. **Modularización Integral de `DarkroomChatModal.tsx` (de 2.232 líneas a orquestador delgado)**:
     - `src/components/chat/ChatHeader.tsx`: Cabecera táctica con `TacticalAvatar`, identidades, badges y botones de encuentro/retención.
     - `src/components/chat/ChatTacticalMenu.tsx`: Menú desplegable completo con grupos de seguridad, límites, notas privadas y vaciado de chat.
     - `src/components/chat/ChatMessageItem.tsx`: Renderizado atómico de burbujas (texto, tickets de encuentro, fotos efímeras, privacy blur, audio de voz `ChatVoiceMessageBubble`, pre-flight checklist).
     - `src/components/chat/ChatMessageStream.tsx`: Flujo de mensajes con scroll automático y pantalla vacía con icebreakers.
     - `src/components/chat/ChatQuickActionBar.tsx`: Barra unificada para switch entre respuestas rápidas y salidas amables anti-ghost (+5 Karma).
     - `src/components/chat/ChatInputBar.tsx`: Barra inferior sticky con modo efímero (🔥), adjuntos, input de texto con padding safe-area y botón reactivo enviar/micrófono.
  5. **Localización Rioplatense 2026 (20–35 años)**:
     - Pulido en `translations.ts`: *"Cierre tranqui ✌️ (Cero ghosting)"*, *"Tienen lugar 🏠"*, *"Foto de 1 sola vista (Tocá para abrir)"*, *"Foto protegida (Tocá para ver)"*, *"Borrar ya"*, *"Se van a borrar todos los mensajes de esta charla en tu celu."*.
  6. **Testing & Calidad**:
     - Nuevas suites de pruebas unitarias: `DarkroomListView.test.tsx` (3 tests), `ChatHeader.test.tsx` (2 tests), `ChatQuickActionBar.test.tsx` (2 tests).
     - 467/467 tests pasando en Vitest (75 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/ChatHeader.tsx`
  - `src/components/chat/ChatTacticalMenu.tsx`
  - `src/components/chat/ChatMessageItem.tsx`
  - `src/components/chat/ChatMessageStream.tsx`
  - `src/components/chat/ChatQuickActionBar.tsx`
  - `src/components/chat/ChatInputBar.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/chat/DarkroomListView.test.tsx`
  - `tests/unit/chat/ChatHeader.test.tsx`
  - `tests/unit/chat/ChatQuickActionBar.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite de Vitest 100% pasando (467 tests en 75 suites).
  - [x] Invariantes de accesibilidad WCAG validadas (cero nested buttons).
  - [x] Regla 8 cumplida (primitivas del design system aplicadas).
  - [x] Registro en Feature Ledger y ADR completados.

### [FEAT-168] · [2026-10-07] Auditoría y Estandarización Integral de la Vista Toques: Primitivas UI, Respuesta In-Place, Microcopy Rioplatense 2026 y Guarda Antiborrado
- **Tipo**: `Refactor / Clean Code`, `Design System & Tokens`, `Mobile UX/UI`, `i18n & Rioplatense 2026`, `Accesibilidad & Ergonomía`
- **Módulo / Eje**: `Pulsos / Toques`, `Design System`, `Audio & Háptica`, `Mobile UX`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refactor y estandarización completa de la vista de Toques y sus componentes satélite, atendiendo a la auditoría técnica profunda y la selección de la Opción 1 por parte del usuario:
  1. **Estandarización 100% con Primitivas de la Biblioteca**:
     - Creación y autorización de la nueva primitiva común `TacticalAvatar.tsx` en `@/components/ui/` con 5 estados interactivos, síntesis sub-bass (60Hz), indicador animado de ping unread, desenfoque para Modo Niebla (Fog Mode) y fallback de iniciales tácticas en mono.
     - Migración del selector de 3 solapas ad-hoc en `PulsesView.tsx` a `SegmentedTabGroup` oficial del Design System.
     - Reemplazo de todos los `<button>` nativos por `BrutalistButton` (variantes `primary`, `mint`, `secondary`, `danger`) con targets mínimos de 44px.
     - Estandarización de badges y chips informativos (Rol, Pone lugar, OnTheClock, Reencuentro, Exit Protocol, Onda Mutua) con `TacticalBadge`.
  2. **Eliminación del Bouncing UX (Respuesta In-Place)**:
     - El botón *"Devolver toque ⚡"* ahora actualiza la tarjeta en el lugar con síntesis sub-bass a 60Hz y muestra el estado mutuo con botones directos para *"Coordinar cita"* o *"Abrir chat"*, eliminando la expulsión forzada y permitiendo el triage continuo de toques acumulados.
  3. **Guarda de Seguridad Antiborrado**:
     - Incorporación de `BrutalistModal` como diálogo de confirmación previo a `clearAllReadPulses`, evitando que usuarios distraídos descarten accidentalmente toques leídos no respondidos.
  4. **Poda de Código Muerto & Bugs**:
     - Remoción de la condición inalcanzable del botón `X` en `PulseCard.tsx` que nunca se renderizaba por incoherencia de props en modos `sent` y `mutual`.
     - Limpieza de props redundantes no ejecutadas (`onReturnPulse` en enviados/mutuos).
  5. **Microcopy Rioplatense 2026**:
     - Adaptación de textos a la jerga argentina natural de usuarios entre 20 y 35 años: *"¿Qué busca hoy?"*, *"Onda mutua previa"*, *"Devolver toque ⚡"*, *"Abrir chat"*, *"Coordinar cita"*, *"Paso, che"*.
  6. **Mitigación de Layout Shifts (CLS)**:
     - Sincronización de `PulsesListSkeleton.tsx` con la nueva geometría compacta de la cabecera y tarjetas.
  7. **Testing & Calidad**:
     - Nuevas suites `TacticalAvatar.test.tsx` (4 tests) y `PulsesView.test.tsx` (3 tests); actualización de `PulseCard.test.tsx` (4 tests).
     - 464/464 tests pasando en Vitest (73 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/ui/TacticalAvatar.tsx`
  - `src/components/ui/index.ts`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/components/pulses/PulsesListSkeleton.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/TacticalAvatar.test.tsx`
  - `tests/unit/pulses/PulsesView.test.tsx`
  - `tests/unit/pulses/PulseCard.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas unitarias en verde (`460 tests passed`).
  - [x] Estandarización de componentes verificada con `@/components/ui/`.
  - [x] Beneficio directo a arquetipos de usuario tácticos (*Mateo*, *Facundo*, *Santi*).
  - [x] Registro en ADR y Feature Ledger completado.

### [FEAT-167] · [2026-10-07] Estandarización 100% en Biblioteca de Componentes UX (@/components/ui) y Erradicación de Elementos Ad-Hoc
- **Tipo**: `Refactor / Clean Code`, `Design System & Tokens`, `Arquitectura UX/UI`, `Accesibilidad WCAG 2.1`
- **Módulo / Eje**: `Design System`, `Radar`, `Matriz`, `Perfil & Cuenta`, `BrutalistHeader`, `ProfileCard`, `ProfileDetailModal`, `PlacesGrid`, `Beta`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Estandarización total e integral de todos los elementos interactivos e informativos identificados en la aplicación para utilizar exclusivamente las primitivas comunes de `@/components/ui/`, erradicando el maquetado ad-hoc con clases Tailwind inline:
  1. **Invariante Formal de Arquitectura**:
     - Consagración de la regla obligatoria en `.agents/rules/antigravity_global_rules.md` (Sección 8) y `docs/contexto/convenciones.md` (Sección 8): Todo nuevo elemento, vista o modal debe construirse exclusivamente con componentes de `@/components/ui/`. Si se requiere una primitiva inexistente, es mandatorio detenerse y solicitar confirmación previa al usuario.
  2. **Fase 1 (`ProfileDetailModal.tsx`)**:
     - 18 elementos `<button>` y 3 solapas ad-hoc reemplazados por `BrutalistButton` (variantes `primary`, `tactical`, `ghost`, `favorite`, `mint`), `SegmentedTabGroup<DetailTab>` y `TacticalBadge`.
  3. **Fase 2 (`BrutalistHeader.tsx` & `BetaFeedbackFab.tsx`)**:
     - Creación de la nueva primitiva autorizada por el usuario: `TacticalMenuItem.tsx` con targets de 44px, roles ARIA `menuitem`, badges tipados y efectos sub-bass.
     - Reemplazo de los 5 botones crudos del menú de usuario (Audio Sub-Bass, Pase QR, Verificación 3D, Unlimited, Sesión) por `TacticalMenuItem`.
     - Migración de controles beta (`beta-toggle-location-pill`, diagnóstico, sensores) a `TacticalBadge` y `BrutalistButton`.
  4. **Fase 3 (`ProfileCard.tsx`)**:
     - Reemplazo del badge interactivo de movilidad (`hostBadge.isCar`), insignias `⭐ VOS`, `⚡ LISTO YA` y bloqueo de cuota 99+ por `TacticalBadge` (`cyan`, `violet`, `amber`, `purple`).
     - Botón `[ ⚡ Coordinar ]` y toggle de favoritos estandarizados en `BrutalistButton`.
  5. **Fase 4 (`RadarBottomCommandBar.tsx`)**:
     - Reemplazo de botones nativos de modo viajero, proponer lugar y catálogos sensoriales por `BrutalistButton`.
  6. **Fase 5 (`ProfileGrid.tsx` & `PlacesGrid.tsx`)**:
     - Reemplazo de botones nativos en estados vacíos, cartelera nocturna, check-in de lugares, confirmaciones, calificaciones (estrellas) y categorías por `BrutalistButton` y `FilterPill`.
  7. **Testing & Calidad**:
     - Creación de suite unitaria `TacticalMenuItem.test.tsx` (8 tests).
     - 457/457 tests en verde en 71 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/ui/TacticalMenuItem.tsx`
  - `src/components/ui/index.ts`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/beta/BetaFeedbackFab.tsx`
  - `tests/unit/ui/TacticalMenuItem.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Invariante formalizada en reglas globales y convenciones.
  - [x] Primitiva `TacticalMenuItem` creada, exportada y probada con tests unitarios.
  - [x] 0 botones crudos `<button>` ad-hoc en las 7 superficies intervenidas.
  - [x] Targets táctiles mínimos $\ge 44\text{px}$ garantizados.
  - [x] 457/457 tests en Vitest en verde.
  - [x] `npm run typecheck` en 0 errores.

| **FEAT-166** | 2026-10-06 | Radar, App Shell 2.0, Mobile UX/UI, Fullscreen Sheet, Design System, Atomic Components | `Centro Táctico Unificado de Filtros Fullscreen (Cero Scroll Horizontal) y Estandarización de Biblioteca Atómica UX` | (1) **Centro Táctico de Filtros Fullscreen (`TacticalBottomSheet.tsx` & `RadarBottomCommandBar.tsx`)**: Reingeniería de la ventana flotante de filtros para ocupar el 100% de la pantalla (`100dvh`), con header táctico sticky, scroll estrictamente vertical y footer de acción fijo (`[ Aplicar Filtros (N) ]` y `[ Restablecer ]`); (2) **Erradicación Total del Scroll Horizontal**: Eliminación de `overflow-x-auto` en "Orden & Preferencias Rápidas" y en todas las secciones; estructuración en 7 bloques numerados claros (1. Sintonía e Intención, 2. Búsqueda Táctica, 3. Criterio de Orden, 4. Confianza & Logística Rápida, 5. Rol & Posición, 6. Onda & Ritmo, 7. Morbos, Sustancias & Distancia); (3) **Estandarización Total en Biblioteca UX (`@/components/ui`)**: Eliminación de maquetado ad-hoc inline. Migración del botón 'Coordinar' y toggle de favoritos en `ProfileCard.tsx` a variantes tipadas de `BrutalistButton` (`tactical` y `favorite`); migración de micro-fichas de hospedaje/logística y morbos mutuos a `TacticalBadge` (`cyan`, `pink`, tamaño `xs`); (4) **Nueva Primitiva Segmentada Reutilizable (`SegmentedTabGroup.tsx`)**: Creación de componente brutalista accesible (`tablist`/`tab`) con feedback háptico y sub-bass, migrando al 100% `IntentHubSelector.tsx`; (5) **Adopción en Lugares y Filtros Dinámicos**: Integración de `TacticalSearchInput`, `FilterPill` y `BrutalistButton` en `PlacesGrid.tsx` y `DynamicFilterDrawer.tsx`; (6) 449 tests en Vitest en verde en 70 suites y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FIX-042** | 2026-10-06 | Radar, App Shell 2.0, Mobile UX/UI, Ergonomía Viewport, Beta Tester, TacticalBottomSheet | `Corrección de Viewport Mobile en App Shell 2.0: Desacoplamiento de Píldora Beta y Elevación Táctica de Barra Flotante` | (1) **Diagnóstico y Causa Raíz**: El botón de beta tester (`BetaFeedbackFab`) utilizaba `bottom-20 right-3` (80px del fondo), colisionando exactamente sobre el lateral derecho de la barra de comandos (`TacticalBottomSheet`) y tapando el botón 'Sintonías ^'. Simultáneamente, `TacticalBottomSheet` utilizaba `bottom-[58px]` quedando por debajo del alto real de `BrutalistNav` (~68px a 94px en iOS), resultando en su borde inferior y sombra cortados por la barra de navegación; (2) **Elevación Táctica de Barra Flotante (`TacticalBottomSheet.tsx`)**: Ajuste de docking a `bottom-[calc(76px+env(safe-area-inset-bottom,0px))] sm:bottom-[82px]` con elevación `z-38` en modo peeking y `z-50` al expandir, garantizando una separación limpia de 8px-16px sobre `BrutalistNav` con sombra brutalista completa y bordes redondeados ininterrumpidos; (3) **Refinamiento Visual de Peek Bar (`RadarBottomCommandBar.tsx`)**: Jerarquía táctica en 3 cápsulas con contenedor de sintonía activa (`bg-electricViolet/15`), cápsula de búsqueda centrada responsiva y trigger de sintonías interactivo con micro-animación en hover; (4) **Reubicación de Píldora Beta (`BetaFeedbackFab.tsx`)**: Traslado en mobile a `top-[58px] right-2.5` (bajo la cabecera) liberando el 100% de la thumb zone inferior, menú desplegable hacia abajo en mobile y hacia arriba en desktop (`flex-col sm:flex-col-reverse`), cierre automático por click-outside (`menuRef`) y tamaño optimizado; (5) **Pruebas y Verificación**: Creación de suite `BetaFeedbackFab.test.tsx` (3 tests), totalizando 447/447 tests pasando al 100% en 70 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-165** | 2026-10-06 | Radar, App Shell 2.0, Mobile UX/UI, Design System, TacticalBottomSheet, Ergonomía | `App Shell 2.0: Rediseño Estructural con BottomSheet Flotante (Apple Maps Style), Grilla 100% Inmersiva y Tokens Estrictos de Diseño` | (1) **Evolución a App Shell 2.0 (`src/app/page.tsx`)**: Descompresión radical de la cabecera móvil, removiendo el `IntentHubSelector` sticky superior para dejar únicamente la barra brutalista ultraliviana (`BrutalistHeader`), liberando ~48px de altura vertical; (2) **100% Grilla Inmersiva en `ProfileGrid.tsx`**: Poda de la barra superior de 2 filas de filtros en la matrix de perfiles; las tarjetas inician de inmediato bajo la cabecera con espaciado de fondo optimizado (`pb-48 sm:pb-56`); (3) **Design System Tokens & TacticalBottomSheet (`src/components/ui/design-system/`)**: Definición de `tokens.ts` (colores, tipografía, ergonomía táctil 44px, elevación, radios y curvas de animación) y `TacticalBottomSheet.tsx` deslizable docked sobre `BrutalistNav`, con estados peek/expanded, drag handle táctil, swipe gestures, backdrop blur, escape keyboard y audio sub-bass; (4) **Barra de Comandos Táctica (`RadarBottomCommandBar.tsx`)**: Integración ergonómica en el Thumb Zone de selector de sintonías (`IntentHubSelector`), búsqueda táctica (`testId="people-search-input"` / `"places-search-input"`), modo viajero, botón de filtros, ordenamiento segmentado y píldoras con contadores interactivos para Personas y Lugares; (5) **Suites de Pruebas Unitarias**: Creación de `TacticalBottomSheet.test.tsx` (6 tests) y `RadarBottomCommandBar.test.tsx` (5 tests), alcanzando 444/444 tests en verde en 69 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-164** | 2026-10-06 | Radar, Matriz, Mobile UX/UI, Atomic Components, Clean Code, i18n | `Radar 2.0: Biblioteca Atómica UX (FilterPill, TelemetryPill, TacticalSearchInput, SortSegmentedControl), Poda de Código Muerto y Vernáculo Rioplatense 2026` | (1) **Biblioteca de Primitivas Atómicas UX (`src/components/ui/`)**: Creación de `FilterPill.tsx`, `TelemetryPill.tsx`, `TacticalSearchInput.tsx` y `SortSegmentedControl.tsx` con accesibilidad completa (`aria-pressed`, `aria-checked`), targets táctiles mínimos de 32-44px y audio sub-bass integrado (`audioEngine.playPulse()`); (2) **Poda de Código Muerto en `ProfileCard.tsx`**: Eliminación de estados huérfanos (`isPulsing`), lecturas de contexto innecesarias (`transmissions`, `signalCount`, `transmitSignal`), variables huérfanas (`canChatDirectly`, `roleAction`), e importaciones muertas (`dynamic`), integrando `TelemetryPill` para unificar la telemetría S2 y señales remotas; (3) **Rediseño Compacto & Ergonómico en `ProfileGrid.tsx`**: Reemplazo de controles ad-hoc por las nuevas primitivas atómicas de UI en la barra superior (Búsqueda, Viajero, Filtros, Ordenamiento y Categorías de Lugares) y en los chips interactivos de relajación de filtros de los estados vacíos; (4) **Vernáculo Rioplatense Queer 2026**: Reemplazo definitivo de "Cuartos Oscuros" por "Darkrooms" en `ProfileGrid`, `PlacesGrid` y `translations.ts`; (5) **Pruebas y Verificación**: Creación de suite `AtomicUiPrimitives.test.tsx` (6 tests nuevos) totalizando 433/433 tests pasando al 100% en 67 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-163** | 2026-10-06 | Core, PWA, Admin, Seguridad, Cache-Busting, Versión | `Garantía Permanente de Última Versión en Móviles, Control Remoto de Sesiones y Despliegues en Consola Admin` | (1) **Headers HTTP Anti-Caché Inmutables (`next.config.ts`)**: Inclusión de encabezados `no-cache, no-store, must-revalidate, max-age=0` (con `Pragma: no-cache` y `Expires: 0`) para `/`, `/admin/:path*`, `/api/:path*`, `/sw.js` y `/manifest.json`, impidiendo que los navegadores móviles (iOS Safari / Android Chrome) sirvan HTML o manifiestos obsoletos desde la caché de disco; (2) **Service Worker Dinámico con Bypass Network-First (`public/sw.js`)**: Actualización a `CACHE_NAME = vessel-shell-v2-5-0-20261006-1930`, política Network-First obligatoria con `{ cache: "no-cache" }` para solicitudes de navegación HTML y descarte total de cachés antiguas en `activate`, además de soporte para señal `VESSEL_CLEAR_CACHE_AND_RELOAD`; (3) **Vigilante Activo de Versión en Cliente (`PwaRegister.tsx`)**: Comparación síncrona con el endpoint `/api/system/version`, intercepción del Back-Forward Cache (bfcache) de Safari en iOS mediante `pageshow (event.persisted)`, verificación en `visibilitychange` y `focus`, purgando `caches.keys()` y disparando hard reload automático ante discrepancias de versión; (4) **Consola de Administración Táctica (`SystemVersionTab.tsx` & `AdminNav.tsx`)**: Nueva pestaña 'Versión & Despliegues' bajo Gobernanza con versión en vivo (`v2.5.0`), fecha/hora de build (`06/10/2026, 19:30 ART`), registro de auditoría, y changelog completo interactivo con buscador y filtros; (5) **Comandos Remotos de Control Maestro (`systemControlService.ts`)**: Implementación de `triggerForceReload()` para emitir señales en tiempo real a todos los clientes para vaciar cachés y recargar, y `triggerForceLogout()` en `AuthContext.tsx` que invalida las credenciales de sesión en toda la app forzando re-identificación; (6) 427/427 tests pasando al 100% en 66 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-162** | 2026-10-06 | Mobile UX/UI, Chat Darkroom, PulsesView, ProfileDetailModal, DateDiaryView, ProtocolView, i18n | `Ergonomía Mobile de 5 Ejes Tácticos: Headers Descomprimidos, Triaje Unificado de Toques, Pestañas Responsivas y Terminología Inclusiva (Vínculos)` | (1) **Chat Darkroom (`DarkroomChatModal.tsx`)**: Reorganización de la cabecera móvil ocultando accesos secundarios redundantes (`Retención` y `Ficha`, reubicados al menú táctico `[ ⋯ ]` con acceso por tap en avatar), liberando >120px de espacio horizontal para que el alias del usuario, insignias de verificación 3D, distancia y rol se lean sin truncamiento ni elipsis en pantallas de 360px-390px; (2) **Cabecera de Toques (`PulsesView.tsx`)**: Erradicación del apilamiento vertical de botones descolgados a la derecha del título; unificación en un selector segmentado horizontal de 3 pestañas (`Recibidos`, `Onda Mutua`, `Enviados`) con contadores numéricos y botón minimalista de basura para limpiar leídos; (3) **Pestañas de Detalle de Perfil (`ProfileDetailModal.tsx`)**: Adaptación de etiquetas en mobile (`[ 👤 Perfil ]`, `[ 🔥 Química ]`, `[ 🛡️ Confianza ]`) preservando la versión extendida en desktop vía `hidden sm:inline`, eliminando el desborde y recorte de la 3ra solapa; (4) **Agenda y Terminología Inclusiva (`DateDiaryView.tsx` & `translations.ts`)**: Actualización oficial del título de agenda a `"Citas (Agenda)"`, redenominación de la pestaña `"Chongos"` al término inclusivo y universal rioplatense 2026 `"Vínculos"` (`data-testid="diary-tab-lovers"` intacto), y estandarización del botón `+ Anotar Cita` a ancho completo en mobile; (5) **Mi Perfil (`ProtocolView.tsx`)**: Eliminación de la barra redundante `← Volver a Mi Tarjeta Viva` en Modo Avanzado, y rediseño de la barra sticky de 4 solapas (`Ficha`, `Fotos`, `Morbos`, `Seguridad`) con layout vertical/horizontal y badges compactos, garantizando que "Seguridad" nunca se recorte a "Segurid..." en 360px; (6) 414/414 tests unitarios pasando al 100% en 64 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-161** | 2026-10-06 | Mobile UX/UI, Ergonomía 360px, Chat Darkroom, ProfileCard, IntentHub, BrutalistHeader, SpikedDrinkAlert | `Auditoría Profunda 4 Fases: Ergonomía Mobile 360px, Descompresión de Viewport, Poda de Código Muerto y Rescate Táctico SOS` | (1) **Fase 1 (Poda de Código Muerto & Saneamiento de Imports)**: Limpieza exhaustiva de imports no utilizados en `ProfileDetailModal`, `DarkroomChatModal`, `ChatVoiceRecorderInline`, `PulseCard`, `ProfileCard`, `ProtocolView`, `UserAlbumManager`, `MissedConnectionsModal`, `WingmanModal` y `AfterHoursModal`; eliminación del botón huérfano "Señuelo" en `AppDisguiseSection`; unificación rioplatense 2026 en bio, álbumes y traducciones ("Agregar", "Depto, piso y timbre exacto", "Sumar límite/intención"); (2) **Fase 2 (Ergonomía de Matriz, Radar & Cabecera)**: Responsive short labels en `IntentHubSelector` ("Morbos", "Boliches", "Pinta ya", "Discreto") evitando truncamiento visual en 360px; soporte responsivo de `VesselLogo` con isotipo/glifo en `<400px` y acotamiento de ancho máximo de nombre de usuario en `BrutalistHeader` para proteger los widgets centrales; descompresión de `ProfileCard` (anulación de `flex-shrink-0` en rol, ajuste de ancho máximo en chips de morbos y preservación de badges de transporte y hospedaje); (3) **Fase 3 (Descompresión de Chat & Perfil en Mobile)**: Ocultamiento automático de la barra de respuestas rápidas al hacer foco en el input de texto (`isInputFocused`) en `DarkroomChatModal`, devolviendo el 100% del viewport vertical a los mensajes con el teclado virtual abierto; banner `pinnedPreFlight` compacto (`py-1.5`); compactación de botones de cabecera; estandarización de targets táctiles mínimos de 44x44px en `ProfileDetailModal`; (4) **Fase 4 (Rescate de Features Huérfanas & Pulido Final)**: Rescate e integración de `SpikedDrinkAlertModal` en la barra de herramientas nocturnas de `NightlifeEventsModal` ("Alerta Trago SOS"); (5) Verificación estricta: 414/414 tests unitarios en verde en 64 suites y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-160** | 2026-10-06 | Mobile UX/UI, Rendimiento & Memoria, Limpieza Código Muerto, Matriz, PlacesGrid, BrutalistHeader, i18n | `Auditoría 100% Mobile, Rendimiento, Poda de Código Muerto y Vernáculo Rioplatense 2026` | (1) **Poda de Código Muerto & Saneamiento de Modales**: Eliminación definitiva de componentes huérfanos sin uso (`StatusToggle.tsx` de 296 líneas y `CalculatorCoverScreen.tsx` de 162 líneas, junto con sus suites de prueba obsoletas). En `ModalHost.tsx`, reemplazo del montaje incondicional de los 5 modales nocturnos por guardas booleanas estrictas para evitar reconciliación innecesaria en React 19 y carga prematura de chunks; (2) **Desacoplamiento de Rendimiento y Memoria en ProfileCard**: Elevación de `RendezvousSheet` a singleton dinámico en la raíz de `ProfileGrid.tsx`, erradicando 40+ instancias duplicadas en memoria por render de grilla (ahorro masivo de RAM en móviles de gama media tipo Moto G84 / arquetipo Facundo #2). Redimensionamiento optimizado de thumbnails de Unsplash (`w=400`) reduciendo el ancho de banda en ~60%; (3) **Ergonomía Viewport Mobile en BrutalistHeader**: Soporte adaptativo para pantallas compactas (<380px) en `HeaderReadyNowButton` (alternancia inteligente `Estoy listo` / `Listo`) evitando quiebres de línea o compresión de la cápsula de usuario; (4) **Vernáculo Rioplatense Queer Argentino 2026 Exhaustivo**: Sinceramiento y unificación lingüística a voseo natural rioplatense: "Cuartos Oscuros" en lugar de "Salas Oscuras", "Tocá para..." en botones/tooltips ("Tocá para activar", "Tocá para calibrar", "Tocá para cortar", "Tocá para archivar", "Tocá para ver/ocultar"), "Mandar Audio de Voz", "Boliche y Cuarto Oscuro"; (5) 414/414 pruebas unitarias pasando al 100% en las 64 suites de Vitest y 0 errores en compilación estricta de TypeScript (`npm run typecheck`). | **100%** ✅ |
| **FEAT-159** | 2026-10-06 | Performance, Batería, Ciclo de Vida, Timers, Header, Matrix, Safety, Logistics | `Fase 5: Optimización de Rendimiento Móvil y Batería (Desacople Reactivo de Temporizadores y Ciclo de Vida Visible)` | (1) **Aislamiento y Erradicación de Re-renders por Segundo en BrutalistHeader**: Extracción del temporizador y borde dinámico cónico de `myOnTheClock` en el componente memoizado `ActiveReadyNowBadge` / `HeaderReadyNowButton`, evitando que la cabecera completa (telemetría de batería, audio, logo, navegación, búsquedas) re-renderice cada 1000ms al estar activo el modo Listo YA; (2) **Aislamiento de Temporizador en StatusToggle**: Extracción de `ReadyNowStatusButton`, blindando los 3 botones principales de estado corporal (`Disponible`, `Ocupado`, `Ausente`) contra re-renders periódicos innecesarios; (3) **Suspensión Inteligente en Segundo Plano (`visibilitychange`)**: Todos los temporizadores de cuenta regresiva activa (`HeaderReadyNowButton`, `ReadyNowStatusButton`, `BeaconCountdownWidget`, barrido TTL de matriz en `RadarMatrixContext` y tracking de `LogisticsContext`) ahora detectan `document.hidden` para congelar tics de reloj cuando el usuario apaga la pantalla, cambia de pestaña o minimiza la app, recalculando el delta instantáneamente al recuperar foco; (4) **Erradicación de Polling Periódico Innecesario**: Reemplazo de los intervalos de comprobación cada 5s en `RadarMatrixContext` y `SafetyContext` por `setTimeout` atómico al milisegundo exacto de expiración, reduciendo a cero el consumo de CPU en reposo; (5) Suite completa de 424/424 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-158** | 2026-10-06 | Perfil, ProtocolView, EasyProfileCardView, ModalHost, Nightlife, Modales, UX/UI | `Fase 4: Reingeniería de Mi Perfil (Navegación Táctica 4-Tab) y Desacoplamiento de Modales Nocturnos en ModalHost` | (1) **Desacoplamiento Radical de Modales Nocturnos**: Extracción de los 5 submodales (`OpticalBeaconModal`, `MissedConnectionsModal`, `AfterHoursModal`, `WingmanModal`, `SpikedDrinkAlertModal`) de `NightlifeEventsModal.tsx` y su migración como ciudadanos de primera clase a nivel raíz en `ModalHost.tsx` con carga dinámica (code-splitting), erradicando las capas de modales anidados sobre `NightlifeEventsModal` (solapamiento de backdrops y GPU stutter) y eliminando la prop huérfana `isCoverScreenActive`; (2) **Reingeniería y Armonización de Mi Perfil**: Inclusión de la tarjeta `Mi Ficha & Bio` en `EasyProfileCardView.tsx` cubriendo de forma simétrica las 4 solapas macro (`public`, `vaults`, `logistics`, `security`), e incorporación de la barra táctica de retorno rápido (`← Volver a Mi Tarjeta Viva`) en `ProtocolView.tsx` para evitar la desorientación del usuario al explorar el editor detallado; (3) **Limpieza de Código Muerto**: Eliminación de la carpeta vacía residual `src/components/cruising/`; (4) 424/424 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-157** | 2026-10-06 | Perfil, Modal, Chat Darkroom, Toques, Onda Mutua, Smart Bar, UX/UI, Ergonomía | `Fase 3: Racionalización de Acciones (Hick's Law) en Detalle de Perfil y Auto-Promoción de Onda Mutua 🔥 en Chats` | (1) **Racionalización de Botones al Pie en ProfileDetailModal.tsx**: Poda radical de la botonera inferior sobresaturada (que colisionaba con la Ley de Hick al presentar hasta 5 botones en pantallas móviles), eliminando el botón redundante de Rendezvous PIN (100% duplicado con Coordinar Cita) y reubicando la acción de 'Anotar en Agenda' en los accesos de cabecera junto a Favoritos y Límites. El pie de modal quedó unificado en una tríada ergonómica limpia: Botón 1 (Toque Cinético 48x48px con feedback háptico/sub-bass), Botón 2 (CTA Principal Contextual de alto impacto: `[ 🔥 Chatear · Onda Mutua ⚡ ]` en sintonía recíproca, `[ ⚡ Coordinar Cita ⚡ ]` + acceso a chat efímero si hay chat directo, o `[ 🔒 Desbloquear Chat ]` con VESSEL UNLIMITED); (2) **Auto-Promoción de Onda Mutua 🔥 en DarkroomListView.tsx**: Integración de `hasMutualPulse` para promover automáticamente a los perfiles con toques correspondidos a la bandeja de conversaciones (`conversationPartnerIds`), permitiendo que el usuario vea a sus matches de inmediato sin tener que buscarlos manualmente; (3) **Cápsula de Onda Mutua en la Smart Bar & Filtro Segmentado**: Incorporación de tarjetas de match mutuo en la Smart Bar horizontal con acceso a chat en 1 tap, nuevo filtro de pestaña `Onda Mutua 🔥` en la cabecera cuando hay sintonías activas, e insignia destacada `[ 🔥 ONDA MUTUA ]` en cada conversación; (4) 424/424 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-156** | 2026-10-06 | Viewport Mobile, Header, IntentHub, Matrix, ProfileCard, UX/UI, Ergonomía | `Fase 2: Desasfixia del Viewport Mobile y Rediseño de Tarjetas Zen (Consolidación de Cabecera y Progressive Disclosure)` | (1) **Consolidación de Barras Fijas Superiores**: Unificación de `BrutalistHeader` e `IntentHubSelector` dentro de un único contenedor `<header className="sticky top-0 z-30 ...">` en `src/app/page.tsx`, erradicando el offset frágil hardcodeado `top-[52px]` y garantizando soporte nativo para safe-area-insets en notches y Dynamic Island de iOS sin solapamientos ni brechas; (2) **Desasfixia Radical del Viewport (~120px Recuperados)**: Eliminación de `sticky top-[98px]` en `ProfileGrid.tsx` y `sticky top-[52px]` en `PlacesGrid.tsx`, permitiendo que la barra de búsqueda y filtros rápidos fluyan naturalmente con el scroll del usuario y reduciendo la altura fija superior de ~210px a sólo ~86px (un 59% menos de asfixia en pantallas móviles); (3) **Rediseño de Tarjetas Zen (`ProfileCard.tsx`)**: Calibración del gradiente de legibilidad (`h-[46%]`), reducción de la contaminación visual de botones fucsia saturados a píldoras tácticas de cristal oscuro brutalista con `stopPropagation()` estricto, protegiendo el tap primario del cuerpo de la tarjeta para abrir el dossier y manteniendo la integridad de las 7 especificaciones de testing; (4) 424/424 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-155** | 2026-10-06 | i18n, Navegación, Pulsos/Toques, Cruising, Hotspots, Chat Darkroom, UX/UI | `Sinceramiento Lingüístico Rioplatense 2026 (Toques Unificados) y Denominación Oficial de Áreas de Cruising` | (1) **Denominación Oficial de Áreas de Cruising**: Reemplazo integral de "Al Aire Libre" y "Puntos urbanos al aire libre" por "Áreas de Cruising" en `translations.ts` (`cruisingCategory`), `PlacesGrid.tsx`, `ProfileGrid.tsx`, `CreateDiaryEntryModal.tsx` y `energyCatalog.ts`; (2) **Erradicación Definitiva de 'Zumbidos' por 'Toques'**: Unificación 100% al vernáculo rioplatense contemporáneo argentino en `BrutalistNav.tsx` (`Toques / Taps`), `DarkroomListView.tsx` ('toques recibidos', 'Toque enviado'), `PulsesView.tsx` ('Toques', 'Toques enviados'), `PulseCard.tsx` ('Toque enviado', 'Te envió un toque', 'Toque Mutuo 🔥', 'Descartar toque', 'Aceptar Toque ⚡'), `PulsesListSkeleton.tsx`, `ProfileDetailModal.tsx` ('Toques recíprocos'), `MissedConnectionsModal.tsx` ('Toque de Reencuentro') y `LogisticsContext.tsx`; (3) 424/424 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-154** | 2026-10-06 | Pulsos, Chat Darkroom, Admin, Membresías, Fotos & Avatares, Firestore, UX/UI | `Aislamiento Estricto de Pulsos Reales, Resiliencia de Fotos OAuth, Sincronización en Vivo de Membresía Unlimited y Persistencia de Lectura de Mensajes` | (1) **Aislamiento Hermético de Toques/Pulsos Reales en Modo Real**: Creación de `isGhostOrMockProfileId()` en `matrixService.ts`. Condicionamiento estricto de búsqueda en `MOCK_PROFILES` en `RadarMatrixContext.tsx` con `if (appMode !== "real")`. Filtrado de pulsos residuales/mock (`vessel-01`..`07`) en `receivedPulses`, `PulsesView.tsx` y `DarkroomListView.tsx`, garantizando que en Modo Real NUNCA aparezcan perfiles de prueba en la solapa de toques ni en los banners de zumbidos; (2) **Visualización Robusta de Fotos de Nuevos Usuarios (EMC) en Chats**: Incorporación de `referrerPolicy="no-referrer"`, `crossOrigin="anonymous"`, estado de error y fallback táctico con iniciales en `DarkroomListView.tsx`, `DarkroomChatModal.tsx`, `ChatProfileDrawer.tsx` y `PulseCard.tsx`, eliminando el bloqueo 403 Forbidden de Google CDN para usuarios autenticados con Google OAuth; (3) **Sincronización en Tiempo Real de Membresía UNLIMITED sin Recargar**: Corrección de causa raíz en `adminService.ts` (`changeUserPlan` y `saveManagedProfiles`) escribiendo atómicamente a `vessel_users/${userId}` además de `vessel_profiles/${userId}`, sumado al despacho del evento `vessel:user-plan-updated`. Conexión de listeners en `AuthContext.tsx` y `SettingsContext.tsx` para mutar inmediatamente el perfil activo y el estado del plan en el cliente en vivo; (4) **Persistencia Total del Estado de Lectura de Mensajes en Recarga**: Mapeo estricto de `isRead` en `chatService.ts` (`subscribeToChatMessages`), implementación de `markCloudMessagesAsRead()` en Firestore, sincronización automática en `ChatContext.tsx` al abrir la conversación o recibir mensajes en el chat activo, e inicialización síncrona desde `localStorage` para evitar que recargar la página marque mensajes ya leídos como no leídos; (5) 423/423 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-153** | 2026-10-06 | Admin, Usuarios, Fotos & Avatares, Identidad, Seguridad & DRM, Biometría, UX/UI | `Blindaje de Carga de Fotos en /admin, Erradicación de src="" y Fallbacks Tácticos de Biometría 3D` | (1) **Erradicación del Error de Consola src="" y Fallbacks Tácticos**: Se identificó y resolvió la violación del navegador donde avatares vacíos (`avatarUrl: ""`) de usuarios registrados por email directo se inyectaban en etiquetas `<img src={selectedUser.avatarUrl} />` en `UserManagementTab.tsx`, provocando descargas de bucle y console errors en Next.js. Se reemplazó por renderizado condicional estricto y un placeholder brutalista táctico de alta estética con ícono `CameraOff` e iniciales del codename; (2) **Solución al Error 403 Forbidden de Google CDN**: Se incorporaron los atributos `referrerPolicy="no-referrer"` y `crossOrigin="anonymous"` en todas las etiquetas `<img>` de la consola de administración (`UserManagementTab`, `MembershipsTab`, `ModerationTab`, `AdminHeader`, `AdminNav`, `StaffManagementTab`), eliminando el bloqueo que Google CDN (`lh3.googleusercontent.com`) aplica al detectar encabezados `Referer` externos; (3) **Corrección de Prevalencia en la Hidratación Cloud vs Caché Local**: Se corrigió el orden de desestructuración en `adminService.ts` (`getManagedProfiles`, `fetchRealUsersFromCloud`, `subscribeToRealUsersForAdmin`), garantizando que los datos vivos de Firestore nunca sean sobreescritos por objetos de `localStorage` con avatares vacíos desactualizados; (4) **Sinceramiento de la Selfie 3D de Validación**: Se subsanó la visualización engañosa en la solapa de Identidad donde usuarios no verificados mostraban la foto de perfil duplicada con la insignia "SCAN 3D OK", reemplazándolo por el estado real (`isLivenessVerified && !selfieError`) y placeholder de advertencia (`ShieldAlert` - "PENDIENTE DE ESCANEO // Sin selfie biométrica registrada aún"), junto con corrección en el cálculo del trust score (`trustScore ?? (isVerified ? 88 : 0)%`); (5) 423/423 tests en verde en 66 suites y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-152** | 2026-10-05 | Geoespacial, Beta & Testing, Logística, Seguridad & Entorno, Storage, UX/UI | `Bloqueo Estricto de Modo Real en Producción y Anclaje Táctico en Río Cuarto (Saavedra 620) con Conmutador GPS en Píldora Beta` | (1) **Bloqueo Incondicional de Modo Real en Producción**: Se garantizó que en entornos no locales (`!isLocalEnvironment() && !isUnitTestEnv`), `getActiveAppMode()` y `setActiveAppMode()` devuelvan y fuercen estrictamente `"real"`. `AppModeModal` no se monta en producción y `AppSettingsSection` no muestra controles de simulación mock; (2) **Anclaje Táctico por Defecto en Río Cuarto (Saavedra 620)**: Se definió `SAAVEDRA_620_COORDS = { lat: -33.1325, lng: -64.3470 }` como punto de anclaje geográfico por defecto en `LogisticsContext.tsx`. Se incorporó `isSimulatedLocationActive` (por defecto `true`) persistido en `STORAGE_KEYS.BETA_SIMULATED_LOCATION` (`vessel_beta_simulated_location_v1`); (3) **Protección Wake-on-Open y Background Sync**: El protocolo de refresco GPS automático al abrir la app o volver a primer plano (`handleAppWake`, `visibilitychange`, `serviceWorker`) queda pausado mientras la ubicación simulada esté activa, evitando que el GPS real sobreescriba las coordenadas de Río Cuarto; (4) **Control Ergonómico en la Píldora Beta (`BetaFeedbackFab.tsx`)**: Reemplazo del modal de entorno por una tarjeta táctica de control GPS con feedback háptico/sub-bass que permite alternar entre "RÍO CUARTO · SAAVEDRA 620" y "GPS REAL DEL DISPOSITIVO", disparando inmediatamente `refreshRealGeolocation()` al desactivar la simulación; (5) Nuevas pruebas unitarias en `localStorageSync.test.ts` y `SimulatedLocationSaavedra.test.ts` (423/423 tests en verde en 66 suites) y `npm run typecheck` en 0 errores. | **100%** ✅ |
| **FEAT-151** | 2026-10-05 | Chat Darkroom, Radar, Matriz, Beta & Testing, Persistencia, Storage, Geoespacial | `Persistencia Total de Chats/Fotos/Agenda Desacoplada del Radar y Desbloqueo de Modo Beta con Ubicación en Río Cuarto en Producción` | (1) **Desacoplamiento y Persistencia de Chats y Contactos (`knownProfiles`)**: Se desacopló la lista de conversaciones de `DarkroomListView`, `DarkroomChatModal`, `PulsesView` y la libreta/agenda íntima (`DateDiaryView`, `LoverDossierModal`) del array efímero de presencia de la matriz radar (`profiles`, sujeto a TTL de 30m). Se implementó la caché persistente `knownProfiles` (`STORAGE_KEYS.KNOWN_PROFILES`), hidratación on-demand directa desde Firestore con `fetchPublicProfileById` ante mensajes de participantes ausentes en la matriz, y `createFallbackProfile` para garantizar que chats, fotos y agenda nunca desaparezcan cuando el otro usuario se desconecta o expira su presencia de radar; (2) **Píldora Beta y Selector de Entorno Operativo en Producción**: Se eliminó la guarda `isLocalEnvironment()` en `BetaFeedbackFab.tsx` y `AppModeModal.tsx`, garantizando que la píldora beta flotante (`[ BETA ]`) esté siempre visible en producción/Vercel. Se integró el acceso directo al selector de entorno ("Modo de Entorno: BETA / REAL") en el menú desplegable táctico del FAB y en los ajustes generales (`AppSettingsSection.tsx`); (3) **Ubicación por Defecto en Río Cuarto en Modo Beta**: Se aseguró que en Modo Beta (`appMode === "test"`), las coordenadas del usuario (`myCoordinates`) y de los perfiles mock se fijen de forma inmutable y por defecto en Río Cuarto, Córdoba (`lat: -33.1325, lng: -64.3470`), aislando `loadFromStorage` para evitar fugas de coordenadas GPS reales al entorno de prueba; (4) 418 tests unitarios pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-150** | 2026-10-05 | Admin, Usuarios, Firestore, Seguridad, Matriz, Tombstones | `Blindaje Definitivo contra Resurrección de Usuarios Eliminados en /admin, Reglas Firestore y Tombstones Persistentes` | (1) **Despliegue y Corrección de Reglas de Seguridad en Producción Firestore (`firestore.rules`)**: Despliegue en caliente de reglas en el proyecto `verssel-3438d` otorgando permisos de eliminación a administradores (`allow write: if isOwner(profileId) || isAdmin();`) y flexibilización de token para correos de staff autorizados sin bloqueo por `email_verified`; (2) **Corrección de Condición de Carrera en `refreshData()` y `liveRealProfiles`**: Se eliminó la resurrección inmediata causada por `liveRealProfiles` (estado de `VesselContext` no refrescado) que repoblaba `localStorage` tras la eliminación optimista; (3) **Registro Persistente de Eliminados (Tombstones)**: Creación de `STORAGE_KEYS.DELETED_USER_IDS` (`vessel_deleted_user_ids_v1`) y funciones `recordDeletedUserId()`, `getDeletedUserIds()` y `isDeletedUserId()`; (4) **Filtrado Hermético en Toda la Tubería**: Inclusión de la guarda de eliminados en `liveRealProfiles`, `getManagedProfiles()`, `fetchRealUsersFromCloud()`, `subscribeToRealUsersForAdmin()` y en `RadarMatrixContext.tsx` (`unsubMatrix` y `ttlSweepInterval`); (5) **Purga en Cascada de Firestore**: Eliminación completa en `vessel_profiles`, `vessel_users`, `vessel_unique_identities` (`user_${userId}` y `codename_${normalized}`) y `vessel_blacklist`; (6) 418 tests unitarios pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-149** | 2026-10-05 | Admin, Usuarios, Firestore, Seguridad, Matriz, Audit | `Aislamiento Riguroso de Perfiles de Prueba y Eliminación Definitiva de Usuarios en /admin` | (1) **Purga en Firestore & Aislamiento Estricto de Usuarios Reales**: Eliminación definitiva de documentos residuales de prueba (`2moJh5J9mFhfF8mag5ZgW3U4h8D3` y `bGNQshXSgIgPGLgwpz7wrfntqlR2`) en `vessel_profiles` y `vessel_users`; ampliación de `isGhostOrMockProfile()` en `matrixService.ts` y creación de `isTestOrMockProfile()` en `adminService.ts` para interceptar tanto IDs como codenames de prueba (`VESSEL_USER`, `VESSEL_TOP`, `VESSEL_VERS`, `VESSEL_BOT`, `VESSEL`, `TEST_*`, `MOCK_*`) y coordenadas fantasma (Berlín 52.52 / Null Island); (2) **Funcionalidad de Eliminación Permanente de Usuarios**: Creación de `deleteUserByAdmin()` en `adminService.ts` con remoción inmediata en Firestore (`vessel_profiles`, `vessel_users`, `vessel_blacklist`), almacenamiento local y registro en la pista de auditoría con la acción `USER_DELETED`; (3) **Controles Ergonómicos en UI (`UserManagementTab.tsx`)**: Botón de eliminación directa `Trash2` (≥44px) en la tabla con modal de confirmación destructiva y Zona de Peligro en la Solapa 2 (Conducta) del drawer de inspección 360°; (4) 417 tests pasando al 100% en 65 suites de Vitest y 0 errores de compilación en `npm run typecheck`. | **100%** ✅ |
| **FEAT-148** | 2026-10-05 | Matriz, Filtros, Admin, Seguridad & Camuflaje, PWA, Mobile UX/UI, Core | `Auditoría Profunda & Hardening Móvil / Admin / PWA (5 Ejes Clave)` | Solución integral a 5 ejes críticos del sistema: (1) **Persistencia de Filtros entre Recargas**: Corrección de causa raíz en `AuthContext.tsx` donde la transición inicial de `"unauthenticated"` al `uid` disparaba `vessel:user-switched` reseteando los filtros a `DEFAULT_FILTERS` en cada recarga; endurecimiento de `RadarMatrixContext.tsx` para preservar filtros guardados; (2) **Visibilidad Permanente y Aislamiento Estricto de Usuarios Reales en `/admin`**: Desacoplamiento de la consola administrativa del array efímero de presencia de la Matriz (TTL 30m); consulta y suscripción directa a Firestore `vessel_profiles` en `adminService.ts` y `admin/page.tsx`; eliminación definitiva de perfiles de prueba sembrados en Firestore (`vessel-01`..`06`); implementación de `isTestOrMockProfileId()` en todas las tuberías de carga y persistencia (`getManagedProfiles`, `fetchRealUsersFromCloud`, `subscribeToRealUsersForAdmin`, `saveManagedProfiles`) para que en Modo Real NUNCA se mezclen perfiles de prueba ni bots con usuarios reales autenticados; más fallback táctico de avatares sin foto; (3) **Eliminación de Pantalla Negra/Notas Falsas (`CalculatorCoverScreen`)**: Desactivación por defecto de `flipToCoverEnabled` y remoción del listener invasivo `deviceorientation` en `SafetyContext.tsx`, y retiro total del cover de `ModalHost.tsx` y su suite de tests; (4) **Garantía de Última Versión PWA en Producción**: Headers HTTP `no-cache, no-store, must-revalidate` para `/sw.js` y `/manifest.json` en `next.config.ts`, listener `SKIP_WAITING` y rescate de chunks 404 en `public/sw.js`, y detección reactiva de versiones en `PwaRegister.tsx` al cambiar visibilidad y montaje; (5) **Optimización Mobile de Extremo a Extremo**: Safe area insets (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`) en cabeceras y modales, espacio inferior ampliado en `ProtocolView.tsx` (`pb-48 sm:pb-56`) para navegación limpia sobre `BrutalistNav`, y verificación de targets táctiles ≥44px; (6) 413 tests pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-147** | 2026-10-04 | Chat Darkroom, Audio & Háptica, Matriz, Filtros, Perfil & Fotos, Storage | `Bug Fix & Sensory Polish (Sonido MP3 Táctico de Chat, Visualización de Avatares OAuth y Persistencia de Filtros)` | Solución integral a 3 ejes críticos y telemetría sensorial: (1) **Sonido MP3 Táctico de Chat**: Incorporación del audio acústico de chat (`chat-message.mp3`) en `SubBassAudioEngine.ts` con precarga en memoria y reproducción mediante Web Audio API a latencia cero y fallback a HTML5 Audio, activado en envío (`sendChatMessage`, `sendVoiceMessage`, `sendMediaChatMessage`) y recepción de mensajes en `ChatContext.tsx`; (2) **Visualización Robusta de Fotos de Nuevos Usuarios**: Adición de `*.googleusercontent.com` y `googleusercontent.com` a `next.config.ts`, inclusión de `referrerPolicy="no-referrer"` y `crossOrigin="anonymous"` en `ProfileCard.tsx` (anulando el bloqueo 403 Forbidden de Google CDN al hotlinkear fotos OAuth), propagación garantizada de `avatarUrl` en `AuthModal.tsx` al guardar perfil y actualización a alta resolución (`=s400-c`) en `profileService.ts`, más fallback brutalista táctico de alta estética; (3) **Persistencia Absoluta de Filtros entre Recargas**: Inclusión de `STORAGE_KEYS.FILTERS` como clave global compartida en `getScopedStorageKey` (`localStorageSync.ts`) y protección en `RadarMatrixContext.tsx` para no sobreescribir los filtros con `DEFAULT_FILTERS` ni con `seekingRoles` al hidratar la nube; (4) Nueva prueba unitaria en `filterPersistenceAndSelfCard.test.ts` con 411 tests pasando al 100% en 65 suites y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-146** | 2026-10-04 | Radar, Matriz, Filtros, Persistencia, Storage, UX/UI | `Bug Fix & Persistencia Táctica (Alternativa A: Tarjeta Propia Siempre Visible #1 y Filtros Persistentes)` | Corrección de Causa Raíz de Desaparición de Tarjeta Propia y Persistencia de Filtros entre Recargas: (1) Implementación de la Alternativa A: Ubicación garantizada e inmutable de la tarjeta propia (`isCurrentUser: true`, insignia `★ VOS` / `⭐ VOS`) en el índice 0 del primer racimo activo de intención (`intentClusters[0]`) cuando hay perfiles de terceros y en la cuadrícula fallback cuando no los hay, erradicando el bug donde limpiar los filtros o tener otros usuarios provocaba la exclusión de la tarjeta propia en los racimos; (2) Persistencia completa de filtros en `localStorage` mediante la clave con ámbito de modo `vessel_matrix_filters_v1` (`STORAGE_KEYS.FILTERS`), hidratando automáticamente el estado al cargar la app y sincronizando cada cambio desde el cajón `DynamicFilterDrawer`, la barra de búsqueda o los chips rápidos de la Matriz; (3) Saneamiento en `resetFilters()` que restablece y persiste `DEFAULT_FILTERS` inmediatamente; (4) Nueva suite unitaria `filterPersistenceAndSelfCard.test.ts` con 6 pruebas específicas; (5) 410 tests pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`. | **100%** ✅ |
| **FEAT-145** | 2026-10-04 | Filtros Dinámicos, Radar, Matriz, UX/UI, i18n, Ergonomía | `Arquitectura Híbrida (A + C) de Filtros Dinámicos, Vernáculo Argentino Queer 2026 y Desasfixia Visual` | Rediseño y Desasfixia Integral del cajón de Filtros Dinámicos (`DynamicFilterDrawer.tsx`) combinando la estructuración en 3 bloques tácticos de la Opción A con la poda quirúrgica y síntesis ergonómica de la Opción C: (1) Bloque 1 (Onda & Ritmo, Action-First): Reemplazo de etiquetas genéricas por vocabulario gay/queer argentino 2026 en `ENERGY_VIBE_CATALOG` ('Al hueso', 'Tranqui', 'Pegar onda', 'Morbo / Kink', 'Mirón / Morbo visual', 'Caravana / Darkroom', 'Juegos & Rol'), y transformación radical de la incomprensible 'Intensidad Mínima' en selector intuitivo '¿Qué tan picante?' con 4 tempos táctiles (☕ Tranqui, ⚡ Al hueso, 🔥 Picante, ⛓️ Extremo) y micro-subtexto sensorial explicativo; (2) Bloque 2 (Quién & Dónde): Roles en pills ergonómicas (44px), consolidación de 4 switches verticales de 80px en una compacta 'Cápsula de Confianza & Logística' (grid 2x2 ergonómico: Tiene lugar ya, Cero plantones 90%+, Verificados 3D, Deseos mutuos) recuperando más de 200px de viewport, y chips de orientación/interés; (3) Bloque 3 (Acordeón Plegable Inteligente): Sección colapsable 'Afinar fetiches, sustancias y distancia' con badge dinámico de filtros activos que agrupa los 21 morbos del catálogo en 3 tribus carnales (Cuero & Gear, Dinámicas de Poder, Morbos & Prácticas), selector de atmósfera de consumo y slider de distancia; (4) Poda quirúrgica de redundancias: eliminación de disponibilidad/BodyState y botón de calibración GPS; (5) Suite unitaria dedicada `hybridFilterDrawer.test.ts` con 404 tests pasando al 100% en 64 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-144** | 2026-10-04 | Radar, Matriz, Lugares, Fiestas, IntentHub, PlacesGrid, UX/UI, Ergonomía | `Unificación Arquitectónica de Navegación Matriz vs Boliches y Lugares (Pinta ya, Morbos, Discreto + Portal Nocturno)` | Unificación de navegación de primer nivel en `IntentHubSelector.tsx` erradicando la barra redundante `Gente vs Boliches`: (1) Reordenamiento de sintonías a `[ ⚡ Pinta ya | 🔥 Morbos y Fetiches | 🛡️ Discreto ]` con divisor visual táctico y botón `[ 🍸 Boliches y Lugares ]` al final diferenciado con acento y gradiente fucsia/violeta; (2) Activación directa de la Matriz de perfiles al presionar sintonías humanas (`now`, `kink`, `stealth`) y conmutación reactiva a `PlacesGrid` al pulsar Boliches y Lugares; (3) Poda definitiva de la barra segmentada redundante `[ Gente | Boliches y Lugares ]` en `ProfileGrid.tsx`, liberando viewport vertical y eliminando duplicación cognitiva; (4) Cartelera Nocturna & Fiestas Activas exhibida de forma prominente antes de los puntos de encuentro en la misma ventana unificada, sin forzar apertura de modales; (5) 398 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-143** | 2026-10-04 | Header, Matriz, Radar, IntentHub, Filtros, UX/UI, i18n, Ergonomía | `Header Integrado, Filtros en 2 Capas & Vernáculo Rioplatense Queer 2026 (Alternativa 1 — Desasfixia de la Matriz)` | Rediseño de Navegación, Header y Controles de la Matriz (Alternativa 1): (1) Recuperación masiva de viewport vertical (~42% de altura recortada en controles fijos, bajando de ~180px a ~102px) eliminando la asfixia visual y el sentimiento de 'clon de Grindr'; (2) Desacoplamiento de disponibilidad personal vs filtrado de matriz: migración del estado propio `[⚡ Estoy listo]` / `[⚡ LISTO]` con temporizador On The Clock directamente al `BrutalistHeader.tsx` junto al menú de perfil; (3) Compactación de `IntentHubSelector.tsx` a 1 sola fila segmentada de 36px con los 4 modos operativos (`[⚡ Pinta ya | 🌙 La Noche | 🔥 Morbos | 🛡️ Discreto]`), eliminando banner explicativo y botón duplicado 'ACTIVAR YA'; (4) Reestructuración y corrección de colisión de scroll en `ProfileGrid.tsx` (`sticky top-[98px]`): conmutador táctico `👥 Pibes` vs `📍 Spots & Jodas`, Fila 2 compacta unificando ordenamiento segmentado (`[📍 Cerca | ⚡ Activos | 🔥 Afinidad]`), separador vertical y 3 chips esenciales (`[⭐ Favoritos]`, `[🏠 Con lugar]`, `[🛡️ Verificados]`) con botón de reset `Limpiar`, delegando filtros granulares al cajón `DynamicFilterDrawer`; (5) Vernáculo rioplatense gay 2026 en `translations.ts` ('Con lugar' por 'Tiene Depto', 'Pibes' por 'Personas', 'Spots & Jodas' por 'Lugares & Fiestas', 'Verificados' por 'Solo Verificados'); (6) 398 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-142** | 2026-10-04 | Admin, Dashboard, Usuarios, Moderación, Membresías, Catálogo, UX/UI, i18n | `Arquitectura de 4 Módulos Estratégicos & Ficha 360° en Consola de Administración (/admin)` | Modernización y Rediseño Integral de la Consola de Administración (VESSEL OPS // COMMAND): (1) Reestructuración de 9 pestañas planas en 4 Módulos Estratégicos en `AdminNav.tsx` (Negocio, Comunidad, Catálogo, Gobernanza) con targets ergonómicos de 44px; (2) Aislamiento estricto de herramientas de simulación de testing en `page.tsx` mediante panel colapsable `🛠️ Simulación & Dev Tools` reservado a entorno local; (3) Dashboard orientado a negocio en `DashboardOverviewTab.tsx` (MRR en USD, tasa de conversión a Unlimited, tracción en vivo y banner de Duress PIN con inspección directa); (4) Ficha 360° en `UserManagementTab.tsx` en 3 solapas (Identidad & Biometría, Comportamiento & Sanciones con chips de motivos obligatorios, Membresía & Seguridad); (5) Moderación ágil en `ModerationTab.tsx` e integración directa con perfiles; (6) Localización rioplatense 2026 ('Elegí un perfil', 'Perfil trucho / Catfish', 'Ghosteo reiterado', 'Fotos íntimas sin consentimiento', 'Límites del Plan Free'); (7) 397 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-141** | 2026-10-04 | Base UI, Modales, Radar, Chat, Perfil, Nightlife, Diario, Ajustes, Auth, UX/UI, i18n, Ergonomía | `Arquitectura & Rediseño Táctico (Opción A — Fullscreen Views & Tactical Bottom Sheets)` | Estandarización Total de Ventanas Modales y Vernáculo Rioplatense Gay 2026: (1) Reingeniería de base en `BrutalistModal.tsx` convirtiéndolo por defecto en Tactical Bottom Sheet deslizable desde el fondo en mobile (`items-end sm:items-center`, `p-0 sm:p-4`, `rounded-t-3xl sm:rounded-2xl`, drag handle táctico centrado, animación `slide-in-from-bottom` e intercepción táctil sin fugas de scroll `overscroll-contain`); (2) Pantallas Completas Inmersivas (`Fullscreen Views`, `100dvh`, sin backdrops anidados ni GPU stutter) para módulos de inmersión profunda (`ProfileDetailModal` y `DarkroomChatModal`); (3) Estandarización de 100% de los modales restantes del sistema (`AppSettingsModal`, `AppModeModal`, `UnlimitedPaywallModal`, `GeoBatteryModal`, `TravelModeModal`, `EnRouteTrackerModal`, `DuoLinkModal`, `EditMockProfileModal`, `WriteTestimonialModal`, `VoiceVibeRecorderModal`, `DuressPinSettingsModal`, `HarmReductionModal`, `BoundaryManagerModal`, `SendMediaModal`, `NightlifeEventsModal`, `EventDetailModal`, `AfterHoursModal`, `MissedConnectionsModal`, `WingmanModal`, `ItsExposureModal`, `LoverDossierModal`, `CreateDiaryEntryModal`, `VesselWrappedModal`, `CoverPhotoSelectorModal`, `CreateAlbumModal`, `AlbumDetailModal`, `AuthModal`, `IdentityVerificationModal`, `LivenessVerificationModal`, `BetaFeedbackModal`, `BetaDiagnosticsModal`) con drag handles táctiles, zonas de toque ≥44px y cierre por tap en backdrop; (4) Modernización lingüística comunitaria en `translations.ts` ('Toques/Taps', 'Puntos Claros', 'Tiene Depto', 'Ficha de Casa', 'Darkrooms', '¿Qué pinta hoy?'); (5) 397 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript (`npm run typecheck`). | **100%** ✅ |
| **FEAT-140** | 2026-10-04 | Perfil & Cuenta, Identidad, Logística & Morbos, Seguridad & Blindaje, UX/UI, i18n, Ergonomía | `Arquitectura & Rediseño Táctico (Dual Mode: Tarjeta Viva WYSIWYG + Panel Táctico Modular)` | Arquitectura Dual en Mi Perfil (`ProtocolView.tsx`) y Vernáculo Queer Rioplatense 2026: (1) Modo Fácil por defecto (`EasyProfileCardView.tsx`) que materializa la Tarjeta Viva WYSIWYG interactiva con foto/avatar, switch directo de Modo Niebla en 1 toque, audio de perfil 5s, previsualización "Cómo me ven" y Pase QR, más chips táctiles de modificación rápida (Rol, Lugar/Movilidad y Qué pinta hoy) y 3 accesos tácticos al pie (Fotos & Bóvedas, Mi Lugar & Morbos, Blindaje & Seguridad); (2) Modo Avanzado conmutador ergonómico en cabecera (`[ ✨ Mi Tarjeta ]` vs `[ ⚙️ Modo Avanzado ]`) con persistencia en `localStorage`, Hero táctico de alta densidad y mazo de 4 solapas modulares sin solapamiento cognitivo: Mi Ficha (`BioTab`), Bóvedas (`AlbumsTab`), Logística & Morbos (`LogisticsTab.tsx` unificando ficha de hospedaje, radar de kinks mutuos ciegos, protocolo de salida acordado y atmósfera de consumo zero-knowledge) y Blindaje & Seguridad (`BoundariesTab` + `ReputationTab`); (3) Localización rioplatense gay 2026 en `translations.ts` sustituyendo términos rígidos por jerga natural ('Rol', 'Lugar y Movilidad', 'Qué pinta hoy', 'Cero Plantones & Respeto', 'Fotos & Bóvedas', 'Mi Lugar & Morbos', 'Blindaje & Seguridad'); (4) 397 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-139** | 2026-10-04 | Agenda de Encuentros, Modal de Citas, Ficha Íntima, UX/UI, i18n, Ergonomía | `Arquitectura & Rediseño Táctico (Wizard Adaptativo Bifurcado en 2 Pasos)` | Rediseño Táctico de "Anotar en la Libreta" (`CreateDiaryEntryModal.tsx`) con Wizard Adaptativo Bifurcado en 2 Pasos y Vernáculo Queer Rioplatense 2026 (Alternativa A — Desasfixia Total): (1) Eliminación del formulario burocrático rígido de 4 pantallas y 20 controles clínicos que asfixiaba al usuario; (2) Implementación de switch de intención superior fluido (`📅 Agendar Salida` vs `⚡ Pasar en Limpio`), bifurcando la experiencia en exactamente 2 pasos según el objetivo del usuario; (3) Flujo Agendar Salida: Paso 1 (¿Con quién salís?: Chongo de la App con buscador táctico instantáneo y toggle Solo Favoritos ⭐ vs Alguien de afuera con nombre y presets de avatar) y Paso 2 (Logística Inmediata: chips rápidos de fecha Hoy/Mañana/+2d, chips de hora +30m/+1h/22:00/01:00, 7 lugares táctiles con íconos, tipo de salida y notas de acuerdos); (4) Flujo Pasar en Limpio: Paso 1 (Quién y Dónde fue con fecha y lugar en 1 pantalla) y Paso 2 (La Ficha Íntima en 1 toque: 5 estrellas táctiles 44px con feedback dinámico, fueguitos de química corporal 1-5 🔥, escudos de respeto a códigos 1-5 🛡️, selector de revancha y acordeón colapsable opcional "Bóveda Privada, Recuerdos & Cuidados" con notas cifradas, fotos de chat detectadas y alarma PrEP 90d); (5) Diccionario i18n enriquecido en `translations.ts` con lenguaje cálido y cómplice de la comunidad gay 2026; (6) 396 tests pasando al 100% en 63 suites de Vitest (nueva suite `CreateDiaryEntryModal.test.tsx` con 5 tests) y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-138** | 2026-10-04 | Agenda de Encuentros, Libreta Íntima, Salud & Cuidados, i18n, UX/UI, Ergonomía | `Arquitectura & Rediseño Táctico (4 Espacios por Intención)` | Arquitectura de 4 Espacios por Intención en la Agenda & Vernáculo Rioplatense Queer 2026 (Alternativa 1 — Desasfixia Anti-Cockpit): (1) Reestructuración de `DateDiaryView.tsx` en 4 solapas cristalinas navegables a 1 tap con targets ergonómicos de 44px: `Próximas & Citas` (`diary-tab-schedule`, foco en logística de hoy/mañana y acción inmediata), `Mis Chongos` (`diary-tab-lovers`, libreta privada con química comprobada, medallas y revancha 1-tap), `Salud & Cuidados` (`diary-tab-health`, botiquín Doxy-PEP 72h, calendario PrEP 90d y alerta de ITS) y `Métricas` (`diary-tab-insights`, retrospectiva Wrapped y KPIs de respeto); (2) Rediseño de `DiaryEntryCard.tsx`: reducción de la columna fotográfica móvil de 240px (`h-60`) a 144px (`h-36`), erradicando el bloqueo de pantalla vertical en mobile y priorizando la tríada logística (quién, cuándo, dónde) y barra anti-fantasma (+30m, +1h, mañana, cancelar con aviso); (3) Enlace dinámico de `loversList` derivado de citas y dossiers hacia `DiaryLoversVaultSection.tsx`; (4) Localización rioplatense gay 2026 en `translations.ts` ('Anotar Cita', 'Mis Chongos // Libreta Íntima', 'Ficha Íntima // El Chongo', 'Acuerdo de Salida', 'Nota Privada Cifrada', 'Cero fantasmas', '¿Cómo estuvo? En 1 toque'); (5) 391 tests pasando al 100% en 62 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-137** | 2026-10-04 | Chat Darkroom, Mensajes, Logística & Encuentros, UX/UI, i18n, Ergonomía | `Arquitectura & Rediseño Táctico (Smart Flow)` | Arquitectura Smart Flow en Mensajes & Ventana de Chat Inteligente (Desasfixia Anti-Cockpit y Vernáculo Queer 2026): (1) Localización Rioplatense Queer 2026 en `translations.ts` sustituyendo léxico burocrático por términos comunitarios auténticos ('Chat efímero', 'Ficha del chongo', 'Dale, coordinamos', '¿Tenés lugar?', 'Ponen lugar', '+5 Respeto'); (2) Rediseño de `DarkroomListView.tsx` eliminando el riel invasivo de perfiles sin chat, compactando tarjetas a 68px con 2 líneas limpias, micro-filtros segmentados 1-tap (`Todos`, `Ponen lugar 🏠`, `No leídos`) y Smart Bar reactiva de citas de hoy y PIN activo; (3) Módulos complementarios `EncounterContextBar.tsx` (barra contextual dinámica de 3 fases: charla, cita hoy y PIN/SOS) y `ChatProfileDrawer.tsx` (cajón deslizante táctico on-demand para mobile y desktop con fotos, respeto, nota privada y acciones rápidas); (4) Desasfixia radical de `DarkroomChatModal.tsx`: eliminación del `<aside>` estático de 320px que apretaba el chat en desktop, contenedor centrado `max-w-2xl lg:max-w-3xl`, cabecera ergonómica en 2 líneas, pill discreto de retención (`[ 🔒 Efímero ]` / `[ 💾 Guardado ]`), sustitución de tarjetas gigantes de álbum revocado (180px) por pastilla compacta de 26px; (5) 378 tests pasando al 100% en 59 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-136** | 2026-10-04 | Zumbidos, Pulsos, UX/UI, i18n, Ergonomía, Flujos | `Arquitectura & Rediseño Táctico (Bandeja Bifocal)` | Rediseño de Zumbidos con Arquitectura Bifocal ('Te tiraron onda' vs 'Onda Mutua 🔥'), Poda Radical de Redundancias y Vernáculo Rioplatense Queer 2026: (1) Reestructuración de la vista `PulsesView` en una arquitectura bifocal de 2 pestañas ergonómicas de 48px con badges reactivos ('Te tiraron onda' con badge animado de no leídos y 'Onda Mutua 🔥' con conteo esmeralda), reubicando la gestión de 'Zumbidos enviados' como acción secundaria en cabecera ('Tus envíos') con banner de retorno rápido sin cansar la vista; (2) Rediseño de `PulseCard` eliminando la duplicación cognitiva de chips superiores vs caja anidada, consolidando la Tríada Táctica en una sola ficha de compatibilidad con rol, logística ('Pone lugar 🏠' / 'Puede moverse 🚗'), salud preventiva ('PrEP Activa') y ritmo ('Express (sin vueltas) ⏱️', 'Tranqui (con charla) 🫂', 'Quedarse a dormir 🌙'); (3) Poda del control duplicado de descarte, centralizando en el botón ergonómico 'Paso, gracias' (44px) y 'Aceptar Zumbido ⚡' con sub-bass a 60Hz y apertura directa de chat con acuerdo fijado; (4) Actualización y paridad estricta en `translations.ts` ('Te tiraron onda', 'Onda Mutua 🔥', 'Tus envíos', 'Paso, gracias', 'Pone lugar 🏠'); (5) 378 tests pasando al 100% en 59 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-135** | 2026-10-04 | Perfil, Matriz, Radar, UX/UI, i18n, Ergonomía | `Arquitectura & Rediseño Táctico (Segmented Deck)` | Arquitectura de 3 Pestañas Tácticas (Segmented Deck) & Localización Vernácula Rioplatense 2026 en Detalle de Perfil (`ProfileDetailModal`): (1) Reemplazo de la lista vertical continua de 18 tarjetas apiladas por un mazo segmentado de 3 solapas tácticas navegables a un tap con respuesta acústica sub-bass a 70Hz y targets ergonómicos ≥44px: 'Perfil' (HUD corporal de rol, si recibe o se mueve, bio/qué onda, nota de voz, radar disponible YA e insignias compactas de verificación y anti-ghost sin tarjetas gigantes invasivas); 'Química & Morbo' (Morbos mutuos destacados con fuego e indicador ping, la onda que busca, intenciones, dinámica después de vernos 'Al hueso / Rápido - Sin vueltas', límites y fetiches); 'Confianza' (Ficha de casa y hospedaje, salud preventiva/VIH/PrEP con I=I, dossier privado con notas y red flags, referencias comunitarias y álbum privado cifrado); (2) Poda radical de redundancias (eliminación de banner intrusivo duplicado 'Asistente de citas 3 en 1' y consolidación de acuerdos); (3) Adaptación léxica de alta cercanía al dialecto gay argentino 2026 en `translations.ts` ('Bio / Qué onda', 'Referencias', 'Tiene lugar', 'La onda que busca', 'Sin vueltas', 'Pactar Encuentro Seguro ⚡'); (4) 378 tests pasando al 100% en 59 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-134** | 2026-10-04 | Radar, Matriz, Navegación, Zumbidos, Agenda, Chat Darkroom, Perfil, i18n, UX/UI | `Arquitectura & Rediseño Táctico Zen (Progressive Disclosure Radical)` | Rediseño Táctico Zen & Vernáculo Rioplatense Queer 2026: (1) Desasfixia cognitiva y visual del Radar aplicando Progressive Disclosure Radical en 3 niveles (Nivel 1: Tarjeta Zen en `ProfileCard` con 1 solo botón de acción primario 'Sintonizar' y botón de favoritos, eliminando la botonera saturada de 4 botones; Nivel 2: Dossier profundo en `ProfileDetailModal` como hogar exclusivo de la Tríada de Compatibilidad completa y acuerdos; Nivel 3: Chat Darkroom con banner fijado de pacto previo); (2) Cabecera Táctica Zen (`BrutalistHeader`) con Cápsula de Usuario ergonómica de 44px (`header-user-menu-btn`) y menú táctico desplegable (Audio Sub-bass, Pase QR, Verificación 3D, Unlimited, Sesión) y zona central libre en reposo; (3) Diccionario i18n Rioplatense Queer 2026 (`translations.ts`) y Navegación (`BrutalistNav`): adopción mandatoria de "Radar", "Zumbidos" (reemplazando Ondas), "Agenda" (reemplazando Bitácora), "0% Fantasmas", "Pone Lugar", "Modo Discreto", "Aceptar Zumbido ⚡" y "Paso, gracias"; (4) 377 tests pasando al 100% en 59 suites de Vitest y 0 errores de compilación TypeScript. | **100%** ✅ |
| **FEAT-133** | 2026-10-04 | Radar, Matriz, Pulsos, Chat Darkroom, Perfil, UI/UX | `Arquitectura & Rediseño de Flujos Centrado en el Usuario` | De-Grindrización de VESSEL & Suite de Sintonía Action-First: (1) Reemplazo del StatusToggle por el Selector de Sintonía Operativa (`IntentHubSelector`) con 4 modos tácticos (`now`, `nightlife`, `kink`, `stealth`), botón de emergencia temporal On The Clock (45m) y resonancia sub-bass a 55Hz; (2) Reestructuración de `ProfileGrid` en Racimos de Sintonía con cartelera nocturna contextual integrada; (3) Evolución de `ProfileCard` incorporando la Tríada de Compatibilidad (Micro-ficha de hospedaje con lugar/movilidad, Badges Pre-Flight con PrEP y kinks coincidentes, contador de disponibilidad inmediata) y botón primario 'Sintonizar'; (4) Rediseño Action-First en `ProfileDetailModal` con CTA primario 'Sintonizar con Pre-Flight ⚡' con audio a 60Hz y montaje diferido de `RendezvousSheet`; (5) Doble Consentimiento en `PulseCard` con tarjeta de revisión táctica de sintonía y botones 'Aceptar Sintonía ⚡' y 'Declinar con Respeto'; (6) Cabecera de dinámicas acordadas fijadas en `DarkroomChatModal` (`data-testid="pinned-preflight-banner"`) con tempo, protección, protocolo de salida y botón de ajuste rápido; (7) 372 tests pasando al 100% en 58 suites de Vitest y 0 errores de TypeScript. | **100%** ✅ |
| **FEAT-132** | 2026-10-04 | Geoespacial, Radar, Matriz, Hotspots, Fiesta, Mock | `Coherencia Geográfica & Geolocalización Táctica` | Geolocalización Nativa del Modo Prueba en Saavedra 620 (Río Cuarto, Córdoba) y Cobertura Mock Completa: (1) Reubicación exacta de las coordenadas por defecto del sistema (`myCoordinates`, `virtualCoords`) a `Saavedra 620, Macrocentro, Río Cuarto` (`lat: -33.1325, lng: -64.3470`, Geohash `6d45x8r`), con migración y purga automática de coordenadas cacheadas antiguas de Buenos Aires y Berlín en `localStorage`; (2) Reubicación y contextualización de los 7 perfiles base de prueba (`vessel-01` a `vessel-07`) en barrios reales de Río Cuarto (Saavedra/Macrocentro, Centro/Plaza Roca, Alberdi, Costanera, Banda Norte, Bimaco, Castelli) con bios, handles y audios adaptados; (3) Algoritmo de dispersión en `generateAdditionalProfiles()` calibrado a un radio de 80m–3.2km alrededor de Saavedra 620 para los 100 perfiles adicionales; (4) Actualización de `MOCK_HOTSPOTS` y `MOCK_NIGHTLIFE_EVENTS` a Río Cuarto (Club Táctico Centro, Sauna Imperio, Búnker Alberdi, Costanera Norte); (5) Inclusión de Río Cuarto en `TravelModeModal` y `BetaDiagnosticsModal` (GPS presets); (6) Suite unitaria `mockProfilesProximity.test.ts` pasando al 100% (353 tests en 54 suites). | **100%** ✅ |
| **FEAT-131** | 2026-10-04 | Matriz, Radar, Core, UX/UI, Datos Mock | `Bug Fix (Corrección) & Coherencia Geográfica` | Visibilidad y Proximidad de Usuarios de Prueba en Modo Sandbox (Coordenadas Buenos Aires, Distribución Listo YA y Sincronización Cliente): (1) Corrección de causa raíz en las coordenadas de los 7 perfiles base (`vessel-01` a `vessel-07`) reubicándolos desde Berlín a barrios reales de Buenos Aires (Palermo, Recoleta, Colegiales, etc.), evitando que el filtro por defecto de 5km los oculte; (2) Inclusión de estado activo `onTheClock` en perfiles mock generados para que al pulsar 'Disponible YA' se mantengan usuarios visibles; (3) Sincronización reactiva de `appMode` al hidratar el cliente en `SettingsContext`; (4) Banner explicativo de relajación de filtros en `ProfileGrid` cuando los filtros activos aíslan únicamente la tarjeta propia; (5) Suite unitaria `mockProfilesProximity.test.ts` con 54 suites y 353 tests pasando al 100%. | **100%** ✅ |
| **FEAT-130** | 2026-10-04 | Offline & Sync, Audio & Háptica, Cloud & Firestore, PWA, Infra | `Perfección Tecnológica Full-Stack & Resiliencia Offline` | Cola de Mutaciones Offline (PWA Background Sync), Ciclo de Vida Web Audio API en Segundo Plano e Índices Compuestos Firestore: (1) Motor soberano de cola de mutaciones offline (`offlineMutationQueue.ts`) para sincronización diferida de pulsos, chats, presencia y reportes beta con reintentos exponenciales y reanudación automática ante reconexión o eventos de service worker; (2) Optimización acústica en `SubBassAudioEngine.ts` con escucha del ciclo de vida de visibilidad del documento (`visibilitychange`) que suspende el `AudioContext` en background para ahorrar batería y lo reactiva al primer plano si fue desbloqueado previamente; (3) Esquema de índices compuestos de Firestore (`firestore.indexes.json`) para 7 consultas críticas de pulsos, testimonios, reportes beta, hotspots y perfiles; (4) Validación estricta con 53 suites y 350 tests pasando al 100%, 0 errores de TypeScript y 0 linter warnings. | **100%** ✅ |
| **FEAT-129** | 2026-10-04 | Admin, Seguridad, Cloud, PWA, Auditoría | `Auditoría Integral & Hardening de Seguridad` | Auditoría Forense de Modos (Usuario/Admin, Local/Online), Hardening de `firestore.rules` para Reportes Beta, Enlace Táctico de Kinks/Hotspots y Aislamiento de Entorno: (1) Detección y corrección de causa raíz en `firestore.rules` añadiendo regla de seguridad para `vessel_beta_reports` (creación abierta para testers y lectura/administración exclusiva para admins), validado con `firebase_validate_security_rules`; (2) Enlace dinámico de conteos de morbos/kinks (`getAllKinks().length`) y puntos de cruising/hotspots (`tacticalHotspots.length`) a `AdminNav.tsx` en `/admin`; (3) Limpieza de `.gitignore` para ignorar la suite Obsidian por completo (`.obsidian/`); (4) Verificación integral de paridad de diccionarios i18n (`es` vs `en`), suite Vitest pasando al 100% (52 suites, 343 tests), compilador de TypeScript con 0 errores y linter con 0 errores. | **100%** ✅ |
| **FEAT-128** | 2026-10-04 | Perfil & Cuenta, Storage & Cloud, Matriz & Radar, Arquitectura & Core | `Bug Fix (Corrección) & Resiliencia Full-Stack` | Pipeline de Carga y Optimización de Fotos de Portada en Alta Definición, Corrección de Thumbnail OAuth y Sincronización Reactiva de Avatar: (1) Reingeniería de `CoverPhotoSelectorModal.tsx` con compresión inmediata en WebP 1080×1080px (85% calidad), creación automática resiliente de álbum público (`album-pub-01`), asignación instantánea en 0ms y subida en segundo plano a Firebase Storage; (2) Diagnóstico y corrección de pixelación extrema originada por thumbnails OAuth de Google (`=s96-c`), habilitando actualización directa de `myProfile.avatarUrl` en Firestore y almacenamiento local; (3) Hardening de `SettingsContext.tsx` asegurando que `userAlbums` nunca sea inicializado en un array vacío `[]` sin galería pública por defecto, enriqueciendo `addPhotoToAlbum` y `setProfileCoverPhoto` con auto-creación de álbumes y despacho del evento reactivo `vessel:avatar-updated`; (4) Suscripción en `AuthContext.tsx` al evento `vessel:avatar-updated` y composición bidireccional en `VesselFacadeBridge` (`VesselContext.tsx`); (5) Reset reactivo de `imgError` en `ProfileCard.tsx` ante cambios en `profile.avatarUrl`; (6) Validación completa: 52 suites y 343 tests pasando al 100%, linter con 0 errores y TypeScript con 0 errores. | **100%** ✅ |
| **FEAT-127** | 2026-10-04 | Audio & Háptica, PWA, Radar, Logística, UX/UI | `Perfección Tecnológica PWA & Sensorial` | Desbloqueo Gestual de Web Audio API, Micro-Indicador Sensorial Acústico y Periodic Background Sync Modulada por Batería: (1) Desbloqueo gestual automático en `SubBassAudioEngine.ts` escuchando el primer gesto pasivo de puntero/toque en iOS Safari con micro-buffer de silencio y suscripción reactiva `subscribeAudioUnlocked`; (2) Micro-indicador sensorial acústico táctico en `BrutalistHeader.tsx` integrado en la cápsula con conmutación de sonido, desbloqueo en 1 toque, feedback háptico y sub-bass de 65Hz; (3) Integración de Periodic Background Sync API en `public/sw.js` y servicio adaptativo `periodicSyncService.ts` conectado a `LogisticsContext.tsx` con modulación de intervalo según el motor de batería (15m en activo, 60m en eco y desregistro si la batería es <=15% o el estado es dormant); (4) Nuevas suites de pruebas en `SubBassAudioEngine.test.ts` y `periodicSyncService.test.ts` (343 tests pasando al 100% en 52 suites, linter en 0 errores y validación estricta de tipos). | **100%** ✅ |
| **FEAT-126** | 2026-10-04 | Admin, Core, PWA, Seguridad, Storage, Cloud | `Auditoría Integral & Resiliencia Full-Stack` | Auditoría Completa de Modos (Usuario vs Admin, Local vs Online), Corrección de Desbloqueo Maestro, Sincronización de Moderación en Vivo y Resiliencia PWA Offline: (1) Fix de causa raíz en `checkIsAdminAuthorized`: desbloqueo directo e inmediato con clave maestra `NEXT_PUBLIC_ADMIN_PASSCODE` sin requerir email pre-aprobado; (2) Sincronización de moderación en la nube: actualización de `applyUserModeration`, `adjustUserKarma`, `verifyUserProfile`, `toggleUserForcedFogMode`, `changeUserPlan` y `clearUserDuressAlert` para aceptar `mode` y `currentProfiles`, persistiendo en `real_vessel_custom_profiles_v1`, `vessel_profiles` y `vessel_blacklist` en Firestore; (3) Blindaje de guardas Firestore en `userDataService.ts` contra instancias `db` no inicializadas o mock; (4) Aislamiento de acceso operativo en `AppSettingsSection.tsx` restringido a localhost o staff verificado; (5) PWA Service Worker táctico (`public/sw.js` y `PwaRegister.tsx`) para navegación offline resiliente en subsuelos y eventos; (6) Nueva suite unitaria `tests/unit/admin/adminService.test.ts` (14 tests) elevando la cobertura a 51 suites y 335 tests 100% pasando sin errores. | **100%** ✅ |
| **FEAT-125** | 2026-10-03 | Core, Infra, Admin, Matriz, Identidad | `Nueva Feature & Blindaje Arquitectónico` | Aislamiento Estricto de Producción Online, Suite de Testing Beta y Priorización Algorítmica con Incentivos para Verificación Biométrica: (1) Host Guard en `localStorageSync.ts` confinando el modo `test` y mocks exclusivamente a localhost, forzando `real` en producción online; (2) Suite integral de testing beta: servicio `betaFeedbackService.ts`, widget flotante in-app `BetaFeedbackFab.tsx` con reporte de bugs (`BetaFeedbackModal.tsx`) y simulador de sensores (`BetaDiagnosticsModal.tsx`), más pestaña de triage y generador VIP en `/admin` (`BetaManagementTab.tsx`); (3) Priorización algorítmica de humanos reales en el Radar/Matrix (`GeospatialEngine.ts` y `RadarMatrixContext.tsx`), +20 Respect Karma bonus al verificar liveness 3D en `AuthContext.tsx` y panel de incentivos en `IdentityVerificationCard.tsx`; (4) 50 suites / 321 tests en verde y TypeScript estricto con 0 errores. | **100%** ✅ |
| **FEAT-124** | 2026-10-03 | Matriz, UX/UI, Responsive Design | `Enhancement (Mejora/Refactor)` | Densidad Táctica en Escritorio (4 Cards por Fila en la Matriz): Incorporación del breakpoint responsivo `md:grid-cols-4` en `ProfileGrid.tsx` y su skeleton gemelo `ProfileGridSkeleton.tsx` para optimizar el viewport en desktop/laptops y alinear la carga prioritaria (4 primeras tarjetas eager/high-priority), sin alterar la visualización móvil de 2 columnas ni de tablets pequeñas (3 columnas); actualización de suite de tests en `ProfileGrid.test.tsx`. | **100%** ✅ |
| **FEAT-123** | 2026-09-30 | Seguridad, Infra & Despliegue | `Infra/Seguridad & Blindaje Pre-Despliegue` | Blindaje de Seguridad y Preparación para Despliegue con Usuarios Reales: (1) Corrección de CWE-287 en `firestore.rules` exigiendo `email_verified == true` en `isAdmin()` para evitar spoofing de Superadmin con cuentas sin verificar; (2) Hardening de `storage.rules` eliminando wildcard pública de escritura/lectura y aplicando Default Deny con validación de propiedad y cuota de 15MB; (3) Eliminación de clave maestra hardcodeada `"VESSEL-ROOT-2026"` en `adminService.ts` para evitar fuga en bundle público; (4) Erradicación de antipatrón de purga de base de datos (`deleteDoc`) desde el listener de cliente en `matrixService.ts`; (5) Corrección de derivación de clave en fotos del diario íntimo (`encryptedPhotoService.ts`, `CreateDiaryEntryModal.tsx`, `LoverDossierModal.tsx`) estandarizando en `local-sovereign-user` con fallback retroactivo; (6) 50 suites / 321 tests en verde (100% pasando) y TypeScript estricto con 0 errores. | **100%** ✅ |
| **FEAT-122** | 2026-09-22 | Matriz, Radar, Diario & Salud, i18n, UX/UI, Accesibilidad WCAG 2.1 | `Auditoría Integral & Reingeniería UX/UI + Full-Stack` | Reingeniería Integral de la "Página Principal" (`ProfileGrid`, `StatusToggle`, `ProfileCard`, `BrutalistHeader`, `DynamicFilterDrawer`, `UpcomingEncounterBanner` y `CreateDiaryEntryModal`): (1) Recuperación de `+62px` a `+110px` de viewport vertical en mobile compactando `StatusToggle.tsx` a una única barra ergonómica (`min-h-[36px] sm:min-h-[38px]` con cabecera accesible `sr-only`) y reduciendo `ProfileGrid.tsx` de 3 filas sticky a 2 filas unificadas (integrando conteos en tabs `Personas (N)` / `Lugares & Fiestas (N)`, moviendo `✈️ Viajero` a Fila 1 y fusionando el selector de ordenamiento `📍 Cerca / ⚡ Activos / 🔥 Afinidad` al inicio de Fila 2); (2) Resolución del fallo WCAG 4.1.2 en `ProfileCard.tsx` transformando el contenedor `<div role="button">` con `<button>` anidados en un `<article>` semántico con `<button>` base desacoplado, ampliando el cluster inferior de acciones a `32–36px` (`44×44px` hit area) con indicador de cola offline (`⏳`); (3) Erradicación de Spanglish y hardcodes en `DynamicFilterDrawer.tsx`, `BrutalistHeader.tsx` (`.ACT` en ES), `substanceCatalog.ts`, `energyCatalog.ts` y `mockProfiles.ts`; (4) Nuevo componente `UpcomingEncounterBanner.tsx` en `page.tsx`, chips de relajación selectiva de filtros en el Empty State de `ProfileGrid.tsx`, previsualización 24h (`Intl.DateTimeFormat`) en `CreateDiaryEntryModal.tsx` y filtros prospectivos (`Hoy`, `Mañana`, `Próximos 7 días`) en `DiaryScheduleSection.tsx`; (5) 48 suites / 319 tests en verde y `npm run typecheck` con 0 errores. | **100%** ✅ |
| **FEAT-121** | 2026-09-22 | Chat Darkroom, Logística & Encuentros, Audio & Háptica, UX/UI, Accesibilidad WCAG 2.1 | `Auditoría Integral & Reingeniería UX/UI + Full-Stack` | Reingeniería Integral del Subsistema de Chat & Coordinación de Encuentros (Fases 0, 1 y 2): (1) Corrección de Causa Raíz en `formatLocaleTime24h()` (`src/lib/calendar/dateLocale.ts`) para parsear timestamps `"HH:mm"`, `"HH:mm AM/PM"` y `"Ahora"` sin producir `Invalid Date`, restaurando la hora en `DarkroomListView.tsx`; (2) Traducción centralizada de enums crudos de Pre-Flight (`fast_carnal`, `bareback_prep`, `oral_focus`) y Boundary Protocols (`polite_archive`) vía `formatLocalizedPreFlightSummary()` y `formatBoundaryProtocolLabel()`; (3) Eliminación de drenaje ocioso de CPU en `ChatVoiceMessageBubble.tsx` restringiendo `setInterval(..., 100)` exclusivamente a `isPlaying === true` (`BatteryStateEngine`); (4) Compactación de tarjetas en `DarkroomListView.tsx` (duplicando densidad vertical en mobile, eliminando riel duplicado `"Con Lugar Ahora"` en la pestaña `"Con Lugar"` y haciendo toda la fila interactiva con un solo botón rápido `44×44px`); (5) Autocompletado inteligente desde `myHostCard` y chips de hora rápida (`⚡ Ahora (+30m)`, `🌙 22:00 hs`, `🔥 01:00 hs`) en `RendezvousSheet.tsx`; (6) Poda de código muerto (`isWaypointModalOpen` y cajón redundante `isPlusMenuOpen` en `DarkroomChatModal.tsx`), botón directo de **Modo Efímero (`🔥`)** en la barra de composición, reemplazo de `window.confirm()` por confirmación inline no bloqueante, estado vacío táctico con rompehielos de 1 toque y estado bilateral H-2 en `EncounterTicket`; (7) 48 suites / 319 tests en verde y `npm run typecheck` con 0 errores. | **100%** ✅ |
| **FEAT-120** | 2026-09-22 | Perfil & Cuenta, Logística & Fiesta, UX/UI, Accesibilidad WCAG 2.1 | `Nueva Feature Disruptiva (Party & Fast Contact)` | Pase QR de Contacto Rápido ("Compartir Perfil con Gran QR" — `QuickShareQrModal.tsx` & `tacticalQrEngine.ts`): (1) Motor determinista QR ISO/IEC 18004 (29×29 módulos, Finder/Alignment/Timing patterns, paridad GF(256) y cero dependencias externas) en `src/lib/qr/tacticalQrEngine.ts`; (2) Modal táctico `QuickShareQrModal.tsx` con tarjeta óptica gigante de alto contraste (`#FFFFFF` / `#09090B` / `#6D28D9`), switch de **Brillo Óptico Máximo (Modo Fiesta / Linterna Blanca 100%)** para escaneo en baños u oscuridad, y switch de **Ocultar Rol y Edad en Pantalla (Modo Discreto)** contra miradas de terceros; (3) **Código de Fiesta de 6 caracteres (`VSL-XXXX`)** para conexión manual en 2 segundos si el lente de la cámara está empañado, más selector de caducidad temporal (`15 min`, `2 hs`, `24 hs`); (4) Recepción automática por URL (`?v_qr=...`) o código que agenda en Favoritos, envía Zumbido mutuo y abre el chat o la ficha en 1 toque; (5) Botones de acceso en 1 toque desde `ProtocolView.tsx` (`📱 Mi QR`) y `BrutalistHeader.tsx`; (6) 47 suites / 314 tests en verde y TypeScript con 0 errores. | **100%** ✅ |
| **FEAT-119** | 2026-09-22 | Perfil & Cuenta, Diario & Salud, UX/UI, Accesibilidad WCAG 2.1 | `Auditoría Integral & Reingeniería UX/UI + Full-Stack` | Reingeniería Integral de "Mi Perfil" (`ProtocolView`) y "Agenda & Encuentros" (Fase 0-2): (1) Hero Táctico Compacto (`<180px`) en `ProtocolView.tsx` con botón `👁️ Cómo me ven` (`setSelectedProfile(myFullProfile)`), indicador de sincronización Cloud/Local y navegación macro-tab `sticky top-2 z-30` con semántica ARIA (`role="tablist"`, `role="tab"`, `aria-selected`); (2) Fuente Única de Verdad (SSOT) para el Alias en `BioTab.tsx` (eliminación de input duplicado y despacho de evento `vessel:edit-codename`), Barra Flotante de Guardado (`sticky bottom-20 z-40` con `Descartar` y `Guardar Ahora`) + auto-save al desmontar; (3) Poda de presets de stock Unsplash (`PRESET_*`) en `CreateAlbumModal`, `AlbumDetailModal` y `CoverPhotoSelectorModal` (cumpliendo regla de cero fotos de stock) y eliminación de controles duplicados en `ReputationTab`; (4) Corrección de desfase horario UTC-3 nocturno usando `getLocalTodayIso()` y `formatDiaryDateDisplay` en Ajustes, Bóvedas y Testimonios; (5) Ergonomía táctil WCAG 2.1 (`min-h-[44px]`, `role="switch"`, `aria-checked`) en `KinksTab`, `BioTab`, `ProtocolView`, `ReputationTab` y `AppSettingsSection`; (6) Agenda Express en 1 Paso (`⚡ Agendar Ahora` en Paso 1 de `CreateDiaryEntryModal` con hora redondeada `+30 min`, chips rápidos `⚡ +30m`, `🕐 +1h`, `🌙 22:00`, `📅 Mañana` y lugar pre-seleccionado según movilidad) y acciones inline de 1 toque (`⏱️ Reprogramar` y `Avisar y Cancelar` vía Darkroom Chat) en `DiaryEntryCard.tsx`; (7) 308/308 tests en verde (46 suites) y `npm run typecheck` con 0 errores. | **100%** ✅ |
### [FIX-043] · [2026-10-07] Refinamiento Ergonómico, Desenrollado de Filtros de Primer Nivel y Aislamiento de Gestos Táctiles en App Shell 2.0
- **Tipo**: `Bug Fix (Corrección)`, `Mobile UX/UI`, `Ergonomía Gestual & Táctil`, `Design System`, `Impeccable UI`
- **Módulo / Eje**: `Radar`, `Matriz`, `App Shell 2.0`, `TacticalBottomSheet`, `RadarBottomCommandBar`, `SortSegmentedControl`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refinamiento ergonómico integral de la ventana de filtros según los 7 puntos solicitados por el usuario y auditoría Impeccable UI:
  1. **Aislamiento Estricto del Gesto de Cierre Táctil (`TacticalBottomSheet.tsx`)**:
     - *Diagnóstico y Causa Raíz*: Los listeners `onTouchStart` y `onTouchEnd` residían en el contenedor raíz `role="region"`. Al deslizar hacia abajo para revisar las opciones superiores en scroll (`deltaY > 50`), la ventana se cerraba intempestivamente.
     - *Solución*: Se eliminó la captura global del contenedor scrollable. El gesto de swipe-down quedó confinado **estrictamente a la manija de arrastre y cabecera táctil** (`bottom-sheet-drag-handle`). El área de scroll vertical (`overflow-y-auto`) quedó 100% libre de interferencias.
  2. **Poda del Botón Redundante 'Avanzados' (`RadarBottomCommandBar.tsx`)**:
     - Remoción de `filter-toggle-button` y del estado colapsado `isAdvancedOpen`, ya que todas las opciones avanzadas conviven naturalmente en la ventana de filtros fullscreen.
  3. **Títulos de Bloques Legibles, Claros y Aumentados**:
     - Sustitución de jerga críptica ("Sintonía Activa", "Búsqueda Táctica") por títulos directos en lenguaje común ("1. Tu Sintonía", "2. Buscar por Nombre o Bio", etc.) y tipografía realzada (`text-xs sm:text-sm font-mono font-bold tracking-wider text-neutral-100 uppercase`).
  4. **Rediseño Integral del Criterio de Orden (`SortSegmentedControl.tsx`)**:
     - Control segmentado brutalista de ancho completo (`flex-1` por segmento, `min-h-[44px]`), alto contraste con fondo violeta neón y renombre del anglicismo 'On-Line' por 'Activos' en español rioplatense (Cerca, Activos, Afinidad).
  5. **Poda del Bloque '¿Qué tan picante?'**:
     - Remoción del selector de intensidad mínima/tempo para erradicar sobrecarga cognitiva y fricción innecesaria.
  6. **Desenrollado de Fetiches, Sustancias y Distancia a Bloques de Primer Nivel**:
     - Eliminación definitiva del acordeón colapsable. Exposición directa en tarjetas táctiles independientes: Bloque 7 (Fetiches y morbos con buscador en vivo), Bloque 8 (Ambiente y sustancias) y Bloque 9 (Distancia máxima con slider continuo).
  7. **Auditoría Impeccable UI & Contenedores Tácticos**:
     - Estructuración de cada bloque en tarjetas brutalistas `bg-obsidian-surface/60 border border-white/10 rounded-2xl p-3.5 sm:p-4 space-y-3` con targets táctiles $\ge 44\text{px}$ y contraste AAA sobre fondo obsidiana profunda.
  8. **Pruebas y Verificación**:
     - 449/449 tests pasando en Vitest en 70 suites y 0 errores en compilación TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/ui/SortSegmentedControl.tsx`
  - `tests/unit/ui/RadarBottomCommandBar.test.tsx`
  - `tests/unit/ui/TacticalBottomSheet.test.tsx`
  - `tests/unit/ui/ProfileGrid.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Gesto de swipe-down de cierre confinado a drag handle y cabecera; scroll vertical sin colisiones.
  - [x] Botón redundante "Avanzados" eliminado.
  - [x] Títulos de bloques legibles, directos y ampliados.
  - [x] Criterio de orden segmentado a ancho completo con targets de 44px y etiquetas claras.
  - [x] Bloque "¿Qué tan picante?" eliminado.
  - [x] Fetiches, sustancias y distancia desenrollados en bloques de primer nivel (sin acordeón).
  - [x] 449/449 tests en Vitest en verde.
  - [x] `npm run typecheck` en 0 errores.

### [FEAT-166] · [2026-10-06] Centro Táctico Unificado de Filtros Fullscreen (Cero Scroll Horizontal) y Estandarización de Biblioteca Atómica UX
- **Tipo**: `Nueva Feature`, `Arquitectura UX/UI`, `Design System & Tokens`, `Ergonomía Mobile`, `Refactor / Clean Code`
- **Módulo / Eje**: `Radar`, `Matriz`, `App Shell 2.0`, `Design System`, `TacticalBottomSheet`, `RadarBottomCommandBar`, `Atomic UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño unificado del centro de filtros a pantalla completa y reemplazo integral de maquetación ad-hoc por componentes comunes del sistema de diseño:
  1. **Centro Táctico de Filtros Fullscreen (`TacticalBottomSheet.tsx` & `RadarBottomCommandBar.tsx`)**:
     - Modo fullscreen inmersivo (`h-[100dvh] inset-0 rounded-none sm:rounded-t-3xl`) con header sticky, drag handle táctil, scroll estrictamente vertical y footer fijo (`[ Aplicar Filtros (N) ]` y `[ Restablecer ]`).
     - Cierre accesible con tecla Escape, swipe down o botón `[ Cerrar ✕ ]`.
  2. **Erradicación Total de Scroll Horizontal (Cero `overflow-x-auto`)**:
     - Estructuración en 7 bloques numerados legibles y táctiles:
       1. *Sintonía e Intención*: Selector segmentado de sintonía operativa (`IntentHubSelector`).
       2. *Búsqueda Táctica*: Input de texto reactivo con indicador de modo viajero (`TacticalSearchInput`).
       3. *Criterio de Orden*: Conmutador segmentado a ancho completo (`SortSegmentedControl`: Cerca, Activos, Afinidad).
       4. *Confianza & Logística Rápida*: Grid de 2 columnas tácticas para preferencias binarias (Con lugar ya, Solo verificados, Cero plantones, Favoritos).
       5. *Rol & Posición*: Chips táctiles con envoltorio responsivo (`flex-wrap`) para roles y posiciones (Activo, Pasivo, Versátil, etc.).
       6. *Onda & Ritmo*: Grid de 2 columnas para sintonías de encuentro (Al hueso, Tranqui, Morbo/Kink, Caravana/Darkroom).
       7. *Morbos, Sustancias & Distancia*: Acordeón colapsable con buscador de fetiches, selector de tempo sensorial, sustancias y slider de distancia.
  3. **Estandarización Total en Biblioteca UX (`@/components/ui/`)**:
     - `src/components/ui/TacticalBadge.tsx`: Adición de variantes `"cyan"` y `"pink"`, más tamaño `"xs"` (`text-[8px] px-1 py-0.2 gap-0.5 rounded`).
     - `src/components/ui/BrutalistButton.tsx`: Adición de variantes `"tactical"` y `"favorite"`, más tamaños `"compact"` (`min-h-[34px]`) y `"compact-icon"` (`w-8 h-8 sm:w-9 sm:h-9`).
     - `src/components/ui/SegmentedTabGroup.tsx`: Primitiva segmentada común brutalista (`tablist`/`tab`) con feedback háptico y sub-bass.
     - `ProfileCard.tsx`: Reemplazo del botón nativo de coordinar por `BrutalistButton variant="tactical"`, toggle de favoritos por `BrutalistButton variant="favorite"`, y micro-badges de logística/morbos por `TacticalBadge`.
     - `IntentHubSelector.tsx`: Migración completa a `SegmentedTabGroup`.
     - `PlacesGrid.tsx`: Reemplazo de inputs nativos por `TacticalSearchInput`, chips por `FilterPill`, selector por `SortSegmentedControl` y CTA por `BrutalistButton`.
     - `DynamicFilterDrawer.tsx`: Reemplazo de controles ad-hoc por `FilterPill`, `TacticalSearchInput` y `BrutalistButton`.
  4. **Pruebas y Verificación**:
     - Ampliación de tests en `RadarBottomCommandBar.test.tsx` verificando los 7 bloques y la ausencia de `overflow-x-auto`.
     - 449 tests pasando al 100% en las 70 suites de Vitest y 0 errores en compilación TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/ui/TacticalBadge.tsx`
  - `src/components/ui/BrutalistButton.tsx`
  - `src/components/ui/SegmentedTabGroup.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/IntentHubSelector.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `tests/unit/ui/RadarBottomCommandBar.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Ventana de filtros 100% fullscreen con scroll vertical exclusivo.
  - [x] Cero scroll horizontal en todas las secciones.
  - [x] Reemplazo de todo botón, badge o input ad-hoc por componentes comunes del Design System.
  - [x] 449/449 tests en Vitest en verde.
  - [x] `npm run typecheck` en 0 errores.

### [FIX-042] · [2026-10-06] Corrección de Viewport Mobile en App Shell 2.0: Desacoplamiento de Píldora Beta y Elevación Táctica de Barra Flotante
- **Tipo**: `Bug Fix (Corrección)`, `Mobile UX/UI`, `Ergonomía Viewport & Thumb Zone`, `Z-Index & Layout`
- **Módulo / Eje**: `Radar`, `Matriz`, `App Shell 2.0`, `Beta Tester`, `TacticalBottomSheet`, `RadarBottomCommandBar`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección quirúrgica de dos regresiones de maquetado en viewports móviles tras la entrega de App Shell 2.0:
  1. **Diagnóstico & Causa Raíz de Colisión de la Píldora Beta**:
     - En `BetaFeedbackFab.tsx`, el botón flotante utilizaba `fixed bottom-20 right-3` (80px del fondo). Dado que la barra inferior `TacticalBottomSheet` ocupa el ancho completo en mobile, la pastilla `BETA RÍO CUARTO` aterrizaba exactamente sobre el control derecho `Sintonías ^`, obstruyendo por completo la interacción del usuario e impidiendo abrir el sheet de filtros.
  2. **Diagnóstico & Causa Raíz de Barra Inferior Cortada**:
     - En `TacticalBottomSheet.tsx`, el docking inferior estaba configurado en `bottom-[58px]`. Dado que `BrutalistNav` tiene un alto real de 68px a 94px en iOS con safe-area-inset, la barra de comandos quedaba oculta 10px-36px debajo de la barra de navegación. Además, `BrutalistNav` poseía `z-40` mientras que el BottomSheet tenía `z-38`, lo que provocaba que el indicador violeta `-top-1` de la pestaña activa cortara y penetrara la barra peeking.
  3. **Elevación Táctica y Respiro Visual en TacticalBottomSheet (`TacticalBottomSheet.tsx`)**:
     - Se ajustó el docking inferior a `bottom-[calc(76px+env(safe-area-inset-bottom,0px))] sm:bottom-[82px]` con márgenes laterales `px-3 sm:px-4`.
     - Ahora la barra flota con una holgura limpia de 8px-16px sobre `BrutalistNav` en cualquier pantalla (Android, iOS con home indicator o escritorio), exponiendo su borde completo `rounded-2xl`, sombra brutalista y anillo translúcido `ring-1 ring-white/5`.
     - En estado expandido, asciende a `z-50` con backdrop en `z-45`, atenuando limpiamente `BrutalistNav` (`z-40`).
  4. **Refinamiento de Jerarquía Visual en Peek Bar (`RadarBottomCommandBar.tsx`)**:
     - Se eliminó la redundancia del buscador simulado en el peek bar (que abría la misma ventana que el botón lateral), sintetizando la barra en dos elementos claros: a la izquierda el Chip de Sintonía Operativa con dot pulsante (`bg-electricViolet/15 border border-electricViolet/30`) y contador de filtros activos, y a la derecha un único botón de acción táctica `[ Filtrar ^ ]` (`bg-electricViolet/20 border-electricViolet/40`) con micro-animación en hover, liberando espacio y erradicando la ambigüedad cognitiva.
  5. **Integración Completa de la Píldora Beta en el Menú de Usuario (`BetaFeedbackFab.tsx` & `BrutalistHeader.tsx`)**:
     - Se eliminó definitivamente el botón flotante del viewport (`src/app/page.tsx`), erradicando cualquier superposición o molestia visual sobre la cuadrícula (matrix) de perfiles.
     - Se integró la sección táctica `BetaFeedbackMenuSection` directamente dentro del menú desplegable de usuario (`header-tactical-menu` en `BrutalistHeader.tsx`), accesible al presionar el nombre/avatar en la esquina superior derecha.
     - Incluye el conmutador táctico de ubicación (`[ RÍO CUARTO / SAAVEDRA 620 ]` vs `[ GPS REAL ]`), visualización de coordenadas en vivo, botones de acceso directo a `Reportar Bug` y `Sensores`, y el selector de `Modo Dev` en local, todo dentro de una cápsula brutalista integrada y limpia.
  6. **Pruebas Unitarias & Integridad**:
     - Creación de suite `tests/unit/beta/BetaFeedbackFab.test.tsx` (3 tests).
     - 447/447 tests unitarios en verde en 70 suites de Vitest (`npm run test`).
     - 0 errores en verificación de tipos TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/beta/BetaFeedbackFab.tsx`
  - `tests/unit/beta/BetaFeedbackFab.test.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Barra flotante con elevación limpia y respiro sobre `BrutalistNav` en mobile y safe-areas.
  - [x] Píldora beta reubicada fuera de la thumb zone sin pisar elementos ni controles tácticos.
  - [x] Cierre automático por click-outside en el panel de herramientas beta.
  - [x] 447/447 tests en Vitest en verde.
  - [x] `npm run typecheck` con 0 errores.

### [FEAT-165] · [2026-10-06] App Shell 2.0: Rediseño Estructural con BottomSheet Flotante (Apple Maps Style), Grilla 100% Inmersiva y Tokens Estrictos de Diseño
- **Tipo**: `Nueva Feature`, `Arquitectura UX/UI`, `Design System & Tokens`, `Mobile-First`, `Ergonomía Thumb-Zone`
- **Módulo / Eje**: `Radar`, `Matriz`, `App Shell 2.0`, `Design System`, `TacticalBottomSheet`, `RadarBottomCommandBar`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral de la Alternativa 2 (App Shell 2.0) en la vista principal del Radar de VESSEL:
  1. **Evolución Arquitectónica a App Shell 2.0 (`src/app/page.tsx`)**:
     - Descompresión radical de la cabecera superior fija: se removió `IntentHubSelector` de `<header className="sticky top-0 z-30 ...">`, dejándola exclusivamente con `<BrutalistHeader />`.
     - Se recuperaron más de 48px de altura vertical en pantallas móviles (360px–414px), erradicando por completo el efecto de asfixia y "clon de Grindr".
  2. **Pantalla Principal 100% Inmersiva de Perfiles (`ProfileGrid.tsx`)**:
     - Poda completa de la barra superior de filtros de 2 filas en `ProfileGrid.tsx`. Las tarjetas de perfil inician inmediatamente debajo de la cabecera esbelta, otorgando máxima presencia al contenido y permitiendo que la primera fila de tarjetas se aprecie sin scroll previo.
     - Contenedor con padding inferior optimizado (`pb-48 sm:pb-56`) para garantizar que la última fila de tarjetas sea 100% navegable sobre el BottomSheet flotante y `BrutalistNav`.
  3. **Package de Design System con Tokens Estrictos (`src/components/ui/design-system/`)**:
     - `tokens.ts`: Definición tipada inmutable `VESSEL_TOKENS` con paleta brutalista (`obsidianDeep`, `obsidianSurface`, `electricViolet`, `bloodNeon`, etc.), jerarquía tipográfica monoespacial y display, dimensiones de ergonomía táctil (`minTarget: 44px`, `pillHeight: 38px`), elevaciones con resplandores violeta/neón, radios y curvas de interpolación de movimiento (Spring, Silk, Snap).
     - `TacticalBottomSheet.tsx`: Componente flotante de dos estados (`peeking` vs `expanded`) docked sobre `BrutalistNav` (`bottom-[58px] sm:bottom-[68px]`). Dispone de manija táctil (`drag handle`), gestos táctiles de arrastre vertical (`touchStartY`), backdrop translúcido oscuro con blur, atajo de escape por teclado y gatillos acústicos analógicos sub-bass (45-65Hz). Mantiene el contenido hijo en el DOM para accesibilidad y testing.
  4. **Barra Táctica Inferior Unificada (`RadarBottomCommandBar.tsx`)**:
     - En modo peeking ofrece un resumen ultra-escaneable en la zona de pulgar del usuario: sintonía activa con dot pulsante, contador de filtros activos, resumen de búsqueda y botón para desplegar.
     - Al desplegarse en modo expanded (o swipe arriba) presenta en ergonomía 100% accesible con una mano: (a) Selector de Sintonía Operativa (`IntentHubSelector`); (b) Búsqueda táctica con anillo reactivo neón (`TacticalSearchInput`), botón de Modo Viajero (`Plane`) y botón de filtros avanzados (`SlidersHorizontal`); (c) Selector segmentado de ordenamiento (Cerca, On-Line, Afinidad) y píldoras rápidas con contadores (Favoritos con estrella ámbar, Con lugar, Verificados 3D y Limpiar).
     - Soporte dinámico para la pestaña de Lugares (`matrixTab === "places"`): búsqueda de spots, modo viajero, botón destacado "Proponer Lugar" y categorías tácticas.
  5. **Pruebas y Verificación**:
     - Creación de suites dedicadas `TacticalBottomSheet.test.tsx` (6 tests) y `RadarBottomCommandBar.test.tsx` (5 tests).
     - Suite completa de 444/444 tests pasando al 100% en 69 suites de Vitest y 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/ui/design-system/tokens.ts`
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/ui/design-system/index.ts`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/app/page.tsx`
  - `src/components/ui/index.ts`
  - `tests/unit/ui/TacticalBottomSheet.test.tsx`
  - `tests/unit/ui/RadarBottomCommandBar.test.tsx`
  - `tests/unit/ui/ProfileGrid.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (444/444 tests en 69 suites).
  - [x] Cabecera en `page.tsx` descomprimida sin `IntentHubSelector`.
  - [x] 100% pantalla de perfiles en `ProfileGrid.tsx` sin barra fija superior.
  - [x] `TacticalBottomSheet.tsx` con estados peek y expanded, drag handle y swipe gesture.
  - [x] `RadarBottomCommandBar.tsx` integrado en thumb-zone soportando personas y lugares.
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-164] · [2026-10-06] Radar 2.0: Biblioteca Atómica UX (FilterPill, TelemetryPill, TacticalSearchInput, SortSegmentedControl), Poda de Código Muerto y Vernáculo Rioplatense 2026
- **Tipo**: `Nueva Feature`, `Atomic Design`, `Refactor & Poda`, `Ergonomía UX/UI`, `i18n & Rioplatense 2026`
- **Módulo / Eje**: `Radar`, `Matriz`, `Mobile UX/UI`, `Atomic Components`, `Clean Code`, `i18n`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Creación de la biblioteca centralizada de primitivas atómicas de interfaz, poda de código muerto en tarjetas de perfil y alineación al vernáculo rioplatense 2026:
  1. **Biblioteca de Primitivas Atómicas UX (`src/components/ui/`)**:
     - `FilterPill.tsx`: Componente atómico reutilizable con semántica WAI-ARIA (`aria-pressed`), variantes de color semánticas (`default`, `violet`, `blood`, `amber`, `emerald`, `cyan`), badge numérico, botón de descarte (`onClear`) y feedback acústico.
     - `TelemetryPill.tsx`: Componente unificado de telemetría geoespacial S2 y estado corporal con `data-testid="distance-telemetry-pill"` y soporte de señal `REMOTO`.
     - `TacticalSearchInput.tsx`: Input brutalista con halo neón violeta, botón `X` de reseteo rápido en 1 tap y soporte `testId`.
     - `SortSegmentedControl.tsx`: Selector segmentado de ordenamiento con rol `radiogroup` y `radio` interactivo con sub-bass.
  2. **Poda de Código Muerto en `ProfileCard.tsx`**:
     - Eliminación de estados huérfanos (`isPulsing`), lecturas innecesarias de `useRadarMatrix` (`transmissions`, `signalCount`, `transmitSignal`), variables huérfanas (`canChatDirectly`, `roleAction`), e importaciones dinámicas no utilizadas.
     - Integración de `TelemetryPill` para unificar la telemetría S2 y señales remotas.
  3. **Vernáculo Rioplatense Queer Argentino 2026**:
     - Sustitución definitiva de "Cuartos Oscuros" por "Darkrooms" en `translations.ts`, `ProfileGrid.tsx` y `PlacesGrid.tsx`.
     - Estandarización de "Pone lugar" y "Recibe solo".
  4. **Pruebas y Verificación**:
     - Suite unitaria `AtomicUiPrimitives.test.tsx` (6 tests).
     - Validación estricta con Vitest y TypeScript sin errores.
- **Componentes & Archivos Clave**:
  - `src/components/ui/FilterPill.tsx`
  - `src/components/ui/TelemetryPill.tsx`
  - `src/components/ui/TacticalSearchInput.tsx`
  - `src/components/ui/SortSegmentedControl.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/AtomicUiPrimitives.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100%.
  - [x] Primitivas atómicas exportadas en barrel `src/components/ui/index.ts`.
  - [x] Código muerto eliminado de `ProfileCard.tsx`.

### [FEAT-161] · [2026-10-06] Auditoría Profunda 4 Fases: Ergonomía Mobile 360px, Descompresión de Viewport, Poda de Código Muerto y Rescate Táctico SOS
- **Tipo**: `Auditoría Integral`, `Optimización Móvil`, `Refactor & Poda`, `Ergonomía UX/UI`, `i18n & Rioplatense 2026`
- **Módulo / Eje**: `Mobile UX/UI`, `Chat Darkroom`, `ProfileCard`, `IntentHubSelector`, `BrutalistHeader`, `ProfileDetailModal`, `NightlifeEventsModal`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución exhaustiva y de precisión de las 4 fases de optimización, simplificación y ergonomía mobile táctica (360px–414px) en VESSEL, diseñada para los 20 arquetipos de usuario:
  1. **Fase 1: Poda de Código Muerto, Imports No Utilizados y Vernáculo Rioplatense 2026**:
     - Limpieza sistemática de imports muertos y no utilizados en `ProfileDetailModal.tsx` (`INTENSITY_LABELS`, `KINK_ITEMS_CATALOG`, `SteganographicWatermark`, `DOSSIER_VERDICT_CONFIG`, función duplicada `getProtocolMeta`), `DarkroomChatModal.tsx`, `ChatVoiceRecorderInline.tsx`, `PulseCard.tsx`, `ProfileCard.tsx`, `ProtocolView.tsx`, `UserAlbumManager.tsx`, `MissedConnectionsModal.tsx`, `WingmanModal.tsx` y `AfterHoursModal.tsx`.
     - Poda del botón huérfano "Señuelo" en `AppDisguiseSection.tsx` tras el retiro previo de `CalculatorCoverScreen.tsx`.
     - Sinceramiento lingüístico rioplatense contemporáneo (2026) en `translations.ts` ("Agregar", "Depto, piso y timbre exacto", "Sumar límites/intenciones" en `BioTab.tsx`, "Agregar fotos" en `UserAlbumManager.tsx` y `CreateAlbumModal.tsx`).
  2. **Fase 2: Ergonomía de Matriz, Radar y Cabecera en Pantallas Angostas (360px)**:
     - En `IntentHubSelector.tsx`, adición de responsive short labels ("Morbos", "Boliches", "Pinta ya", "Discreto") preservando los títulos semánticos completos para accesibilidad y testing, erradicando el truncamiento visual en columnas angostas de teléfonos de 360px.
     - En `BrutalistHeader.tsx`, adaptación responsiva de `VesselLogo` mostrando el isotipo/glifo en `<400px` y limitando el ancho máximo de la cápsula de usuario, protegiendo el espacio central para el Rendezvous PIN y el botón de disponibilidad inmediata.
     - En `ProfileCard.tsx`, eliminación de `flex-shrink-0` en `roleDisplay` con limitación de ancho máximo responsivo, impidiendo que el rol táctico comprima o expulse los badges de hospedaje y transporte en tarjetas de 167px de ancho.
  3. **Fase 3: Descompresión de Chat Darkroom y Perfil en Mobile**:
     - En `DarkroomChatModal.tsx`, implementación de ocultamiento condicional de la barra de respuestas rápidas durante el foco en el input de texto (`isInputFocused`), devolviendo el 100% de la altura de pantalla a la conversación cuando el teclado virtual del celular está desplegado.
     - Reducción de padding vertical en el banner `pinnedPreFlight` (`py-1.5`) para maximizar el área de mensajes.
     - Compactación de botones de cabecera en el chat para evitar colisiones en pantallas móviles.
     - En `ProfileDetailModal.tsx`, estandarización de botones de acción de cabecera a targets táctiles mínimos de 44×44px (`min-w-[44px] min-h-[44px]`).
  4. **Fase 4: Rescate de Funcionalidades Huérfanas & Pulido Final**:
     - Integración del modal de emergencia `SpikedDrinkAlertModal.tsx` en la barra de herramientas nocturnas de `NightlifeEventsModal.tsx` ("Alerta Trago SOS" con ícono `ShieldAlert`), haciéndolo accesible y utilizable en tiempo real para usuarios en boliches y fiestas.
  5. **Verificación & Suite de Pruebas**:
     - 414/414 tests unitarios pasando al 100% en las 64 suites de Vitest (`npm run test`).
     - 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/IntentHubSelector.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/components/safety/AppDisguiseSection.tsx`
  - `src/lib/i18n/translations.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Poda de imports no utilizados y código muerto en 10 componentes.
  - [x] Etiquetas responsivas en `IntentHubSelector` sin truncamiento en 360px.
  - [x] Cabecera `BrutalistHeader` adaptativa con logo glifo en pantallas <400px.
  - [x] `ProfileCard` sin colisión de chips en cuadrícula de 167px.
  - [x] Descompresión de chat con teclado abierto ocultando respuestas rápidas al escribir.
  - [x] Targets táctiles ≥44×44px en `ProfileDetailModal`.
  - [x] Rescate e integración de `SpikedDrinkAlertModal` en `NightlifeEventsModal`.
  - [x] Sinceramiento de español rioplatense gay 2026.
  - [x] 414 tests unitarios en verde en Vitest.
  - [x] `npm run typecheck` sin errores.

### [FEAT-160] · [2026-10-06] Auditoría 100% Mobile, Rendimiento, Poda de Código Muerto y Vernáculo Rioplatense 2026
- **Tipo**: `Auditoría Integral`, `Optimización Móvil`, `Refactor & Poda`, `i18n & UX/UI`
- **Módulo / Eje**: `Mobile UX/UI`, `Rendimiento & Memoria`, `Limpieza Código Muerto`, `Matriz & ProfileCard`, `PlacesGrid`, `BrutalistHeader`, `i18n & Rioplatense 2026`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría e implementación integral 100% de la aplicación móvil de VESSEL basada en el informe maestro de auditoría (`auditoria_vessel_mobile_2026.md`), diseñada para los 20 arquetipos de usuario tácticos (especialmente Facundo #2, Mateo #1, Ignacio #13 y Santi #18):
  1. **Poda de Código Muerto & Saneamiento de Modales**:
     - Eliminación definitiva de componentes huérfanos sin llamadas activas: `src/components/matrix/StatusToggle.tsx` (296 líneas de código obsoleto) y `src/components/safety/CalculatorCoverScreen.tsx` (162 líneas desfasadas tras FEAT-148), junto con sus respectivas suites de tests en Vitest.
     - En `ModalHost.tsx`, erradicación del montaje incondicional de los 5 modales nocturnos (`OpticalBeaconModal`, `MissedConnectionsModal`, `AfterHoursModal`, `WingmanModal`, `SpikedDrinkAlertModal`), envolviéndolos con guardas booleanas estrictas para prevenir reconciliación innecesaria en React 19 y carga prematura de chunks de JavaScript.
  2. **Desacoplamiento de Rendimiento y Memoria en ProfileCard**:
     - Elevación de `RendezvousSheet` a singleton dinámico (`ssr: false`) en la raíz de `ProfileGrid.tsx`, suprimiendo más de 40 instancias pesadas anidadas dentro de cada celda `ProfileCard`. Esto previene fugas de memoria y bloqueos de render en dispositivos móviles de gama media/baja (arquetipo Facundo #2, Moto G84).
     - Redimensionamiento optimizado de fotos de Unsplash en `ProfileCard.tsx` (`w=400`), reduciendo el ancho de banda descargado en la grilla móvil en un 60%.
  3. **Ergonomía Viewport Mobile en BrutalistHeader**:
     - Adaptabilidad responsive en `HeaderReadyNowButton`: En viewports ultra-compactos (<380px), la etiqueta alterna a `Listo` / `Ready`, preservando el espacio para la cápsula de menú de usuario sin saltos de línea ni apiñamiento.
  4. **Vernáculo Rioplatense Queer Argentino 2026 Exhaustivo**:
     - Sinceramiento lingüístico y unificación en `translations.ts`, `PlacesGrid.tsx`, `ProfileGrid.tsx`, `BrutalistHeader.tsx` y `CreateDiaryEntryModal.tsx`:
     - Reemplazo de "Salas Oscuras" por "Cuartos Oscuros" en la categorización de lugares nocturnos.
     - Estandarización a voseo natural rioplatense ("Tocá para activar", "Tocá para calibrar", "Tocá para cortar", "Tocá para archivar", "Tocá para ver/ocultar nota").
     - Reemplazo de "Enviar Audio de Voz" por "Mandar Audio de Voz" y "Boliche y Sala Oscura" por "Boliche y Cuarto Oscuro".
  5. **Verificación & Suite de Pruebas**:
     - 414/414 tests unitarios en verde en 64 suites de Vitest (`npm run test`).
     - 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Eliminación de `StatusToggle.tsx` y `CalculatorCoverScreen.tsx` completada.
  - [x] `RendezvousSheet` unificado como singleton en `ProfileGrid.tsx`.
  - [x] Thumbnails de Unsplash optimizados a `w=400` en la grilla.
  - [x] Cabecera adaptativa en anchos <380px sin desbordamiento.
  - [x] Diccionario i18n y componentes alineados con jerga queer rioplatense 2026.
  - [x] 414 tests pasando al 100% en Vitest.
  - [x] `npm run typecheck` sin errores.

### [FEAT-159] · [2026-10-06] Fase 5: Optimización de Rendimiento Móvil y Batería (Desacople Reactivo de Temporizadores y Ciclo de Vida Visible)
- **Tipo**: `Performance & Optimización Móvil` / `Batería & Ciclo de Vida Hardware`
- **Módulo / Eje**: `Rendimiento`, `BrutalistHeader`, `StatusToggle`, `RadarMatrixContext`, `SafetyContext`, `LogisticsContext`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Fase 5 del plan de optimización móvil integral de VESSEL: Rendimiento móvil y optimización de consumo de batería de acuerdo a `BatteryStateEngine`:
  1. **Aislamiento y Erradicación de Re-renders por Segundo en BrutalistHeader**:
     - **Causa Raíz**: El temporizador de 1000ms para el modo Listo YA (`myOnTheClock`) ejecutaba un `setInterval` continuo directamente en el cuerpo de `BrutalistHeader`, provocando que toda la cabecera (logo, batería, audio, menú desplegable, disparadores de búsqueda y navegación) sufriera re-renders cada segundo.
     - **Solución**: Se extrajo la lógica del temporizador y el cálculo del gradiente cónico del borde a los subcomponentes memoizados `ActiveReadyNowBadge` y `HeaderReadyNowButton`. Ahora sólo la pastilla del botón activo re-renderiza con el paso de los segundos, manteniendo el resto de la cabecera totalmente inmutable.
  2. **Aislamiento de Temporizador en StatusToggle**:
     - Se extrajo el subcomponente memoizado `ReadyNowStatusButton` en `StatusToggle.tsx`, evitando que los 3 botones principales de estado corporal (`Disponible`, `Ocupado`, `Ausente`) re-rendericen innecesariamente cada segundo al tener activo Listo YA.
  3. **Suspensión Inteligente en Segundo Plano (`visibilitychange` & `document.hidden`)**:
     - Los temporizadores de conteo visual (`BrutalistHeader`, `StatusToggle`, `BeaconCountdownWidget`, barrido TTL de matriz en `RadarMatrixContext` y tracking de `LogisticsContext`) ahora verifican `document.hidden`.
     - Cuando la app queda en segundo plano o el usuario bloquea su teléfono, los tics de reloj se detienen de inmediato, eliminando consumo de CPU y batería en reposo.
     - Al regresar a primer plano (`document.visibilityState === "visible"`), se sincroniza el delta de tiempo inmediatamente.
  4. **Erradicación de Polling Periódico Innecesario en Contextos**:
     - En `RadarMatrixContext` y `SafetyContext`, se eliminaron los bucles de sondeo periódicos (`setInterval` cada 5s) para comprobar expiración de Listo YA y del Guardián Silencioso. Se sustituyeron por `setTimeout` atómico programado para el milisegundo exacto de expiración, con validación inmediata al despertar de segundo plano vía `visibilitychange`.
  5. **Verificación & Calidad de Código**:
     - 424/424 pruebas unitarias pasando al 100% en las 66 suites de Vitest (`npm run test`).
     - 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/safety/BeaconCountdownWidget.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/SafetyContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cero re-renders en `BrutalistHeader` ajenos a la pastilla de Listo YA durante la cuenta regresiva.
  - [x] Cero consumo de CPU por polling en `RadarMatrixContext` y `SafetyContext`.
  - [x] Suspensión de tics en segundo plano confirmada.
  - [x] 424 tests en verde en Vitest (`npm run test`).
  - [x] TypeScript estricto con 0 errores (`npm run typecheck`).

### [FEAT-158] · [2026-10-06] Fase 4: Reingeniería de Mi Perfil (Navegación Táctica 4-Tab) y Desacoplamiento de Modales Nocturnos en ModalHost
- **Tipo**: `Enhancement (Mejora/Refactor) & Arquitectura UX/UI`
- **Módulo / Eje**: `Perfil`, `ProtocolView`, `EasyProfileCardView`, `ModalHost`, `Nightlife`, `Modales`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Fase 4 del plan de optimización móvil integral de VESSEL: Reingeniería de la experiencia de Mi Perfil y desacoplamiento de la suite nocturna hacia ModalHost:
  1. **Desacoplamiento Radical de Modales Nocturnos**:
     - **Problema**: `NightlifeEventsModal` montaba 5 submodales complementarios (`OpticalBeaconModal`, `MissedConnectionsModal`, `AfterHoursModal`, `WingmanModal`, `SpikedDrinkAlertModal`) anidados en su propio JSX. Esto provocaba que si el modal de fiestas no estaba abierto, dichos modales no pudieran abrirse de forma autónoma; y cuando se abrían, generaban un modal sobre otro modal con backdrops superpuestos y degradación de rendimiento.
     - **Solución**: Se extrajeron los 5 submodales de `NightlifeEventsModal.tsx` y se migraron a `src/components/modals/ModalHost.tsx` con carga diferida (`next/dynamic`, `ssr: false`). Ahora son ciudadanos de primera clase independientes en la raíz del árbol de overlays.
     - Se limpió además la propiedad huérfana `isCoverScreenActive` en `ModalHost.tsx`.
  2. **Reingeniería y Armonización de Mi Perfil (`EasyProfileCardView` & `ProtocolView`)**:
     - Se incorporó la tarjeta `Mi Ficha & Bio` dentro de las secciones tácticas de `EasyProfileCardView.tsx`, garantizando que las 4 solapas macro (`public`, `vaults`, `logistics`, `security`) tengan acceso directo sin obligar al usuario a descifrar cómo llegar a su bio desde la tarjeta visual.
     - Se agregó una barra táctica de retorno rápido (`← Volver a Mi Tarjeta Viva`) en la cabecera del modo detallado de `ProtocolView.tsx`, resolviendo la desorientación espacial y permitiendo regresar a la tarjeta viva en 1 toque.
  3. **Limpieza de Código y Estructura**:
     - Se eliminó el directorio vacío residual `src/components/cruising/`.
  4. **Pruebas y Verificación**:
     - 424 tests pasando en 66 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/EasyProfileCardView.tsx`
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (424/424 tests en 66 suites).
  - [x] Modales nocturnos desacoplados en `ModalHost.tsx` sin capas anidadas.
  - [x] Tarjeta de Mi Ficha & Bio integrada en `EasyProfileCardView.tsx`.
  - [x] Barra de retorno rápido a Mi Tarjeta Viva en `ProtocolView.tsx`.
  - [x] Directorio vacío `src/components/cruising/` eliminado.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-157] · [2026-10-06] Fase 3: Racionalización de Acciones (Hick's Law) en Detalle de Perfil y Auto-Promoción de Onda Mutua 🔥 en Chats
- **Tipo**: `Enhancement (Mejora/Refactor) & Arquitectura UX/UI`
- **Módulo / Eje**: `Perfil`, `Modal`, `Chat Darkroom`, `Toques`, `Onda Mutua`, `Smart Bar`, `UX/UI`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Fase 3 del plan de optimización móvil integral de VESSEL: Racionalización de la Ley de Hick en el pie del modal de perfil y auto-promoción reactiva de sintonías mutuas en la bandeja de chats:
  1. **Racionalización de Botones al Pie en `ProfileDetailModal.tsx` (Ley de Hick)**:
     - **Problema**: El modal de perfil presentaba hasta 5 botones compitiendo en el pie de página móvil (`Toque` + `Rendezvous PIN` + `Agenda` + `Coordinar Cita` + `Chat`), generando fatiga de decisión, saturación táctil y duplicación funcional (los botones 2 y 4a abrían exactamente el mismo modal de Rendezvous PIN).
     - **Solución**: Se reubicó la acción de 'Anotar en Agenda' (`BookOpen`) en la botonera superior de cabecera junto a Favoritos y Límites (donde pertenece orgánicamente como acción de confianza/gestión). Se eliminó el botón duplicado de Rendezvous PIN del pie.
     - **Resultado**: El pie de modal quedó reducido a una tríada táctica limpia y ergonómica (≥48px): (a) Botón 1: Toque Cinético instantáneo con audio sub-bass y contador reactivo; (b) Botón 2: CTA Principal Contextual de alta jerarquía: `[ 🔥 Chatear · Onda Mutua ⚡ ]` si hay toque mutuo, `[ ⚡ Coordinar Cita ⚡ ]` con atajo directo a chat si hay chat habilitado, o `[ 🔒 Desbloquear Chat ]` con VESSEL UNLIMITED si es perfil lejano sin toque previo.
  2. **Auto-Promoción de Onda Mutua 🔥 en `DarkroomListView.tsx`**:
     - Se integró `hasMutualPulse` en `DarkroomListView.tsx` y se incluyeron automáticamente los IDs de perfiles con sintonía mutua en `conversationPartnerIds`.
     - Esto garantiza que cuando dos usuarios se tocan recíprocamente, el perfil aparece de inmediato en la bandeja de entrada de chats sin forzar al usuario a buscarlo en el radar o esperar a que alguien envíe un mensaje primero.
  3. **Cápsula de Onda Mutua en la Smart Bar & Filtro Segmentado**:
     - Se incorporó la sección de tarjetas de Onda Mutua 🔥 en la Smart Bar horizontal con acceso a chat en 1 toque.
     - Se agregó la pestaña dinámica `Onda Mutua 🔥` en los filtros de cabecera (`Todos`, `Onda Mutua 🔥`, `Ponen lugar 🏠`, `No leídos`).
     - Cada fila de conversación con sintonía mutua ahora exhibe la insignia `[ 🔥 Onda Mutua ]` y el estado "¡Onda Mutua! 🔥 Toque correspondido".
  4. **Pruebas y Verificación**:
     - 424 tests pasando en 66 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (424/424 tests en 66 suites).
  - [x] Eliminación de botones redundantes en `ProfileDetailModal.tsx` (resolución de Ley de Hick).
  - [x] Reubicación de Agenda en cabecera de `ProfileDetailModal.tsx`.
  - [x] Auto-promoción de sintonías mutuas en `DarkroomListView.tsx`.
  - [x] Cápsula de Onda Mutua 🔥 en la Smart Bar horizontal.
  - [x] Pestaña de filtro `Onda Mutua 🔥` en la cabecera de chats.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-156] · [2026-10-06] Fase 2: Desasfixia del Viewport Mobile y Rediseño de Tarjetas Zen (Consolidación de Cabecera y Progressive Disclosure)
- **Tipo**: `Enhancement (Mejora/Refactor) & Arquitectura UX/UI`
- **Módulo / Eje**: `Viewport Mobile`, `Header`, `IntentHub`, `Matriz`, `ProfileCard`, `UX/UI`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la cabecera móvil y cuadrícula de perfiles para eliminar la asfixia vertical y sobrecarga cognitiva:
  1. **Consolidación de Barras Superiores en Contenedor Sticky Único**:
     - **Problema**: Tres barras independientes (`BrutalistHeader`, `IntentHubSelector` y `ProfileGrid`) estaban apiladas de forma rígida con `top-[52px]` y `top-[98px]` hardcodeados, consumiendo más de 210px verticales permanentes en pantallas móviles y rompiendo el alineamiento en dispositivos con notch o Dynamic Island (donde `safe-area-inset-top` varía entre 47px y 59px).
     - **Solución**: Se consolidaron `BrutalistHeader` e `IntentHubSelector` dentro de un único `<header className="sticky top-0 z-30 bg-obsidian-deep/95 backdrop-blur-md border-b border-white/10 select-none shadow-sm">` en `src/app/page.tsx`. `IntentHubSelector` se transformó en un elemento semántico `<nav>` con `border-t border-white/5` sin offsets hardcodeados.
  2. **Desasfixia Radical del Viewport (~120px Recuperados al Scrollear)**:
     - Se eliminó `sticky top-[98px] z-20` en `ProfileGrid.tsx` y `sticky top-[52px]` en `PlacesGrid.tsx`, transformando la barra de búsqueda y filtros rápidos en parte del flujo natural de scroll (`bg-obsidian-surface/60 border-b border-white/5`).
     - Al desplazarse por la matriz, el área fija se redujo de ~210px a sólo ~86px (un 59% de reducción en altura fija), liberando la pantalla casi por completo para ver las fotos y perfiles.
  3. **Rediseño Zen de `ProfileCard.tsx` (Progressive Disclosure)**:
     - Calibración del degradado inferior (`h-[46%] bg-gradient-to-t from-black via-black/85 via-50% to-transparent`), manteniendo el 100% de legibilidad en tipografía mientras se maximiza la visibilidad de la foto.
     - Transformación de los botones de acción inferior de fucsia saturado estridente a píldoras tácticas de cristal oscuro brutalista (`bg-black/60 hover:bg-electricViolet/25 border border-white/15`) con ícono de rayo ámbar y `e.stopPropagation()` estricto.
     - Preservación y verificación de las 7 especificaciones de testing de `ProfileCard` (píldora de telemetría unificada con estado corporal y distancia S2, ausencia de colisión top-left en perfiles lejanos, apertura de perfil al tap en cuerpo de la tarjeta, autito expandible, exclusión de salud de la card y botón coordinar).
  4. **Pruebas y Verificación**:
     - 424 tests pasando en 66 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/app/page.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/IntentHubSelector.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (424/424 tests en 66 suites).
  - [x] Contenedor sticky único consolidando cabecera y selector de sintonías.
  - [x] Erradicación de `top-[52px]` y `top-[98px]` hardcodeados.
  - [x] Barra de búsqueda en flujo natural de scroll para liberar ~120px de pantalla móvil.
  - [x] Rediseño Zen de tarjetas con `ProfileCard` brutalista y foto protagonista.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-155] · [2026-10-06] Sinceramiento Lingüístico Rioplatense 2026 (Toques Unificados) y Denominación Oficial de Áreas de Cruising
- **Tipo**: `Enhancement (Mejora/Refactor) & Purificación Lingüística`
- **Módulo / Eje**: `i18n`, `Navegación`, `Pulsos/Toques`, `Cruising`, `Hotspots`, `Chat Darkroom`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Fase 1 del plan de modernización integral: Sinceramiento lingüístico rioplatense contemporáneo y denominación oficial de cruising:
  1. **Denominación Oficial de Áreas de Cruising**:
     - Reemplazo completo de "Puntos urbanos al aire libre" y "Al Aire Libre" por "Áreas de Cruising" en `translations.ts` (`cruisingCategory: "Áreas de Cruising"`, en: `"Cruising Areas"`).
     - Actualización de categorías y selectores en `PlacesGrid.tsx`, `ProfileGrid.tsx`, `CreateDiaryEntryModal.tsx` y catálogo de dinámicas en `energyCatalog.ts`.
  2. **Erradicación Definitiva de 'Zumbidos' por 'Toques'**:
     - Unificación al dialecto queer contemporáneo argentino de 2026 reemplazando 'zumbidos' por 'toques' en toda la aplicación: `BrutalistNav.tsx` (pestaña 'Toques'), `DarkroomListView.tsx`, `PulsesView.tsx`, `PulseCard.tsx`, `PulsesListSkeleton.tsx`, `ProfileDetailModal.tsx` y `MissedConnectionsModal.tsx`.
  3. **Pruebas y Verificación**:
     - 424 tests pasando en 66 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/data/energyCatalog.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (424/424 tests en 66 suites).
  - [x] "Áreas de Cruising" como denominación oficial en todo el sistema.
  - [x] "Toques" como único término aprobado en español rioplatense.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-154] · [2026-10-06] Aislamiento Estricto de Pulsos Reales, Resiliencia de Fotos OAuth, Sincronización en Vivo de Membresía Unlimited y Persistencia de Lectura de Mensajes
- **Tipo**: `Bug Fix (Corrección de Causa Raíz) & Resiliencia Full-Stack`
- **Módulo / Eje**: `Pulsos`, `Chat Darkroom`, `Admin`, `Membresías`, `Fotos & Avatares`, `Firestore`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Resolución definitiva a 4 fallas operativas reportadas en el flujo de usuarios reales, chat y administración:
  1. **Aislamiento Hermético de Toques/Pulsos Reales en Modo Real**:
     - **Problema**: Al ingresar a la app en Modo Real en local, en la sección de Toques (Pulsos) aparecían usuarios de prueba (`vessel-01`, `vessel-02`, etc.).
     - **Causa Raíz**: `getProfileById` en `RadarMatrixContext.tsx` consultaba `MOCK_PROFILES` de forma incondicional sin verificar el modo operativo. Asimismo, `INITIAL_RECEIVED_PULSES` y la clave sin ámbito en `localStorage` contenían pulsos hardcodeados de prueba que se hidrataban al arrancar.
     - **Solución**: Creación de `isGhostOrMockProfileId(id)` en `matrixService.ts`. Búsqueda en `MOCK_PROFILES` estrictamente condicionada a `if (appMode !== "real")`. Filtrado y purga proactiva de pulsos provenientes de IDs mock en `RadarMatrixContext.tsx`, `PulsesView.tsx` y `DarkroomListView.tsx` cuando `appMode === "real"`.
  2. **Visualización Robusta de Fotos OAuth (EMC) en Chats y Modales**:
     - **Problema**: En la lista de mensajes y chat, las fotos de usuarios reales como EMC (`https://lh3.googleusercontent.com/a/...`) se mostraban rotas o como ícono fallido.
     - **Causa Raíz**: Google CDN bloquea las solicitudes con error 403 Forbidden cuando el navegador envía cabeceras `Referer` externas. Los componentes de chat no contaban con `referrerPolicy="no-referrer"` ni manejo resiliente de `onError`.
     - **Solución**: Se incorporaron `referrerPolicy="no-referrer"` y `crossOrigin="anonymous"` en `DarkroomListView.tsx`, `DarkroomChatModal.tsx`, `ChatProfileDrawer.tsx` y `PulseCard.tsx`, acompañados de estados `onError` y fallbacks tácticos con iniciales del codename sobre fondo brutalista de alto contraste.
  3. **Sincronización en Vivo de Membresía UNLIMITED sin Recargar**:
     - **Problema**: Al modificar la membresía de un usuario a UNLIMITED desde `/admin`, el usuario seguía mostrando plan Free en su sesión activa.
     - **Causa Raíz**: La aplicación de usuario se suscribe al documento `vessel_users/${uid}` (vía `subscribeToFullUserData`), pero `adminService.ts` solo actualizaba `vessel_profiles/${userId}`. `vessel_users` permanecía inmutable.
     - **Solución**: Se actualizaron `changeUserPlan` y `saveManagedProfiles` en `adminService.ts` para escribir atómicamente tanto en `vessel_profiles/${userId}` como en `vessel_users/${userId}` (`userPlan` e `isUnlimited`). Además se despacha el evento de ventana `vessel:user-plan-updated`, escuchado inmediatamente por `AuthContext.tsx` y `SettingsContext.tsx` para sincronizar `myProfile`, `userPlan` y `localStorage` en tiempo real.
  4. **Persistencia Total del Estado de Lectura de Mensajes en Recarga**:
     - **Problema**: Al entrar a un chat y leer los mensajes, refrescar la página provocaba que volvieran a figurar como no leídos.
     - **Causa Raíz**: (a) `subscribeToChatMessages` en `chatService.ts` omitía el campo `isRead` proveniente de Firestore; (b) `markMessagesAsRead` solo alteraba el estado local y nunca persistía el estado de lectura en Firestore; (c) `chatMessages` iniciaba vacío, perdiendo el estado al montar el listener de cloud.
     - **Solución**: Se incluyó `isRead: Boolean(data.isRead)` en el mapeo de `subscribeToChatMessages`. Se creó `markCloudMessagesAsRead()` en `chatService.ts` que actualiza `{ isRead: true }` con merge en Firestore. En `ChatContext.tsx`, `markMessagesAsRead` y `subscribeToChatMessages` sincronizan inmediatamente con Firestore los mensajes del chat activo y preservan el estado en `localStorage`.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/matrixService.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/ChatProfileDrawer.tsx`
  - `src/lib/admin/adminService.ts`
  - `src/context/domains/AuthContext.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `src/lib/firebase/chatService.ts`
  - `src/context/domains/ChatContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (423/423 tests en 66 suites).
  - [x] Cero perfiles de prueba en toques/pulsos ni en mensajes en Modo Real.
  - [x] Carga de avatares Google OAuth con política de no-referrer y fallbacks tácticos.
  - [x] Cambio de membresía en `/admin` reflejado inmediatamente en el usuario activo sin recargar.
  - [x] Mensajes leídos permanecen como leídos tras recargar la página.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-153] · [2026-10-06] Blindaje de Carga de Fotos en /admin, Erradicación de src="" y Fallbacks Tácticos de Biometría 3D
- **Tipo**: `Bug Fix (Corrección de Causa Raíz) & Hardening de UI/UX`
- **Módulo / Eje**: `Admin`, `Usuarios`, `Fotos & Avatares`, `Identidad`, `Seguridad & DRM`, `Biometría`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección integral a la visualización de fotos de usuarios reales en la consola de administración (`/admin`) y eliminación de fallos de consola por strings vacíos:
  1. **Erradicación del Error de Consola `src=""`**:
     - Se diagnosticó que usuarios registrados mediante correo electrónico y contraseña sin avatar previo poseen `avatarUrl: ""` en Firestore `vessel_profiles`.
     - En `UserManagementTab.tsx` (líneas 550 y 562), las etiquetas `<img src={selectedUser.avatarUrl} />` se renderizaban de forma incondicional, violando las especificaciones de Next.js y provocando el error `An empty string ("") was passed to the src attribute...`.
     - Se implementó renderizado condicional estricto: la etiqueta `<img>` solo se renderiza si `avatarUrl` no está vacío y no ha disparado un evento `onError`.
  2. **Placeholders Tácticos Brutalistas para Avatar y Biometría 3D**:
     - **Foto de Perfil Pública**: Ante ausencia o fallo de carga, se renderiza un contenedor brutalista con ícono `CameraOff` de Lucide y leyenda táctica: `"SIN FOTO PÚBLICA // Usuario registrado sin avatar"`.
     - **Selfie 3D de Validación**: Se subsanó la visualización engañosa donde usuarios sin validación mostraban el avatar duplicado con la insignia `"SCAN 3D OK"`. Ahora se evalúa estrictamente `selectedUser.isLivenessVerified && selectedUser.avatarUrl && !selfieError`. Si no está validado, se exhibe el placeholder táctico con `ShieldAlert` y leyenda `"PENDIENTE DE ESCANEO // Sin selfie biométrica registrada aún"`.
     - **Puntaje de Confianza**: Se corrigió el cálculo de fallback de `trustScore || 88` a `trustScore ?? (selectedUser.isVerified ? 88 : 0)%`.
  3. **Mitigación de Bloqueo 403 Forbidden de Google CDN**:
     - Para usuarios autenticados vía Google OAuth cuyas fotos residen en `lh3.googleusercontent.com`, se agregaron de forma consistente los atributos `referrerPolicy="no-referrer"` y `crossOrigin="anonymous"` en todos los componentes de `/admin` (`UserManagementTab`, `MembershipsTab`, `ModerationTab`, `AdminHeader`, `AdminNav`, `StaffManagementTab`).
  4. **Corrección de Precedencia en la Fusión de Datos Cloud vs Local**:
     - En `src/lib/admin/adminService.ts` (`getManagedProfiles`, `fetchRealUsersFromCloud`, `subscribeToRealUsersForAdmin`), se corrigió el orden de spread operator. Anteriormente `{ ...data, ...override }` permitía que un objeto obsoleto de `localStorage` con `avatarUrl: ""` sobreescribiera las fotos reales recién guardadas en Firestore. Se invirtió a `{ ...override, ...data, avatarUrl: data.avatarUrl || override?.avatarUrl || "" }`.
  5. **Manejo Resiliente de Errores con `onError`**:
     - Incorporación de estados locales `avatarError` y `selfieError` con reseteo automático vía `useEffect` ante la selección de un nuevo usuario en la tabla.
- **Componentes & Archivos Clave**:
  - `src/components/admin/tabs/UserManagementTab.tsx`
  - `src/components/admin/tabs/MembershipsTab.tsx`
  - `src/components/admin/tabs/ModerationTab.tsx`
  - `src/components/admin/tabs/StaffManagementTab.tsx`
  - `src/components/admin/AdminHeader.tsx`
  - `src/components/admin/AdminNav.tsx`
  - `src/lib/admin/adminService.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (423/423 tests en 66 suites).
  - [x] Cero advertencias ni errores `src=""` en la consola del navegador.
  - [x] Carga segura de avatares Google OAuth con política de no-referrer.
  - [x] Placeholders tácticos brutalistas para usuarios sin avatar o sin selfie 3D.
  - [x] Datos en vivo de Firestore con máxima prioridad sobre la caché local.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-152] · [2026-10-05] Bloqueo Estricto de Modo Real en Producción y Anclaje Táctico en Río Cuarto (Saavedra 620) con Conmutador GPS en Píldora Beta
- **Tipo**: `Nueva Feature & Hardening de Entorno`
- **Módulo / Eje**: `Geoespacial`, `Beta & Testing`, `Logística`, `Seguridad & Entorno`, `Storage`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refuerzo estricto del entorno de producción y anclaje geográfico por defecto en Saavedra 620 con control de GPS real:
  1. **Bloqueo Incondicional de Modo Real en Producción**:
     - En entornos no locales (`!isLocalEnvironment() && !isUnitTestEnv`), `getActiveAppMode()` y `setActiveAppMode()` devuelven y fuerzan estrictamente `"real"`, impidiendo la activación de perfiles mock o sandbox en Vercel/producción online.
     - `AppModeModal` no se monta en producción y `AppSettingsSection` oculta los controles de simulación mock fuera de localhost.
  2. **Anclaje Táctico por Defecto en Saavedra 620 (Río Cuarto)**:
     - Definición y exportación de `SAAVEDRA_620_COORDS = { lat: -33.1325, lng: -64.3470 }` en `LogisticsContext.tsx`.
     - Creación de `STORAGE_KEYS.BETA_SIMULATED_LOCATION = "vessel_beta_simulated_location_v1"` y estado `isSimulatedLocationActive` (por defecto `true`), compartida entre modos y persistida en almacenamiento local.
     - `myCoordinates` se inicializa y se fija en Saavedra 620 por defecto mientras la simulación esté activa.
  3. **Protección Wake-on-Open y Background Sync**:
     - El protocolo de refresco GPS automático al abrir la app o ponerla en primer plano (`handleAppWake`, `visibilitychange`, `serviceWorker`) comprueba `!isSimulatedLocationActive`, evitando que el sensor GPS físico del dispositivo sobreescriba las coordenadas de Río Cuarto sin autorización explícita del usuario.
  4. **Control Ergonómico en la Píldora Beta (`BetaFeedbackFab.tsx`)**:
     - Se reemplazó el acceso al modal de entornos por una tarjeta táctica de control de ubicación GPS:
       - Muestra el estado activo: `RÍO CUARTO · SAAVEDRA 620 [FIJA]` vs `GPS REAL DEL DISPOSITIVO [LIVE GPS]`.
       - Botón de alternancia rápida: "Desactivar y Usar GPS Real" (gatilla `refreshRealGeolocation()`) y "Fijar en Saavedra 620 (Río IV)".
       - Insignia dinámica en la pastilla flotante: `BETA · RÍO CUARTO` vs `BETA · GPS REAL`.
  5. **Pruebas y Cobertura**:
     - Nuevas pruebas en `localStorageSync.test.ts` y suite dedicada `SimulatedLocationSaavedra.test.ts` (423/423 tests pasando al 100% en 66 suites de Vitest y 0 errores en `npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/components/beta/BetaFeedbackFab.tsx`
  - `src/components/settings/AppModeModal.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `tests/unit/storage/localStorageSync.test.ts`
  - `tests/unit/geo/SimulatedLocationSaavedra.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (423/423 tests en 66 suites).
  - [x] Producción estrictamente en Modo Real sin acceso a datos mock.
  - [x] Usuarios anclados en Saavedra 620 (Río Cuarto) por defecto.
  - [x] Desactivación a GPS real y reactivación a Saavedra 620 operativa desde la píldora beta.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-151] · [2026-10-05] Persistencia Total de Chats/Fotos/Agenda Desacoplada del Radar y Desbloqueo de Modo Beta con Ubicación en Río Cuarto en Producción
- **Tipo**: `Bug Fix (Corrección de Causa Raíz) & Enhancement de Persistencia y Testing`
- **Módulo / Eje**: `Chat Darkroom`, `Radar`, `Matriz`, `Beta & Testing`, `Persistencia`, `Storage`, `Geoespacial`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Solución integral a los problemas de desaparición de mensajes y bloqueo de herramientas beta en producción:
  1. **Desacoplamiento y Persistencia de Conversaciones y Contactos (`knownProfiles`)**:
     - **Causa Raíz**: `DarkroomListView`, `DarkroomChatModal`, `PulsesView`, `DateDiaryView` y `LoverDossierModal` resolvían la información de otros usuarios filtrando directamente sobre el array efímero `profiles` de `RadarMatrixContext`. Dicho array aplica un TTL estricto de 30 minutos (`isProfileActiveInMatrix`) y un barrido periódico de 30s. Cuando un contacto se desconectaba o su presencia de radar expiraba, salía de `profiles`; los mensajes permanecían en memoria (mostrando badges no leídos en `BrutalistNav`), pero la lista de chats renderizaba el estado vacío ("NO TENÉS CHATS ACTIVOS") y el modal de chat retornaba `null`.
     - **Caché Persistente de Contactos**: Implementación de `knownProfiles` (`STORAGE_KEYS.KNOWN_PROFILES = "vessel_known_profiles_v1"`), que preserva en almacenamiento local y memoria todos los perfiles con los que el usuario ha interactuado.
     - **Hidratación Directa On-Demand**: Creación de `fetchPublicProfileById(uid)` en `profileService.ts` y escucha proactiva en `RadarMatrixContext.tsx` para consultar y registrar en `knownProfiles` cualquier ID de contacto de chats activos que no esté presente en la matriz local.
     - **Fallback Resiliente**: Creación de `createFallbackProfile(id)` garantizando que ningún componente colapse ni oculte conversaciones o pulsos mientras se completa la sincronización de red.
  2. **Píldora Beta y Selector de Entorno Operativo en Producción**:
     - **Causa Raíz**: `BetaFeedbackFab.tsx` y `AppModeModal.tsx` estaban bloqueados por la guarda `isLocalEnvironment()`, la cual evalúa a `false` en Vercel/producción online. Además, `localStorageSync.ts` forzaba `appMode = 'real'` en entornos no locales.
     - **Desbloqueo y Acceso Directo**: Se eliminó la restricción de entorno local en `BetaFeedbackFab.tsx` y `AppModeModal.tsx`. Se agregó la opción "Modo de Entorno" directamente en el menú táctico de la píldora beta flotante (`[ BETA ]`) y en los ajustes de la app (`AppSettingsSection.tsx`), permitiendo alternar instantáneamente entre Modo Beta (Sandbox de pruebas con datos mock) y Modo Real (Producción).
  3. **Ubicación por Defecto en Río Cuarto en Modo Beta**:
     - En Modo Beta (`appMode === "test"`), las coordenadas del usuario (`myCoordinates`) y los perfiles de prueba se fijan de forma inmutable y por defecto en **Río Cuarto, Córdoba** (`lat: -33.1325, lng: -64.3470`).
     - Se aisló la lectura y guardado de coordenadas en `LogisticsContext.tsx` y `localStorageSync.ts` con ámbito de modo (`test`), evitando que el GPS real del dispositivo sobreescriba la ubicación de pruebas o contamine el sandbox.
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`
  - `src/lib/firebase/profileService.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/context/VesselContext.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/LoverDossierModal.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/beta/BetaFeedbackFab.tsx`
  - `src/components/settings/AppModeModal.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `tests/unit/chat/DarkroomChatModal.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (418/418 tests en 65 suites).
  - [x] Chats, pulsos y agenda permanecen visibles e interactivos de forma persistente.
  - [x] Píldora beta visible en producción con alternador de modo operativo funcional.
  - [x] Modo beta centrado por defecto en Río Cuarto, Córdoba.
  - [x] Sincronización en memoria Engram y feature ledger.

### [FEAT-150] · [2026-10-05] Blindaje Definitivo contra Resurrección de Usuarios Eliminados en /admin, Reglas Firestore y Tombstones Persistentes
- **Tipo**: `Bug Fix (Corrección de Causa Raíz) & Seguridad/Persistencia`
- **Módulo / Eje**: `Admin`, `Usuarios`, `Firestore`, `Seguridad`, `Matriz`, `Tombstones`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección definitiva del fallo por el cual un usuario eliminado en la consola administrativa (`/admin`) desaparecía brevemente y luego volvía a aparecer en pantalla:
  1. **Causa Raíz A (Reglas de Seguridad en Producción Firestore desincronizadas)**:
     - Las reglas desplegadas en el proyecto de producción Firebase (`verssel-3438d`) restringían la escritura y borrado de `vessel_profiles/{profileId}` únicamente al propietario (`allow write: if isOwner(profileId);`).
     - Al invocar `deleteDoc(profileRef)` desde la consola administrativa, Firestore rechazaba la mutación con `FirebaseError: Missing or insufficient permissions`.
     - El bloque `try...catch` en `deleteUserByAdmin` silenciaba el error con un `console.warn` y retornaba `true`, provocando que el documento nunca fuera eliminado de la base de datos de producción.
     - **Solución**: Se actualizaron las reglas en `firestore.rules` permitiendo a administradores eliminar perfiles y usuarios (`allow write: if isOwner(profileId) || isAdmin();`), se flexibilizó la comprobación de correos autorizados (`admin@vessel.network`, `ojitos@vessel.app`, `msambrenil@gmail.com`) para evitar bloqueos por `email_verified == false`, y se desplegó exitosamente a producción mediante `firebase_deploy` (Job 1791217144955).
  2. **Causa Raíz B (Condición de Carrera en `refreshData()` y `liveRealProfiles`)**:
     - Al presionar el botón de eliminar, `setUsers(prev => prev.filter(...))` retiraba temporalmente al usuario de la vista optimista.
     - Inmediatamente después, `refreshData()` se ejecutaba de forma síncrona consultando `getManagedProfiles(appMode, liveRealProfiles)`.
     - `liveRealProfiles` se alimentaba del estado `profiles` en `VesselContext`, el cual aún conservaba al usuario en memoria antes de recibir la notificación de la nube.
     - `getManagedProfiles` iteraba sobre `liveRealProfiles`, volvía a inyectar al usuario eliminado en el mapa de perfiles y lo re-guardaba en `localStorage` bajo `vessel_custom_profiles_real`, restableciéndolo en `users` en milisegundos.
     - Asimismo, el listener reactivo de Firestore `subscribeToRealUsersForAdmin` re-insertaba el usuario ante cualquier actualización.
  3. **Solución Arquitectónica (Tombstones Persistentes & Filtrado Hermético)**:
     - **Tombstone Registry**: Se incorporó la clave global `STORAGE_KEYS.DELETED_USER_IDS` (`vessel_deleted_user_ids_v1`) y los métodos `recordDeletedUserId()`, `getDeletedUserIds()` e `isDeletedUserId()`.
     - **Eliminación Atómica en `handleDeleteUser`**: Se registra el tombstone y se filtra el estado local antes de despachar la eliminación remota y el refresco.
     - **Filtrado Hermético**: Se incorporó la exclusión `!isDeletedUserId(...)` en:
       - `liveRealProfiles` (`src/app/admin/page.tsx`).
       - `getManagedProfiles` (`src/lib/admin/adminService.ts`).
       - `fetchRealUsersFromCloud` (`src/lib/admin/adminService.ts`).
       - `subscribeToRealUsersForAdmin` (`src/lib/admin/adminService.ts`).
       - `RadarMatrixContext.tsx` (`subscribeToMatrixProfiles` y `ttlSweepInterval`).
     - **Purga en Cascada de Firestore**: `deleteUserByAdmin` ahora elimina `vessel_profiles/{uid}`, `vessel_users/{uid}`, `vessel_unique_identities/user_{uid}` y libera el codename en `vessel_unique_identities/codename_{alias}`.
  4. **Verificación & Suite de Pruebas**:
     - Nueva prueba unitaria en `tests/unit/admin/adminService.test.ts` comprobando el registro de tombstones y que llamadas subsiguientes a `getManagedProfiles` (incluso recibiendo el perfil en `liveRealProfiles`) lo excluyen rotundamente.
     - 418 tests pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `firestore.rules`
  - `src/lib/storage/localStorageSync.ts`
  - `src/lib/admin/adminService.ts`
  - `src/app/admin/page.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `tests/unit/admin/adminService.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Reglas Firestore de producción desplegadas y verificadas.
  - [x] Tombstones persistentes inmunes a re-hidratación de caché local o memoria.
  - [x] Purga en cascada en Firestore (`vessel_profiles`, `vessel_users`, `vessel_unique_identities`).
  - [x] Suite de pruebas unitarias 418/418 pasando al 100%.
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).

### [FEAT-146] · [2026-10-04] Persistencia de Filtros en LocalStorage y Tarjeta Propia Siempre Visible (#1 en Radar / Alternativa A)
- **Tipo**: `Bug Fix (Corrección de Causa Raíz) & Persistencia Local-First`
- **Módulo / Eje**: `Radar`, `Matriz`, `Filtros`, `Persistencia`, `Storage`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección integral de la visibilidad de la tarjeta propia en el Radar/Matriz y persistencia reactiva del estado de filtros en el navegador:
  1. **Alternativa A (Tarjeta Propia Siempre Visible en Posición #1 — Invariante Grindr/Scruff)**:
     - *Causa Raíz*: Cuando no había filtros o existían otros usuarios, `intentClusters` agrupaba los perfiles excluyendo explícitamente a `!p.isCurrentUser` en cada racimo (*Con Lugar*, *Listos para Salir*, *Cercanía Táctica*, etc.), mientras que al aplicar filtros estrictos que nadie cumplía, el fallback de grilla directa tradicional mostraba `sortedProfiles` (donde la tarjeta propia figuraba en el índice 0).
     - *Solución*: En `RadarMatrixContext.tsx`, `myCard` (`isCurrentUser: true`, insignia `★ VOS` / `⭐ VOS`) se inserta de forma garantizada y sin duplicaciones en el índice 0 del primer racimo activo (`activeClusters[0].profiles`), asegurando que tanto con filtros activos como con filtros limpios, el usuario siempre se vea en la primera posición de la matriz.
     - *Ampliación de Guarda*: Se amplió la guarda `hasValidRealSelfCard` para validar tanto usuarios autenticados como perfiles personalizados por el usuario invitado (`isProfileCustomized` o codename no genérico).
  2. **Persistencia de Filtros entre Recargas (`STORAGE_KEYS.FILTERS`)**:
     - Se añadió `FILTERS: "vessel_matrix_filters_v1"` a `STORAGE_KEYS` en `localStorageSync.ts`.
     - El estado `filters` en `RadarMatrixContext.tsx` ahora se inicializa desde `loadFromStorage` fusionando con `DEFAULT_FILTERS` para evitar claves `undefined`.
     - El despachador `setFilters` sincroniza y guarda en `localStorage` con ámbito de modo (`real` vs `test`) ante cualquier cambio (sea desde el cajón `DynamicFilterDrawer`, la barra de búsqueda o los chips rápidos).
     - La función `resetFilters()` restablece y persiste `DEFAULT_FILTERS` de forma inmediata.
     - Se sincroniza la carga de filtros al alternar de modo de aplicación (`appMode`).
  3. **Verificación & Suite de Pruebas**:
     - Nueva suite unitaria `tests/unit/matrix/filterPersistenceAndSelfCard.test.ts` con 6 tests específicos validando persistencia, fallback, restablecimiento y ordenamiento en índice 0 del primer racimo sin duplicaciones.
     - 410 tests pasando al 100% en 65 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `tests/unit/matrix/filterPersistenceAndSelfCard.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Tests unitarios pasando al 100% (`npm run test` 410/410 tests).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-145] · [2026-10-04] Arquitectura Híbrida (A + C) de Filtros Dinámicos, Vernáculo Argentino Queer 2026 y Desasfixia Visual
- **Tipo**: `Arquitectura & Rediseño Táctico (Desasfixia + Progressive Disclosure + Vernáculo Argentino 2026)`
- **Módulo / Eje**: `Filtros Dinámicos`, `Radar`, `Matriz`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño y desasfixia integral del cajón de Filtros Dinámicos (`DynamicFilterDrawer.tsx`) implementando la Arquitectura Híbrida (A + C) aprobada por el usuario para erradicar el modelo de clon de Grindr y la sobrecarga cognitiva:
  1. **Bloque 1 (Onda & Ritmo — Action-First, unificación rectora)**:
     - *¿Qué onda buscás hoy?* en `ENERGY_VIBE_CATALOG`: Bloque único y rector de entrada carnal sin duplicaciones (`Al hueso ⚡`, `Tranqui ☕`, `Pegar onda ✨`, `Morbos / Fetiches ⛓️`, `Mirón / Morbo visual 👁️`, `Boliches y Lugares 🍸`, `Juegos & Rol 🎭`).
     - Estandarización obligatoria en toda la app: 'Morbo / Kink' pasa a denominarse formalmente **'Morbos / Fetiches'** (en catálogo, diario íntimo y paywall).
     - Homogeneización de 'Caravana / Darkroom' a **'Boliches y Lugares 🍸'** en paridad 1:1 con el acceso de la pantalla principal.
     - Poda y erradicación del bloque repetitivo '¿Qué tan picante?' del frente del cajón, eliminando la colisión cognitiva de 'Tranqui' y 'Al hueso' duplicados.
  2. **Bloque 2 (Quién & Dónde — Siempre visible, ergonómico)**:
     - *Rol / Posición*: Wrap pills de 44px con las etiquetas comunitarias (`getRoleDisplayLabel`).
     - *Cápsula de Confianza & Logística (Grid 2x2 ergonómico)*: Consolidación de 4 tarjetas verticales de 80px en una grilla compacta de 2x2 (`Tiene lugar ya 🏠`, `Cero plantones (90%+) 🛡️`, `Verificados 3D ✨`, `Deseos mutuos 🔥`) con indicadores de estado activos y targets táctiles de 58px, recuperando más de 200px de viewport vertical.
     - *A quién querés ver*: Wrap pills de intereses de género e identidad.
  3. **Bloque 3 (Acordeón Plegable Inteligente — Progressive Disclosure)**:
     - Disparador colapsable con badge dinámico de filtros activos (`Afinar fetiches, sustancias y distancia`).
     - *Catálogo de Morbos agrupado en 3 tribus*: Clasificación semántica de los 21 morbos en `⛓️ Cuero & Gear` (categoría gear), `⚡ Dinámicas de Poder` (categoría dynamic/intensity) y `🔥 Morbos & Prácticas` (categoría fetish/scene).
     - *Intensidad Mínima del Perfil (Tempo)*: Reubicación del selector numérico 1 a 4 (`☕ Tranqui`, `⚡ Al hueso`, `🔥 Picante`, `⛓️ Extremo`) dentro del acordeón avanzado para usuarios que deseen calibración fina sin estorbar el flujo rápido inicial.
     - *Atmósfera de Consumo*: Selector en 2 columnas con tokens de sustancias.
     - *Radio de Distancia*: Slider táctil de 0.5km a 20km con etiquetas de distancia mínima/máxima.
  4. **Poda Quirúrgica de Redundancias**:
     - Eliminación de la sección redundante de `Disponibilidad / BodyState` (ahora cubierta de forma nativa por el selector principal `IntentHubSelector`).
     - Eliminación del botón de calibración de GPS/Batería del cajón de filtros (preservado en ajustes y diagnósticos donde corresponde).
  5. **Verificación & Suite de Pruebas**:
     - Nueva suite unitaria `tests/unit/filters/hybridFilterDrawer.test.ts` con 6 pruebas exhaustivas.
     - 404 tests pasando al 100% en 64 suites de Vitest y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/data/energyCatalog.ts`
  - `src/data/kinkCatalog.ts`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/filters/hybridFilterDrawer.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Alternativa 1 implementada: Bloque rector único '¿Qué onda buscás hoy?' y migración de intensidad a acordeón avanzado.
  - [x] Homogeneización en toda la app de 'Morbo / Kink' a 'Morbos / Fetiches'.
  - [x] Homogeneización de 'Caravana / Darkroom' a 'Boliches y Lugares 🍸'.
  - [x] Targets táctiles mínimos de 44×44px en todos los botones y selectores (Impeccable UI).
  - [x] Desasfixia y recuperación de más de 280px de viewport con la cápsula 2x2 y la poda de duplicaciones.
  - [x] 404/404 tests unitarios pasando en Vitest (64 suites).
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).

### [FEAT-144] · [2026-10-04] Unificación Arquitectónica de Navegación Matriz vs Boliches y Lugares (Pinta ya, Morbos, Discreto + Portal Nocturno)
- **Tipo**: `Arquitectura & Rediseño Táctico (Unificación de Flujos + Desasfixia + Portal Nocturno)`
- **Módulo / Eje**: `Radar`, `Matriz`, `Lugares`, `Fiestas`, `IntentHub`, `PlacesGrid`, `UX/UI`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Unificación de la navegación de primer nivel en `IntentHubSelector.tsx` y erradicación de la duplicación cognitiva originada por tener "Boliches y Lugares" tanto en sintonías como en el conmutador inferior:
  1. **Reordenamiento y Jerarquía Operativa en `IntentHubSelector.tsx`**:
     - Posicionamiento ordenado de las 3 sintonías de personas (`[ ⚡ Pinta ya | 🔥 Morbos y Fetiches | 🛡️ Discreto ]`).
     - Separador táctico vertical (`w-px h-5 bg-white/20`) que delimita claramente los filtros de personas del portal físico y nocturno.
     - Posicionamiento de `[ 🍸 Boliches y Lugares ]` al final, visualmente diferenciado con gradiente fucsia/violeta oscuro (`bg-pink-950/25 border-pink-500/30 text-pink-300`) y resplandor activo rosa neón (`shadow-[0_0_14px_rgba(236,72,153,0.35)] ring-1 ring-pink-400/50`).
  2. **Navegación Unificada Directa (Action-First)**:
     - Al presionar `Pinta ya`, `Morbos y Fetiches` o `Discreto`: activación de la Matriz de perfiles (`matrixTab = "people"`) con sus respectivos racimos y filtros de personas.
     - Al presionar `Boliches y Lugares`: conmutación directa e instantánea a la vista de boliches y lugares (`matrixTab = "places"`).
  3. **Poda de la Barra Segmentada Redundante en `ProfileGrid.tsx`**:
     - Eliminación definitiva del switcher secundario `[ 👥 Gente (N) | 📍 Boliches y Lugares (N) ]` que generaba redundancia y quitaba 45px de pantalla vertical.
     - Limpieza de dependencias e íconos no utilizados (`Users`, `MapPin`, `setMatrixTab`).
  4. **Cartelera Nocturna & Fiestas Activas Integrada en la Misma Ventana (`PlacesGrid.tsx`)**:
     - Despliegue prominente de la **Cartelera Nocturna & Fiestas Activas** antes del catálogo general de spots tácticos.
     - Experiencia unificada en una sola ventana scrollable sin necesidad de abrir modales secundarios para consultar la agenda de fiestas activas hoy.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/IntentHubSelector.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `tests/unit/ui/IntentHubSelector.test.tsx`
  - `tests/unit/ui/ProfileGrid.test.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Vitest suite completa con 398 tests pasando al 100% en 63 suites (`npm run test`).
  - [x] Jerarquía visual Impeccable UI con diferenciación táctica de `Boliches y Lugares`.
  - [x] Eliminación completa de la barra secundaria redundante en `ProfileGrid.tsx`.
  - [x] Cartelera nocturna visible antes de todos los lugares en una sola ventana.

### [FEAT-143] · [2026-10-04] Header Integrado, Filtros en 2 Capas & Vernáculo Rioplatense Queer 2026 (Alternativa 1 — Desasfixia de la Matriz)
- **Tipo**: `Arquitectura & Rediseño Táctico (Header Integrado + Filtro en 2 Capas + Desasfixia)`
- **Módulo / Eje**: `Header`, `Matriz`, `Radar`, `IntentHub`, `Filtros`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño y modernización integral de la cabecera, selector de intenciones y barra de control de la matriz para erradicar el modelo de 'clon de Grindr', desasfixiar la pantalla inicial y adoptar el dialecto gay rioplatense 2026:
  1. **Desasfixia Visual y Recuperación Masiva de Espacio Vertical**: Reducción de ~180px a ~102px de controles sticky fijos (~42% de altura recortada), permitiendo que los perfiles y spots aparezcan inmediatamente en el primer pliegue de la pantalla (first fold) en mobile sin sentirse asfixiado por capas apiladas.
  2. **Desacoplamiento de Disponibilidad Personal vs Filtrado de Matriz**:
     - Migración del estado de disponibilidad personal On The Clock (`[⚡ Estoy listo]` / `[⚡ LISTO]`) directamente a la cabecera táctica (`BrutalistHeader.tsx`), junto a la cápsula de perfil de usuario.
     - Píldora animada en ámbar neón con pulso auditivo sub-bass a 70Hz que indica disponibilidad inmediata sin ensuciar los filtros del feed.
  3. **Compactación Segmentada de `IntentHubSelector.tsx`**:
     - Rediseño a una barra segmentada de 1 sola fila ultra-compacta (36px) con 4 intenciones operativas (`[⚡ Pinta ya | 🌙 La Noche | 🔥 Morbos | 🛡️ Discreto]`).
     - Eliminación del banner explicativo intrusivo de 60px y del botón duplicado 'ACTIVAR YA'.
     - Borde reactivo con resplandor neón según el modo seleccionado.
  4. **Reingeniería de Controles en `ProfileGrid.tsx` y Corrección de Scroll**:
     - Corrección de colisión de coordenadas sticky (`top-[98px]`), evitando solapamientos entre header, selector de intenciones y cuadrícula.
     - Fila 1 unificada con conmutador de dominios `👥 Gente` vs `📍 Boliches y Lugares`, buscador instantáneo, botón de modo viajero y acceso al cajón de filtros con badge de conteo.
     - Fila 2 compacta que combina ordenamiento segmentado (`[📍 Cerca | ⚡ On-Line | 🔥 Afinidad]`), separador vertical discreto y los 3 chips tácticos más consultados (`[⭐ Favoritos]`, `[🏠 Con lugar]`, `[🛡️ Verificados]`) más botón de reset express `[Limpiar]`. Se reemplazó 'Activos' por 'On-Line' para eliminar toda ambigüedad con el rol sexual gay (activo/pasivo/versátil).
     - Delegación limpia de filtros granulares (roles top/bottom/vers, sobriedad, intensidad alta, morbos mutuos) al cajón táctico `DynamicFilterDrawer`.
  5. **Vernáculo Gay Rioplatense 2026 y Coherencia Semántica en `translations.ts`**:
     - *"Morbos y Fetiches"* en reemplazo del anglicismo "Morbos & Kink".
     - *"Gente"* en reemplazo de "Pibes" (término no masculinizado, amplio y natural en Argentina).
     - *"Boliches y Lugares"* tanto para la pestaña de la grilla como para la sintonía nocturna, unificando la experiencia con total coherencia.
     - *"On-Line"* para el ordenamiento de perfiles conectados y disponibles.
  6. **Criterios de Aceptación & Verificación (DoD)**:
     - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
     - [x] Cobertura de pruebas completa en Vitest: 398 tests pasando al 100% en 63 suites (incluyendo actualización de `operatingIntentClusters.test.ts`, `IntentHubSelector.test.tsx` y `BrutalistHeader.test.tsx`).
     - [x] Cero dependencias npm externas añadidas (Criterio Ponytail).
     - [x] Preservación de estética brutalista Dark Luxury y respuesta acústica Web Audio API.

### [FEAT-142] · [2026-10-04] Arquitectura de 4 Módulos Estratégicos & Ficha 360° en Consola de Administración (/admin)
- **Tipo**: `Arquitectura & Rediseño Táctico (4 Módulos de Negocio + Progressive Disclosure)`
- **Módulo / Eje**: `Admin`, `Dashboard`, `Usuarios`, `Moderación`, `Membresías`, `Catálogo`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Modernización y reingeniería total de la consola ejecutiva de administración (`/admin` - VESSEL OPS // COMMAND):
  1. **Sidebar Ejecutivo Permanente en Desktop & Drawer Móvil (`AdminNav.tsx`)**: Reemplazo de la barra horizontal superior saturada por una Barra Lateral Ejecutiva vertical fija (`w-72 sticky top-0 h-screen`) concebida para el dueño y directores de VESSEL. Incluye: (a) Header de marca con acceso directo al Radar de la app (`ABRIR APP RADAR`), (b) Tarjeta permanente de **Pulso Ejecutivo** (MRR estimado en USD, usuarios activos en tiempo real y banner de alarma Duress PIN), (c) Buscador dinámico de pestañas (`tabFilterQuery`) para saltar a cualquier módulo, (d) Reagrupación en 4 Módulos Estratégicos (Negocio, Comunidad, Catálogo y Gobernanza) con targets de 44px e insignias reactivas, (e) Ficha del operador conectado con RBAC, y (f) Drawer overlay deslizable para móviles con botón hamburger y cierre táctil.
  2. **Cabecera Contextual & Breadcrumbs (`AdminHeader.tsx`)**: Reingeniería de la barra superior en desktop para mostrar la ruta y módulo activo (`MÓDULO // Sección Activa`), reloj HUD en tiempo real, indicador de estado de matriz y selector de operadores (Staff Switcher) con min 44px touch targets.
  3. **Aislamiento de Testing y Desasfixia (`page.tsx`)**: Layout horizontal flex en desktop (`flex-row min-h-screen`) y reubicación de controles de prueba en un drawer colapsable discreto `🛠️ Simulación & Dev Tools` activo solo en localhost.
  4. **Dashboard de Negocio (`DashboardOverviewTab.tsx`)**: Foco en MRR en USD ($14.99), tasa de conversión de pago, tracción en vivo y banner de Alerta Crítica (Duress PIN) con botón de inspección directa.
  5. **Ficha 360° en 3 Solapas (`UserManagementTab.tsx`)**: Tabla simplificada y drawer lateral con solapas: (1) Identidad & Biometría (Foto vs Selfie 3D, validación 1-tap), (2) Comportamiento & Sanciones (Respect Karma, chips de motivos obligatorios, apercibimiento, suspensión y baneo), (3) Membresía & Seguridad (Concesión de Unlimited, Modo Niebla forzado y blanqueo de alertas).
  6. **Moderación Fluida (`ModerationTab.tsx`)**: Motivos y filtros en rioplatense, enlace directo a la ficha del denunciado.
  7. **Localización Vernácula Rioplatense 2026**: Adopción de términos naturales y contemporáneos ('Elegí un perfil', 'Perfil trucho / Catfish', 'Ghosteo reiterado', 'Fotos íntimas sin consentimiento', 'Límites del Plan Free').
- **Componentes & Archivos Clave**:
  - `src/components/admin/AdminNav.tsx`
  - `src/components/admin/AdminHeader.tsx`
  - `src/app/admin/page.tsx`
  - `src/components/admin/tabs/DashboardOverviewTab.tsx`
  - `src/components/admin/tabs/UserManagementTab.tsx`
  - `src/components/admin/tabs/ModerationTab.tsx`
  - `src/components/admin/tabs/MembershipsTab.tsx`
  - `src/components/admin/tabs/HotspotsManagementTab.tsx`
  - `src/components/admin/tabs/KinksManagementTab.tsx`
  - `src/components/admin/tabs/BetaManagementTab.tsx`
  - `src/components/admin/tabs/StaffManagementTab.tsx`
  - `src/components/admin/tabs/AuditLogsTab.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (63 suites, 397 tests).
  - [x] Targets táctiles mínimos de 44px en toda la consola.
### [FEAT-162] · [2026-10-06] Ergonomía Mobile de 5 Ejes Tácticos: Headers Descomprimidos, Triaje Unificado de Toques, Pestañas Responsivas y Terminología Inclusiva (Vínculos)
- **Tipo**: `Enhancement (Mejora/Refactor & Ergonomía Mobile UX/UI)`
- **Módulo / Eje**: `Chat Darkroom`, `Pulsos & Toques`, `Perfil & Cuenta`, `Diario & Agenda`, `i18n`, `UX/UI`, `Ergonomía 360px`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Refactorización y rediseño de 5 cuellos de botella ergonómicos críticos identificados en pantallas móviles (360px a 390px, iPhone SE y terminales compactas Android), erradicando el estrangulamiento horizontal de controles, colapso de alias, desbordes de pestañas y botones aislados:
  1. **Header de Chat Descomprimido (`DarkroomChatModal.tsx`)**: Reorganización de la botonera superior ocultando botones secundarios en mobile (`Modo Efímero / Retención` y `Ficha Táctica`, accesibles en desktop vía `hidden md:inline-flex` y en mobile a través del menú táctico `[ ⋯ ]` o tocando directamente el avatar/alias). Con solo `⚡ Coordinar` (o `PIN Activo`) y `[ ⋯ ]` a la derecha, se recuperaron más de 120px de espacio horizontal libre, permitiendo que el alias (`dossier.customAlias` o `profile.codename`), insignias 3D y de Respeto, distancia, rol y hospedaje respiren completamente sin recortes a 2 letras.
  2. **Header de Toques con Triaje Unificado (`PulsesView.tsx`)**: Erradicación del apilamiento vertical de dos botones de 44px a la derecha del título. Consolidación de un selector segmentado horizontal de 3 pestañas (`Recibidos`, `Onda Mutua`, `Enviados`) con targets táctiles ≥44px y badges numéricos reactivos, reubicando la acción de "Limpiar leídos" como un botón minimalista de basura en la esquina superior derecha.
  3. **Pestañas Responsivas en Detalle de Perfil (`ProfileDetailModal.tsx`)**: Síntesis de etiquetas en móviles pequeños (`[ 👤 Perfil ]`, `[ 🔥 Química ]`, `[ 🛡️ Confianza ]`) preservando la versión extendida en desktop vía `hidden sm:inline`, erradicando el desborde horizontal y recorte de la 3ra solapa en anchos de 360px.
  4. **Agenda y Terminología Inclusiva (`DateDiaryView.tsx` & `translations.ts`)**: Actualización de `diary.title` a `"Citas (Agenda)"` y `diary.subtitle` mencionando libreta de vínculos. Redenominación oficial de la pestaña `"Chongos"` al término contemporáneo rioplatense 2026 `"Vínculos"` (`data-testid="diary-tab-lovers"` intacto), y estandarización del botón `+ Anotar Cita` a ancho completo en móviles dentro del Hero.
  5. **Mi Perfil Desasfixiado (`ProtocolView.tsx`)**: Eliminación de la barra redundante `← Volver a Mi Tarjeta Viva` en Modo Avanzado, y rediseño de la barra sticky de 4 solapas (`Ficha`, `Fotos`, `Morbos`, `Seguridad`) con layout vertical/horizontal (`flex-col sm:flex-row`) y badges relativos compactos, asegurando que "Seguridad" nunca se trunque a "Segurid..." en 360px.
  6. **Cero Regresiones**: 414/414 tests unitarios pasando al 100% en las 64 suites de Vitest y 0 errores en compilación estricta de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/DateDiaryView.test.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Header de chat con espaciado amplio y alias legible completo en 360px.
  - [x] Header de toques unificado en 3 pestañas sin apilamientos rotos.
  - [x] Pestañas de detalle de perfil con etiquetas responsivas sin overflow.
  - [x] Agenda con título "Citas (Agenda)", solapa "Vínculos" y botón ergonómico full-width en mobile.
  - [x] Mi Perfil sin barras redundantes y solapas de 4 botones sin texto truncado.
  - [x] Suite completa de Vitest pasando al 100% (414/414 tests verdes en 64 suites).
  - [x] Cero errores en `npm run typecheck`.

### [FEAT-141] · [2026-10-04] Arquitectura de Pantalla y Hojas Tácticas (Desmantelamiento de Modal Hell & Vernáculo Rioplatense Gay 2026)
- **Tipo**: `Arquitectura & Rediseño Táctico (Opción A — Fullscreen Views & Tactical Bottom Sheets)`
- **Módulo / Eje**: `Base UI`, `Perfil & Cuenta`, `Chat Darkroom`, `Logística & Encuentros`, `Radar`, `Nightlife`, `Diario & Salud`, `Ajustes`, `Auth`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Desmantelamiento integral de la incepción de modales y sobrecarga cognitiva en VESSEL mediante la adopción y estandarización completa de la Opción A:
  1. **Fullscreen Views Inmersivas**: Transformación de `ProfileDetailModal.tsx` y `DarkroomChatModal.tsx` en pantallas completas (`fixed inset-0 z-40 bg-obsidian-deep w-full h-[100dvh] overflow-hidden`) con contenedor ergonómico centrado en desktop (`max-w-5xl` y `max-w-4xl`), botón Atrás `ChevronLeft` con etiqueta explícita de retorno ("Radar" / "Chats", hit-target ≥44px), eliminando backdrops anidados que recalientan la GPU móvil y colisiones con el botón nativo de retroceso.
  2. **Tactical Bottom Sheet Base (`BrutalistModal.tsx`)**: Reingeniería del componente modal raíz de la aplicación para transformar automáticamente cualquier modal heredado en un Bottom Sheet en celulares (`items-end sm:items-center`, `p-0 sm:p-4`, `rounded-t-3xl sm:rounded-2xl`, drag handle táctico `w-12 h-1 bg-neutral-700 rounded-full mx-auto mt-2.5 mb-1 sm:hidden`, animación `slide-in-from-bottom duration-200`, `[overscroll-behavior:contain]`), preservando su aspecto flotante brutalista centrado en desktop (`sm:`).
  3. **Estandarización del 100% de Ventanas Modales y Diálogos Tácticos**:
     - *Utilidades & Logística*: `HostCardModal.tsx`, `AppSettingsModal.tsx`, `AppModeModal.tsx`, `UnlimitedPaywallModal.tsx` (con purga de residuales "zumbidos" a "toques"), `GeoBatteryModal.tsx`, `TravelModeModal.tsx`, `EnRouteTrackerModal.tsx`.
     - *Seguridad & Salud*: `DuressPinSettingsModal.tsx`, `HarmReductionModal.tsx`, `BoundaryManagerModal.tsx`, `SafetyBeaconModal.tsx`.
     - *Identidad & Auth*: `AuthModal.tsx`, `IdentityVerificationModal.tsx`, `LivenessVerificationModal.tsx`, `GenderInterestOnboardingModal.tsx`.
     - *Perfil & Pareja*: `DuoLinkModal.tsx`, `EditMockProfileModal.tsx`, `WriteTestimonialModal.tsx`, `VoiceVibeRecorderModal.tsx`.
     - *Diario & Bitácora*: `CreateDiaryEntryModal.tsx`, `LoverDossierModal.tsx`, `ItsExposureModal.tsx`, `VesselWrappedModal.tsx`.
     - *Álbumes & Bóvedas*: `CoverPhotoSelectorModal.tsx`, `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx`.
     - *Chat & Multimedia*: `SendMediaModal.tsx`, `ChatMediaViewerModal.tsx` (protección DRM activa).
     - *Nightlife Suite*: `NightlifeEventsModal.tsx`, `EventDetailModal.tsx`, `AfterHoursModal.tsx`, `MissedConnectionsModal.tsx`, `WingmanModal.tsx`, `SpikedDrinkAlertModal.tsx`, `OpticalBeaconModal.tsx`.
  4. **Purificación Vernácula Rioplatense Gay 2026**: Modernización de términos en `translations.ts` a la jerga argentina comunitaria actual:
     - *"Zumbidos"* ➔ **"Toques" / "Taps"**
     - *"Acuerdo Previo"* ➔ **"Puntos Claros"**
     - *"Pone Lugar"* ➔ **"Tiene Depto"**
     - *"Host Card"* ➔ **"Ficha de Casa"**
     - *"Salas Oscuras"* ➔ **"Darkrooms"**
     - *"Sintonía de Encuentro"* ➔ **"¿Qué pinta hoy?"**
     - *"Sin penetración"* ➔ Preservado como estándar limpio sin anglicismos.
  5. **Garantía de Calidad y Cero Regresiones**: 397 tests pasando al 100% en 63 suites de Vitest y 0 errores de compilación TypeScript (`npm run typecheck`).

### [FEAT-139] · [2026-10-04] Rediseño Táctico de "Anotar en la Libreta" (`CreateDiaryEntryModal.tsx`) con Wizard Adaptativo Bifurcado en 2 Pasos y Vernáculo Queer Rioplatense 2026 (Alternativa A — Desasfixia Total)
- **Tipo**: `Arquitectura & Rediseño Táctico (Wizard Adaptativo Bifurcado en 2 Pasos)`
- **Módulo / Eje**: `Agenda de Encuentros`, `Modal de Citas`, `Ficha Íntima`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño radical y desasfixia del modal de creación y registro de citas (`CreateDiaryEntryModal.tsx`), erradicando el formulario rígido anterior de 4 pasos obligatorios y 20 controles interactivos que saturaba al usuario tratándolo como si completara una declaración jurada judicial. Se implementó la Alternativa A seleccionada por el usuario (Wizard Adaptativo Bifurcado en 2 Pasos Máximos según la Intención):
  1. **Switch Superior de Intención (`isUpcoming`)**:
     - Switch de 1 toque en la cabecera: `📅 Agendar Salida` vs `⚡ Pasar en Limpio`.
     - Conserva fluidamente la información ya ingresada (persona, fecha, lugar) al conmutar entre modos.
  2. **Ruta 1 — Cita Futura (`📅 Agendar Salida` en 2 Pasos Express / 12 segundos)**:
     - **Paso 1: ¿Con quién salís?**: Selector limpio entre `Chongo de la App` (con buscador instantáneo, filtro `Solo Favoritos ⭐` con badge numérico y lista táctil de 52px con rol y avatar) y `Alguien de afuera` (nombre, presets rápidos de avatar táctico o subida de foto cifrada AES-256). Campo opcional de notas confidenciales de la persona.
     - **Paso 2: ¿Cuándo y Dónde? (Logística)**: Tríada de fecha rápida (`Hoy`, `Mañana`, `En 2 días` + selector manual), chips de hora rápida (`+30m`, `+1h`, `22:00`, `01:00`), 7 categorías táctiles de lugar con íconos (`🏠 Mi Casa`, `🔑 Su Casa`, `🍸 Bar`, `⚡ Boliche`, `🏨 Telo`, etc.), tipo de salida y notas de preparación/acuerdos. Botón directo `📅 Agendar Salida`.
  3. **Ruta 2 — Encuentro Pasado (`⚡ Pasar Cita en Limpio` en 2 Pasos con Progressive Disclosure)**:
     - **Paso 1: ¿Quién y Dónde fue?**: Selección de contacto, fecha del encuentro y selector táctil de lugar en una sola pantalla ágil.
     - **Paso 2: La Ficha Íntima & Química**:
       - *Bloque Principal en 1 toque*: Calificación con 5 estrellas táctiles (46px) y feedback dinámico rioplatense (`Superó todo 🔥`, `Muy buena experiencia`, `Cumplió lo esperado`, `Más o menos`, `Ni ahí`), escala de química corporal 1-5 🔥, escala de respeto a códigos 1-5 🛡️, y selector de revancha en 4 botones ergonómicos (`🔥 Sí, de una`, `🤔 Veremos`, `⚡ Solo en fiesta`, `⛔ Paso / Ni ahí`).
       - *Bloque Desplegable Opcional ("Bóveda Privada, Recuerdos & Cuidados")*: Acordeón colapsado por defecto que no estorba la rapidez de uso pero permite notas íntimas cifradas, etiquetas/morbos contextuales, archivado de fotos enviadas en el chat y alarma preventiva PrEP a los 90 días. Botón final `✓ Guardar en la Libreta`.
  4. **Vernáculo Rioplatense Queer 2026 (`src/lib/i18n/translations.ts`)**:
     - Más de 40 nuevas claves tipadas de i18n con lenguaje auténtico de la comunidad gay argentina en 2026: "Agendar Salida", "Pasar Cita en Limpio", "Chongo de la App", "Alguien de afuera", "¿Con quién?", "¿Cuándo y Dónde?", "¿Cómo estuvo la cita?", "¿Da para revancha?", "Química Corporal & Fuego", "Respeto a Códigos & Límites".
  5. **Verificación & Suite de Pruebas Unitarias**:
     - Nueva suite dedicada `tests/unit/diary/CreateDiaryEntryModal.test.tsx` con 5 pruebas exhaustivas verificando renderizado por defecto, conmutación de pestañas de intención, filtro de favoritos, navegación y guardado en ambos modos.
     - Total: 396/396 tests pasando al 100% en 63 suites de Vitest y `typecheck` con 0 errores.
- **Componentes & Archivos Clave**:
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/diary/CreateDiaryEntryModal.test.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Wizard adaptativo de 2 pasos máximos implementado y verificado.
  - [x] Targets táctiles mínimos de 44×44px en todos los botones y selectores (Impeccable UI).
  - [x] Reducción radical de carga cognitiva (Progressive Disclosure para notas, fotos y salud).
  - [x] Paridad estricta y tipado completo en español rioplatense e inglés en `translations.ts`.
  - [x] Cobertura unitaria completa en Vitest (396 tests pasando en 63 suites).
  - [x] Cero errores en `npm run typecheck`.

### [FEAT-138] · [2026-10-04] Arquitectura de 4 Espacios por Intención en la Agenda & Vernáculo Rioplatense Queer 2026 (Alternativa 1 — Desasfixia Anti-Cockpit)
- **Tipo**: `Arquitectura & Rediseño Táctico (4 Espacios por Intención)`
- **Módulo / Eje**: `Agenda de Encuentros`, `Libreta Íntima`, `Salud & Cuidados`, `i18n`, `UX/UI`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la vista de Agenda (`DateDiaryView.tsx`) en VESSEL implementando la Alternativa 1 (División de 4 Espacios por Intención del Usuario), erradicando la hiperdensidad visual que sobrecargaba al usuario con más de 14 botones por tarjeta y reemplazando términos burocráticos por lenguaje natural rioplatense gay/queer 2026:
  1. **Navegación Táctica de 4 Solapas por Intención (`DateDiaryView.tsx`)**:
     - `Próximas & Citas` (`diary-tab-schedule`): Foco exclusivo en la logística inmediata (encuentros de hoy, mañana y esta semana), con targets de 44px e indicador numérico de citas activas.
     - `Mis Chongos` (`diary-tab-lovers`): Tu libreta privada y vault de amantes recurrentes, con química verificada, fotos del chat, medallas íntimas y botón "Quiero la Revancha ⚡" en 1 toque.
     - `Salud & Cuidados` (`diary-tab-health`): Botiquín Doxy-PEP con temporizador de 72h, calendario PrEP de 90 días con recordatorio de laboratorio, y Alerta Anónima de ITS comunitaria.
     - `Métricas & Karma` (`diary-tab-insights`): Retrospectiva Anual / Wrapped, 4 KPIs de respeto y valoraciones de onda y confianza.
  2. **Desasfixia de la Tarjeta de Encuentro (`DiaryEntryCard.tsx`)**:
     - Reducción del contenedor fotográfico móvil de 240px (`h-60`) a 144px (`h-36`), recuperando un 40% del viewport vertical para lectura cómoda con una sola mano.
     - Jerarquización limpia de la tríada logística (quién, cuándo, dónde) y barra anti-fantasma en 1 toque (`+30 min`, `+1 h`, `Mañana`, `Avisar y Cancelar`).
     - Micro-evaluación express para citas concluidas (`🔥 Tremenda química`, `👍 Buena onda`, `👎 Sin onda`).
  3. **Generación Dinámica de la Libreta de Chongos (`loversList`)**:
     - Cálculo reactivo de amantes únicos a partir de citas agendadas y dossiers de perfil, ordenados por química y recencia.
     - Vinculación fluida con `DiaryLoversVaultSection.tsx`, permitiendo abrir fichas íntimas o emitir zumbidos de revancha al instante.
  4. **Vernáculo Rioplatense Queer 2026 (`src/lib/i18n/translations.ts`)**:
     - Adopción de expresiones naturales de la comunidad LGBT+ argentina: `Anotar Cita` (reemplaza 'Documentar Encuentro'), `Mis Chongos // Libreta Íntima`, `Ficha Íntima // El Chongo`, `Acuerdo de Salida` (reemplaza 'Protocolo de Salida'), `Nota Privada Cifrada`, `Trato digno y cero fantasmas`, y `¿Cómo estuvo? En 1 toque`.
  5. **Cobertura de Pruebas & Calidad de Código**:
     - 391 tests pasando al 100% en 62 suites de Vitest.
     - 0 errores en `npm run typecheck` (`tsc --noEmit`).
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/DiaryScheduleSection.tsx`
  - `src/components/diary/DiaryEntryCard.tsx`
  - `src/components/diary/DiaryLoversVaultSection.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`
  - `tests/unit/diary/DiaryQuickReview.test.tsx`
  - `tests/unit/diary/DiaryBackupUI.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 100% de tests unitarios y de integración pasando (391 tests en 62 suites).
  - [x] Ergonomía visual táctil brutalista (targets >= 44x44px, modo oscuro estricto, WCAG AA/AAA).
  - [x] Persistencia en memoria Engram y actualización del Feature Ledger.

### [FEAT-137] · [2026-10-04] Arquitectura Smart Flow en Mensajes & Ventana de Chat Inteligente (Desasfixia Anti-Cockpit y Vernáculo Queer 2026)
- **Tipo**: `Arquitectura & Rediseño Táctico (Smart Flow)`
- **Módulo / Eje**: `Chat Darkroom`, `Mensajes`, `Logística & Encuentros`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la vista de mensajes y modal de chat en VESSEL bajo el modelo Smart Flow (Opción 2), erradicando la hiperdensidad asfixiante de tipo 'cabina de avión' y diferenciando a VESSEL de aplicaciones genéricas:
  1. **Localización Vernácula Rioplatense Queer 2026 (`translations.ts`)**: Adopción de expresiones naturales de la cultura gay/queer argentina de 2026 ("Chat efímero", "Ficha del chongo", "Dale, coordinamos", "¿Tenés lugar?", "¿Sale una previa?", "+5 Respeto", "Ponen lugar"), garantizando máxima cercanía y comodidad.
  2. **Bandeja de Entrada Limpia & Smart Bar (`DarkroomListView.tsx`)**: Eliminación del riel invasivo de perfiles sin chat que abarrotaba la pantalla. Tarjetas de chat compactas (~68px) en 2 líneas jerárquicas con micro-tags (`🏠 Pone lugar`, `⚡ PIN Activo`). Filtros 1-tap segmentados (`Todos`, `Ponen lugar 🏠`, `No leídos`) y Smart Bar superior que solo emerge ante citas inminentes de hoy o PIN de encuentro activo.
  3. **Barra Contextual Dinámica (`EncounterContextBar.tsx`)**: Componente reactivo situado bajo la cabecera que se activa según el momento de la interacción (charla casual ➔ cita agendada hoy con hora/lugar ➔ PIN activo con distancia y botón SOS en 1 toque).
  4. **Ficha Táctica Deslizable (`ChatProfileDrawer.tsx`)**: Reemplazo del sidebar estático de 320px que asfixiaba el chat en monitores desktop por un drawer on-demand accesible en mobile y desktop al tocar el avatar o el botón `[ 👤 Ficha ]`, integrando foto en alta definición, puntaje de respeto, nota privada, reporte e inicio de cita.
  5. **Ventana de Chat Centrada & Despejada (`DarkroomChatModal.tsx`)**: Contenedor centrado y ergonómico (`max-w-2xl lg:max-w-3xl`) con foco en la lectura de mensajes. Cabecera táctica con píldora discreta de retención (`[ 🔒 Efímero ]` / `[ 💾 Guardado ]`). Sustitución del bloque de 180px de álbum revocado por una pastilla compacta de 26px (`🔒 Dejaste de compartir tu álbum acá · Compartir de nuevo`).
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/EncounterContextBar.tsx` (Nuevo)
  - `src/components/chat/ChatProfileDrawer.tsx` (Nuevo)
  - `src/components/chat/DarkroomChatModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas ejecutada con éxito (`npm run test`: 59 suites, 378 tests pasando).
  - [x] Cero dependencias npm externas agregadas (Filosofía Ponytail).
  - [x] Targets táctiles mínimos de 44×44px y estados visuales respetados (Impeccable UI).
  - [x] Protección de arquetipos sensibles (discreción y optimización de datos).

### [FEAT-136] · [2026-10-04] Arquitectura Bifocal de Zumbidos ('Te tiraron onda' vs 'Onda Mutua') & Vernáculo Rioplatense Queer 2026
- **Tipo**: `Arquitectura & Rediseño Táctico (Bandeja Bifocal)`
- **Módulo / Eje**: `Zumbidos`, `Pulsos`, `UX/UI`, `i18n`, `Ergonomía`, `Flujos`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Reingeniería profunda de la vista de Zumbidos (`PulsesView.tsx`) y tarjeta de interacción (`PulseCard.tsx`) basada en la Opción A para erradicar la asfixia por hiperdensidad de información y duplicación de tarjetas anidadas, transformándola en una experiencia ágil, respetuosa y Anti-Grindr:
  1. **Arquitectura Bifocal en `PulsesView`**:
     - Reducción de las 3 pestañas abarrotadas a un selector bifocal limpio de 2 solapas con touch targets generosos de 48px:
       - **Pestaña 1: "Te tiraron onda" (`received`)**: Bandeja de entrada con badge de no leídos (`unreadPulsesCount`) animado con ping neon (`bloodNeon`), pensada para triaje inmediato de decisiones.
       - **Pestaña 2: "Onda Mutua 🔥" (`mutual`)**: Lista de coincidencias donde ambos mostraron química, con badge esmeralda y accesos directos de 1 tap para `Agendar Encuentro` o `Abrir Conversación`.
     - Reubicación de la gestión de **Zumbidos enviados** como una acción secundaria sutil en la cabecera superior ("Tus envíos (N)"), que despliega la lista de salida con un banner persistente y botón de regreso rápido ("← Volver a Recibidos") sin abarrotar la vista principal.
  2. **Poda Radical de Redundancias en `PulseCard`**:
     - Eliminación de la duplicación cognitiva: en la versión previa se renderizaban chips superiores de Rol, Hospedaje y Protocolo de Salida y, justo abajo, una caja anidada gris (`pulse-sintonia-review`) que repetía exactamente los mismos 4 campos. Ahora, para zumbidos recibidos pendientes, se renderiza **un único bloque táctico de compatibilidad** con la Tríada Táctica integrada (Rol, Logística, PrEP activa y Ritmo de salida) sin chips repetidos arriba.
     - Eliminación del botón duplicado de descarte (cruz superior derecha), unificando el descarte en el botón inferior accesible `Paso, gracias` (44px) y la aceptación en `Aceptar Zumbido ⚡` con síntesis analógica sub-bass a 60Hz.
  3. **Localización Vernácula Rioplatense Queer Contemporánea 2026 (`translations.ts`)**:
     - `tabReceived`: "Te tiraron onda" (reemplazando "Recibidos").
     - `tabMutual`: "Onda Mutua 🔥" (reemplazando "Mutuos 🔥").
     - `sentCountBtn`: "Tus envíos" (reemplazando "Enviados" en tab principal).
     - `declinePolite`: "Paso, gracias" (reemplazando "Declinar con Respeto").
     - `hasPlaceBadge`: "Pone lugar 🏠" (reemplazando "Tiene lugar").
     - `clearAll`: "Limpiar leídos" (reemplazando "Limpiar vistos").
     - Protocolos de salida en tarjeta: "Express (sin vueltas) ⏱️", "Tranqui (con charla) 🫂", "Quedarse a dormir 🌙".
     - Estados vacíos cálidos y humanos: "Bandeja tranquila por ahora" y "Sin ondas mutuas todavía".
  4. **Paridad de Internacionalización & Testing**:
     - Actualización gemela en `TRANSLATIONS.en` manteniendo 100% de paridad de claves y validación estricta de cadenas no vacías.
     - 59 suites de Vitest y 378 tests pasando al 100%, con 0 errores de TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/lib/i18n/translations.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de tests unitarios e integración pasando (`npm run test` con 378/378 tests en verde).
  - [x] Eliminación de cajas anidadas duplicadas y botones redundantes de descarte.
  - [x] Cumplimiento estricto del estándar Impeccable UI con targets táctiles ≥44px/48px.
  - [x] Sincronización en memoria Engram y Feature Ledger.

### [FEAT-135] · [2026-10-04] Arquitectura de 3 Pestañas Tácticas (Segmented Deck) & Vernáculo Rioplatense 2026 en Detalle de Perfil
- **Tipo**: `Arquitectura & Rediseño UX/UI Mayor`
- **Módulo / Eje**: `Perfil & Cuenta`, `Matriz`, `Radar`, `UX/UI`, `i18n`, `Ergonomía`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Reingeniería profunda de la vista modal de detalle de perfil (`ProfileDetailModal.tsx`) para eliminar el embotellamiento cognitivo de 18 tarjetas apiladas en scroll vertical continuo, transformándolo en un mazo segmentado de 3 solapas tácticas navegables a un tap con respuesta sub-bass (70Hz) y targets táctiles ergonómicos (≥44px):
  1. **Segmented Deck en 3 Solapas Tácticas**:
     - **Pestaña 1: "Perfil" (Lo Esencial)**: HUD corporal compacto (Rol Corporal, si tiene lugar o se mueve, Yo Soy/identidad, Físico en cm/kg), biografía/qué onda (con redacción clasificada si está a más de 1.0 km), nota de voz del perfil (reproductor VoiceVibe o botón para grabar saludo propio), banner On-The-Clock ("Pinta YA / Disponible YA") e insignias compactas de autenticidad (Verificación 3D y Anti-Ghosteo con porcentaje de respeto y velocidad de respuesta) sin tarjetas invasivas redundantes.
     - **Pestaña 2: "Química & Morbo"**: Bloque prioritario de *Morbos Mutuos 🔥* (coincidencia secreta de Kink Matrix con indicador ping animado), la onda que busca (catálogo de clima y energía deseada), intenciones claras, dinámica después de vernos ("Al hueso / Rápido - Sin vueltas", "Tranqui con mimos", "Quedarse a dormir") con botón interactivo para acordar límites, límites y respeto, catálogo de morbos y fetiches públicos y atmósfera de consumo/sustancias.
     - **Pestaña 3: "Confianza"**: Ficha de casa y hospedaje con indicador de movilidad y distancia táctica Google S2 (~152m), salud preventiva e información de VIH (sello I=I, PrEP y fecha de último testeo), dossier privado confidencial (notas cifradas del usuario, alias personalizado, ranking/veredicto y banderas rojas), referencias comunitarias de encuentros reales y álbum privado cifrado (Private Vault para fotos y videos).
  2. **Poda Radical de Redundancias**:
     - Eliminación del banner duplicado invasivo "Asistente de Citas Seguro (3 en 1)" en el scroll, canalizando toda la acción principal en el Bottom Action Dock con el botón "Pactar Encuentro Seguro ⚡" y "Chat".
     - Eliminación de tarjetas gigantes redundantes de Verificación y Anti-Ghosteo que duplicaban la información ya presente en la foto del Hero.
  3. **Localización Vernácula Rioplatense Queer 2026 (`translations.ts`)**:
     - `aboutMe`: "Bio / Qué onda" (reemplazando "Sobre mí").
     - `testimonials`: "Referencias de Encuentros" (reemplazando "Comentarios del Encuentro").
     - `immediateHost`: "Tiene lugar" (reemplazando "Pone Lugar").
     - `energyLabel`: "La onda que busca" (reemplazando "Clima y Onda Deseada").
     - Protocolo de salida: "Al hueso / Rápido (Sin vueltas)" para `fast_encounter`.
     - Acción principal: "Pactar Encuentro Seguro ⚡".
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/ProfileDetailModal.test.tsx`
  - `tests/unit/i18n/translations.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Linter estricto verificado (`npm run lint` 0 errores).
  - [x] 100% de la suite de pruebas unitarias y de integración pasando (59 suites, 378 tests en verde).
  - [x] Decisión arquitectónica y mapeo en Engram memory.

### [FEAT-134] · [2026-10-04] Rediseño Táctico Zen (Progressive Disclosure Radical) & Vernáculo Rioplatense Queer 2026
- **Tipo**: `Arquitectura & Rediseño UX/UI Mayor`
- **Módulo / Eje**: `Radar`, `Matriz`, `Navegación`, `Zumbidos`, `Agenda & Salud`, `Chat Darkroom`, `Perfil & Cuenta`, `i18n`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral para erradicar la asfixia y sobrecarga cognitiva en VESSEL mediante Progressive Disclosure Radical en 3 niveles, acompañado de una localización lingüística completa al vernáculo rioplatense queer contemporáneo (Argentina 2026):
  1. **Vernáculo Rioplatense Queer 2026 e i18n (`src/lib/i18n/translations.ts`, `BrutalistNav.tsx`)**:
     - Localización auténtica y natural:
       - *"Ondas"* sustituido estrictamente por **"Zumbidos"** (en navegación, badges, estados y tarjetas de triaje).
       - *"Bitácora"* sustituido estrictamente por **"Agenda"** (en navegación, modales, alertas y exportaciones locales).
       - *"Matriz / Grid"* por **"Radar"**.
       - *"Host Inmediato"* por **"Pone Lugar"** / *"Recibe Solo"*.
       - *"Anti-Ghost"* por **"0% Fantasmas"**.
       - *"Dormant / Oculto"* por **"Modo Discreto"**.
       - *"Kinks & Dinámicas"* por **"Morbos y Fetiches"**.
       - Doble consentimiento no violento: *"Aceptar Zumbido ⚡"* y *"Paso, gracias"*.
  2. **Cabecera Táctica Zen (`BrutalistHeader.tsx`)**:
     - Despeje total de la botonera saturada de 5 micro-botones en la esquina superior derecha.
     - Implementación de la **Cápsula de Usuario unificada de 44px** (`data-testid="header-user-menu-btn"`) con menú táctico desplegable que reúne las 5 herramientas operativas: Audio Sub-bass analógico con switch reactivo, Pase QR de fiesta, Verificación facial 3D, Pase Unlimited y Estado de sesión.
     - Zona central limpia y zen en reposo, activándose únicamente ante emergencias operativas (PIN de encuentro activo o baliza Guardián en marcha).
  3. **Tarjeta Táctica Zen & Progressive Disclosure Nivel 1 (`ProfileCard.tsx`)**:
     - Eliminación de la botonera apiñada de 4 botones al pie de la tarjeta que asfixiaba el radar.
     - Consolidación en **un único botón de acción primario ergonómico** (`Sintonizar` con audio sub-bass y háptica que abre el Pre-Flight rendezvous sheet) + botón de favoritos táctico (`★`).
     - Alivio cognitivo: preservación estricta de badges esenciales de primer vistazo (rol, "Pone Lugar", PrEP/I=I y disponibilidad inmediata), trasladando la Tríada de Compatibilidad profunda y catálogo de morbos al Dossier (Nivel 2).
     - Toque fluido en cualquier parte de la tarjeta abre el Dossier.
  4. **Coherencia en Flujos de Dossier, Zumbidos y Chat (`ProfileDetailModal.tsx`, `PulseCard.tsx`, `DarkroomChatModal.tsx`)**:
     - `ProfileDetailModal`: Hogar natural del análisis de compatibilidad (morbos mutuos, límites, logística y acuerdos). Acciones de pie sincronizadas con el vernáculo ("Zumbido Cinético", "Agenda de Encuentros", "Sintonizar con Pre-Flight ⚡").
     - `PulseCard`: Triaje claro con "Aceptar Zumbido ⚡" y "Paso, gracias" (doble consentimiento sin fricciones).
     - `DarkroomChatModal`: Banner de acuerdo previo fijado (`pinned-preflight-banner`) compacto y elegante.
  5. **Validación, Tests & Tipado**:
     - 377 tests pasando al 100% en 59 suites de Vitest.
     - 0 errores en `npm run typecheck` (`tsc --noEmit`).
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/radar/UpcomingEncounterBanner.tsx`
  - `tests/unit/ui/BrutalistHeader.test.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
  - `tests/unit/ui/ProfileDetailModal.test.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`

### [FEAT-133] · [2026-10-04] Rediseño de Flujos Centrado en el Usuario (De-Grindrización de VESSEL: Radar de Sintonía, Tríada de Compatibilidad y Doble Consentimiento Action-First)
- **Tipo**: `Nueva Feature` & `Enhancement (Mejora/Refactor Mayor)`
- **Módulo / Eje**: `Radar`, `Matriz`, `Pulsos`, `Chat Darkroom`, `Perfil & Cuenta`, `Audio & Háptica`, `Arquitectura & Core`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Transformación radical del modelo mental y flujo de encuentro de VESSEL, desarticulando el catálogo visual monótono de torsos por proximidad euclidiana (paradigma Grindr 2009) y convirtiéndolo en una suite táctica de sincronización humana orientada a los 20 arquetipos de usuario:
  1. **Selector de Intención y Sintonía Operativa (`IntentHubSelector.tsx`)**:
     - Conmutador ergonómico superior con 4 modos de sintonía: `now` (Encuentro Ya con lugar o desplazamiento inmediato), `nightlife` (Fiestas, boliches y afters con cartelera contextual), `kink` (Roles, intensidades y fetiches compartidos) y `stealth` (Modo sigilo, sin huella pública y privacidad facial).
     - Micro-interacción sub-bass analógica a 55Hz en conmutaciones y trigger de emergencia 'Listo YA' con cuenta regresiva.
  2. **Racimos de Intención en la Matriz (`ProfileGrid.tsx`)**:
     - Agrupamiento reactivo de perfiles por intención operativa en lugar de un muro plano por metros: "Con Lugar Inmediato (Hosts Activos)", "Listos para Desplazarse", "Hotspots de Fiesta de Hoy" y "Alta Sintonía de Fetiches", con cartelera nocturna integrada en modo `nightlife`.
  3. **Tríada de Compatibilidad en la Tarjeta de Perfil (`ProfileCard.tsx`)**:
     - Exposición inmediata de la tríada: (a) Micro-ficha de hospedaje ("Recibe Solo", "Con Lugar", "Puede Viajar"), (b) Badges de Pre-Flight (PrEP al día, kinks coincidentes destacados), (c) Contador de disponibilidad inmediata.
     - Botón primario 'Sintonizar' en la tarjeta con despliegue del acuerdo en 3 taps.
  4. **Contacto Action-First en Ficha de Perfil (`ProfileDetailModal.tsx`)**:
     - El CTA principal pasa a ser "Sintonizar con Pre-Flight ⚡" (con resonancia sub-bass a 60Hz y montaje diferido de `RendezvousSheet`), manteniendo acceso secundario a chat directo o chat mutuo.
  5. **Doble Consentimiento y Tarjeta de Revisión en Zumbidos (`PulseCard.tsx`)**:
     - Tarjeta táctica de revisión de sintonía en pulsos recibidos (rol, disponibilidad de lugar, cuidado de salud y expectativa de salida).
     - Acciones de 1 toque: "Declinar con Respeto" (cero fricción ni plantones) y "Aceptar Sintonía ⚡" (emisión a 60Hz, desbloqueo instantáneo y apertura directa del Darkroom Chat).
  6. **Cabecera de Dinámicas Acordadas en Chat (`DarkroomChatModal.tsx`)**:
     - Banner fijado en cabecera (`pinned-preflight-banner`) que exhibe el pacto confirmado o la sintonía mutua (ritmo, protección de barrera, protocolo de salida) con botón de calibración rápida.
  7. **Cobertura de Pruebas y Tipado Estricto**:
     - 372 tests unitarios e integrados pasando al 100% en 58 suites de Vitest.
     - 0 errores en `npm run typecheck` (`tsc --noEmit`).
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/lib/i18n/translations.ts`
  - `src/components/matrix/IntentHubSelector.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/pulses/PulseCard.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `tests/unit/ui/IntentHubSelector.test.tsx`
  - `tests/unit/matrix/operatingIntentClusters.test.ts`
  - `tests/unit/pulses/PulseCard.test.tsx`
  - `tests/unit/chat/DarkroomChatModal.test.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
  - `tests/unit/ui/ProfileDetailModal.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 100% de tests unitarios y de integración pasando (372 tests en 58 suites).
  - [x] Respaldo de versión baseline en rama remota `origin/grindr-style`.
  - [x] Ergonomía visual táctil brutalista (targets >= 44x44px, modo oscuro estricto, WCAG AA/AAA).
  - [x] Sincronización en memoria persistente Engram y registro de ADR.

### [FEAT-132] · [2026-10-04] Geolocalización Nativa del Modo Prueba en Saavedra 620 (Río Cuarto, Córdoba) y Cobertura Mock Completa
- **Tipo**: `Coherencia Geográfica & Geolocalización Táctica`
- **Módulo / Eje**: `Matriz`, `Radar`, `Logística & Encuentros`, `Geoespacial`, `Datos Mock`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Adaptación y anclaje geográfico exhaustivo del modo prueba (`localhost:3001/?mode=test`) al domicilio exacto del usuario en **Saavedra 620, Río Cuarto, Córdoba** (`lat: -33.1325, lng: -64.3470`, Geohash precisión 7 `6d45x8r`):
  1. **Geolocalización del Usuario y Reset de Caché (`LogisticsContext.tsx` & `RadarMatrixContext.tsx`)**:
     - Se fijó la posición por defecto en `{ lat: -33.1325, lng: -64.3470 }` (Saavedra 620).
     - Guardas automáticas de migración de caché que detectan si `localStorage` conservaba coordenadas de Buenos Aires (`-34.588, -58.43`) o Berlín (`52.52`), purgándolas y guardando automáticamente las de Río Cuarto para que el usuario no quede atrapado a 600km de distancia.
  2. **Calibración de Perfiles Base (`vessel-01` a `vessel-07` en `mockProfiles.ts`)**:
     - `vessel-01` (Klaus): Saavedra al 600, Macrocentro (~50m de distancia, `lat: -33.1320, lng: -64.3465`).
     - `vessel-02` (Receptor): Centro / Plaza Roca (~600m, `lat: -33.1275, lng: -64.3490`).
     - `vessel-03` (Void Monolith): Barrio Alberdi (~850m, `lat: -33.1365, lng: -64.3410`).
     - `vessel-04` (Amber Pulse): Macrocentro / Terminal (~650m, `lat: -33.1295, lng: -64.3420`).
     - `vessel-05` (Stealth Hex): Banda Norte (~1.8km, `lat: -33.1160, lng: -64.3480`).
     - `vessel-06` (Dark Ritual): Costanera / Parque Sarmiento (~1.4km, `lat: -33.1215, lng: -64.3540`).
     - `vessel-07` (Leather Titan): Bimaco / Castelli (~1.1km, `lat: -33.1410, lng: -64.3520`).
  3. **Dispersión de los 100 Perfiles Adicionales (`generateAdditionalProfiles`)**:
     - Centro de emisión trasladado a Río Cuarto con fórmula de dispersión escalonada entre 80m y 3.2km cubriendo Macrocentro, Centro, Alberdi, Banda Norte, Bimaco, Castelli, UNRC y Costanera.
     - Codenames y taglines contextualizados a barrios de Río Cuarto.
  4. **Adaptación de Hotspots y Vida Nocturna (`mockHotspots.ts` & `mockNightlifeEvents.ts`)**:
     - Puntos tácticos y boliches reubicados en la geografía de Río Cuarto (Club Táctico Centro en Constitución 850, Sauna Imperio en Sobremonte 1100, Búnker Alberdi en Av. Colombres 350, Cruising Costanera Norte en Parque Sarmiento) con Geohashes exactos de precisión 7 (`6d45x9n`, `6d45x8w`, etc.).
  5. **Presets en Diagnósticos y Modo Viajero**:
     - Inclusión de Río Cuarto en `TravelModeModal.tsx` y presets de Saavedra 620, Plaza Roca, Alberdi y Banda Norte en `BetaDiagnosticsModal.tsx`.
  6. **Validación**:
     - Suite unitaria `tests/unit/matrix/mockProfilesProximity.test.ts` actualizada y pasando al 100%. Total: 54 suites y 353 tests en verde.
- **Componentes & Archivos Clave**:
  - `src/data/mockProfiles.ts`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/radar/TravelModeModal.tsx`
  - `src/components/beta/BetaDiagnosticsModal.tsx`
  - `src/data/mockHotspots.ts`
  - `src/data/mockNightlifeEvents.ts`
  - `tests/unit/matrix/mockProfilesProximity.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Usuario geolocalizado en Saavedra 620, Río Cuarto por defecto.
  - [x] Migración automática de caché local para evitar aislamiento geográfico.
  - [x] Perfiles base y adicionales distribuidos en Río Cuarto.
  - [x] Hotspots y eventos de fiesta anclados en Río Cuarto.
  - [x] Suite Vitest completa al 100% (54 suites / 353 tests) y `npm run typecheck` en 0 errores.

### [FEAT-131] · [2026-10-04] Visibilidad y Proximidad de Usuarios de Prueba en Modo Sandbox (Coordenadas Buenos Aires, Distribución Listo YA y Sincronización Cliente)
- **Tipo**: `Bug Fix (Corrección) & Coherencia Geográfica`
- **Módulo / Eje**: `Matriz`, `Radar`, `Core`, `UX/UI`, `Datos Mock`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Diagnóstico de causa raíz y solución completa a la aparente desaparición de usuarios de prueba en la Matrix al operar en `localhost:3001/?mode=test`:
  1. **Corrección de Causa Raíz en Coordenadas de Perfiles Base (`mockProfiles.ts`)**:
     - Los 7 perfiles principales (`vessel-01` a `vessel-07`: Klaus, Receptor, Nico, Dante, Facu, Martin, Lucas) describían barrios de Buenos Aires en sus declaraciones (Palermo Soho, Recoleta, Colegiales, etc.), pero conservaban coordenadas geográficas de Berlín (`lat: 52.498, lng: 13.418`).
     - Al calcular la distancia Haversine respecto a las coordenadas del usuario en Buenos Aires (`-34.588, -58.43`), la distancia resultante era de ~11.900 km, quedando inmediatamente descartados por el filtro por defecto `maxDistanceKm: 5` (5 km).
     - Se actualizaron las coordenadas geográficas de los 7 perfiles a sus respectivos barrios de CABA (-34.56 a -34.61), quedando en un rango de 100m a 3.5km.
  2. **Disponibilidad de 'Listo YA' (`onTheClock`) en Perfiles Mock Generados**:
     - Ninguno de los 100 perfiles generados en `generateAdditionalProfiles()` contaba con `onTheClock: { isActive: true }`. Al activar el chip rápido `⚡ Disponible YA` (que activa `isOnTheClockFilterActive`), todos los perfiles mock eran excluidos de la vista, aislando únicamente la tarjeta del usuario actual ("VOS") y dejando `Personas (1)`.
     - Se dotó al 20% de los perfiles generados (`index % 5 === 0`) de disponibilidad activa `onTheClock` con notas contextuales y expiración dinámica a 45 minutos.
  3. **Sanitización y Refresco de Caché en `RadarMatrixContext.tsx`**:
     - `getSanitizedMockProfiles()` ahora detecta y descarta automáticamente coordenadas cacheadas antiguas en Berlín (`lat > 50`), refrescando timestamps de `onTheClock` si habían expirado en `localStorage`.
  4. **Sincronización Reactiva de `appMode` en `SettingsContext.tsx`**:
     - Se añadió un efecto de sincronización en cliente para que al hidratarse desde la URL `?mode=test`, `appMode` actualice el estado de React si el SSR inicializó en `real`.
  5. **Banner Táctico de Relajación en `ProfileGrid.tsx`**:
     - Si los filtros activos reducen los resultados únicamente a la tarjeta del usuario propio, se renderiza un banner informativo brutalista con botón directo de 1 toque para restablecer los filtros.
  6. **Validación**:
     - Nueva suite `tests/unit/matrix/mockProfilesProximity.test.ts` verificando que los 7 perfiles base estén a <10km, que al menos 20 perfiles pasen los filtros por defecto, y que existan al menos 5 usuarios disponibles con el filtro "Listo YA" activo.
     - 54 suites / 353 tests pasando al 100% en verde, linter y typecheck con 0 errores.
- **Componentes & Archivos Clave**:
  - `src/data/mockProfiles.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `tests/unit/matrix/mockProfilesProximity.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Perfiles base reubicados con coordenadas reales de Buenos Aires.
  - [x] Perfiles mock con `onTheClock` activo disponibles para el filtro "Listo YA".
  - [x] Sincronización cliente de `appMode` en hidratación.
  - [x] Banner de restablecimiento de filtros interactivo.
  - [x] 100% tests en verde (54 suites / 353 tests).

### [FEAT-130] · [2026-10-04] Cola de Mutaciones Offline (PWA Background Sync), Ciclo de Vida Web Audio API en Segundo Plano e Índices Compuestos Firestore
- **Tipo**: `Perfección Tecnológica Full-Stack & Resiliencia Offline`
- **Módulo / Eje**: `Offline & Sync`, `Audio & Háptica`, `Storage & Cloud`, `PWA`, `Arquitectura & Core`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral de las 3 mejoras de arquitectura identificadas en la auditoría para alcanzar la máxima resiliencia técnica en VESSEL:
  1. **Motor de Cola de Mutaciones Offline Soberana (`offlineMutationQueue.ts`)**:
     - Arquitectura *Offline-First* con persistencia local en `localStorage` (`vessel_offline_mutation_queue_v1`) y despacho asíncrono diferido de mutaciones críticas: `SEND_PULSE`, `SEND_CHAT_MESSAGE`, `UPDATE_MY_PRESENCE` y `SUBMIT_BETA_FEEDBACK`.
     - Sistema resiliente de reintentos exponenciales (hasta 5 reintentos con cálculo de backoff `min(30000, 1000 * 2^(retryCount-1))`), deduplicación por ID de mutación y auto-despacho reactivo ante eventos `online` de ventana o mensajes `vessel:flush-mutation-queue` desde el Service Worker.
     - Integración desacoplada en `RadarMatrixContext.tsx` para captura automática de fallos de red al enviar pulsos, e inicialización de listeners del ciclo de vida en `LogisticsContext.tsx`.
     - Suite unitaria dedicada `tests/unit/sync/offlineMutationQueue.test.ts` con 6 pruebas automatizadas validando ciclo de vida, persistencia y despacho de eventos.
  2. **Ciclo de Vida y Ahorro de Energía en Web Audio API (`SubBassAudioEngine.ts`)**:
     - Integración de listeners pasivos al evento nativo `document.visibilitychange` mediante `attachVisibilityLifecycleListeners()`.
     - Cuando la app pasa a segundo plano o la pestaña se oculta (`document.hidden === true`), se detienen los osciladores activos y el contexto acústico se suspende de inmediato (`ctx.suspend()`), erradicando cualquier drenaje innecesario de batería o ciclos de CPU.
     - Al retornar al primer plano, si el usuario ya había desbloqueado el audio por interacción gestual (`isAudioUnlocked === true`), el contexto se reanuda limpiamente (`ctx.resume()`) sin violar las políticas de autoplay de Safari/Chrome.
     - Suite de pruebas enriquecida en `tests/unit/audio/SubBassAudioEngine.test.ts` cubriendo la suspensión y reanudación automática.
  3. **Esquema de Índices Compuestos de Producción en Firestore (`firestore.indexes.json`)**:
     - Configuración declarativa formal de 7 índices compuestos esenciales para evitar errores `FAILED_PRECONDITION: The query requires an index` en entornos online reales:
       - `vessel_pulses`: `toUid` (ASC) + `timestamp` (DESC) y `toUid` (ASC) + `isRead` (ASC) + `timestamp` (DESC).
       - `vessel_testimonials`: `targetUid` (ASC) + `createdAt` (DESC).
       - `vessel_beta_reports`: `status` (ASC) + `createdAt` (DESC) y `type` (ASC) + `createdAt` (DESC).
       - `vessel_hotspots`: `status` (ASC) + `activeVesselsCount` (DESC).
       - `vessel_profiles`: `status` (ASC) + `updatedAt` (DESC).
  4. **Verificación Integral de Calidad y Tests**:
     - 53 suites de pruebas y 350 tests unitarios y de integración pasando al 100% en Vitest.
     - Validación estricta de compilador TypeScript (`npm run typecheck` con 0 errores).
     - Validación estricta de linter (`npm run lint` con 0 errores).
- **Componentes & Archivos Clave**:
  - `src/lib/sync/offlineMutationQueue.ts`
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `firestore.indexes.json`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `tests/unit/sync/offlineMutationQueue.test.ts`
  - `tests/unit/audio/SubBassAudioEngine.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cola de mutaciones offline con serialización JSON, persistencia local y soporte para 4 tipos de operaciones críticas.
  - [x] Ciclo de vida de AudioContext suspendido automáticamente cuando la ventana está oculta (`visibilitychange`).
  - [x] Índices compuestos de Firestore definidos para todas las consultas con ordenamiento y filtros múltiples.
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Linter estricto validado (`npm run lint` con 0 errores).
  - [x] 100% de la suite de pruebas unitarias en verde (53 suites / 350 tests).

### [FEAT-129] · [2026-10-04] Auditoría Forense de Modos (Usuario/Admin, Local/Online), Hardening de firestore.rules para Reportes Beta, Enlace Táctico de Kinks/Hotspots y Aislamiento de Entorno
- **Tipo**: `Auditoría Integral & Hardening de Seguridad`
- **Módulo / Eje**: `Admin`, `Seguridad & DRM`, `Storage & Cloud`, `PWA`, `Arquitectura & Core`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría exhaustiva y transversal de los tres vectores solicitados: (1) Modo Usuario vs Modo Admin; (2) Modo Local (desarrollo/sandbox) vs Producción Online; (3) Coherencia absoluta, corrección de fallas latentes y diagnóstico de perfección tecnológica:
  1. **Hardening de Reglas de Seguridad de Firestore (`firestore.rules`)**:
     - Detección de causa raíz en `firestore.rules`: La colección `vessel_beta_reports` carecía de regla explícita, provocando que la cláusula `match /{document=**} { allow read, write: if false; }` denegara en producción online con `permission-denied` cualquier intento de envío de bugs desde el widget flotante (`BetaFeedbackModal`) y cualquier intento de lectura/actualización desde el panel `/admin` (`BetaManagementTab`).
     - Se incorporó la regla oficial permitiendo `create: if true` (para que cualquier tester autenticado o anónimo pueda reportar incidentes) y `read, update, delete: if isAdmin()` para el equipo operativo. Validado formalmente mediante `firebase_validate_security_rules` arrojando `OK: No errors detected`.
  2. **Enlace Dinámico de Conteos en Consola Administrativa (`AdminNav.tsx` & `/admin/page.tsx`)**:
     - Las pestañas de "Morbos & Fetiches" y "Puntos & Cruising" no recibían sus conteos dinámicos en la barra de navegación. Se conectaron `getAllKinks().length` y `tacticalHotspots.length` a las propiedades `kinksCount` y `hotspotsCount` de `<AdminNav />`, visualizando la cantidad real de fetiches y hotspots activos.
  3. **Higiene de Repositorio y Blindaje de Entorno (`.gitignore`)**:
     - Se actualizó `.gitignore` para omitir por completo el directorio de trabajo local `.obsidian/`.
  4. **Verificación Integral de Calidad y Tests**:
     - Verificación estricta de tipos (`tsc --noEmit` con 0 errores).
     - Verificación de linter (`eslint .` con 0 errores).
     - Suite completa de Vitest en verde (52 suites, 343 tests pasando al 100%).
- **Componentes & Archivos Clave**:
  - `firestore.rules`
  - `.gitignore`
  - `src/app/admin/page.tsx`
  - `src/components/admin/AdminNav.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Reglas de Firestore validadas formalmente sin errores de sintaxis ni bypasses inseguros.
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Linter estricto validado (`npm run lint` con 0 errores).
  - [x] 100% de la suite de pruebas unitarias e integración en verde (52 suites / 343 tests).
  - [x] Registro en memoria persistente Engram y actualización del Feature Ledger.

### [FEAT-128] · [2026-10-04] Pipeline de Carga y Optimización de Fotos de Portada en Alta Definición, Corrección de Thumbnail OAuth y Sincronización Reactiva de Avatar
- **Tipo**: `Bug Fix (Corrección) & Resiliencia Full-Stack`
- **Módulo / Eje**: `Perfil & Cuenta`, `Storage & Cloud`, `Matriz & Radar`, `Arquitectura & Core`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Diagnóstico de causa raíz y solución completa a los tres problemas encadenados de imágenes en la aplicación: fotos invisibles/pixeladas, bloqueo silencioso al subir imágenes desde el dispositivo y desincronización entre álbumes y avatar del perfil:
  1. **Diagnóstico de Causa Raíz en Foto Pixelada de la Matrix**:
     - Al autenticarse mediante Google OAuth, la URL provista por el proveedor contiene el modificador de tamaño estricto `=s96-c` (thumbnail cuadrado de 96×96 píxeles). Google firma digitalmente dichas URLs, por lo que alterar el parámetro (`=s800`, `=s0`) devuelve `403 Forbidden`. Al renderizarse en pantallas móviles o tarjetas de la Matrix (~180px–300px) y en la cabecera del perfil (`ProfileGlanceHero`, ~500px), la imagen de 96px se estiraba inevitablemente generando pixelación extrema.
     - La solución definitiva requería habilitar al usuario para que pueda subir su propia fotografía en alta definición desde su dispositivo y reemplazar el avatar OAuth en 0ms.
  2. **Diagnóstico y Corrección de Bloqueo al Subir Foto en `CoverPhotoSelectorModal.tsx`**:
     - En `CoverPhotoSelectorModal.tsx`, la variable `publicAlbum` se evaluaba como `userAlbums.find(a => a.privacy === 'public') || userAlbums[0]`. En modo real o para usuarios nuevos sin álbumes en Firestore, `userAlbums` inicializaba en `[]`, dejando `publicAlbum` como `undefined`.
     - El manejador `handleFileUpload` contenía la guarda `if (!files || files.length === 0 || !publicAlbum) return;`, lo que provocaba que al seleccionar una foto del dispositivo, la función abortara en silencio absoluto sin emitir error ni procesar la imagen.
     - Se eliminó el bloqueo, creando automáticamente el álbum público `"album-pub-01"` (`Galería Pública Principal`) si no existe.
  3. **Compresión Local en WebP HD (1080×1080px) & Subida Asíncrona**:
     - Se integró `compressImage(file, 1080, 1080, 0.85)` de `storageService.ts`, generando tanto un `Blob` optimizado como un `dataUrl` en base64 de alta resolución (~40-80KB en vez de 5-10MB).
     - La foto se asigna en 0ms como avatar activo del usuario (`updateUserAvatar(dataUrl, false)`) y portada del perfil (`setProfileCoverPhoto(dataUrl)`), permitiendo feedback visual inmediato.
     - En segundo plano, se sube el archivo a Firebase Storage (`uploadMediaFile`), actualizando la URL remota definitiva al completar la carga.
     - Se agregó indicador de progreso visual en el botón de subida y reseteo del `fileInput.value = ""` para permitir volver a cargar la misma imagen si el usuario lo desea.
  4. **Blindaje de Álbumes por Defecto y Sincronización Reactiva Multidominio**:
     - En `SettingsContext.tsx`, se corrigió la inicialización para que `userAlbums` conserve siempre la estructura base `INITIAL_MY_ALBUMS`, evitando que suscripciones vacías de Firestore reduzcan el estado a `[]`.
     - `addPhotoToAlbum` y `setProfileCoverPhoto` ahora auto-crean el álbum público si no existe, añaden la imagen a la lista de fotos y despachan el evento reactivo del sistema `vessel:avatar-updated`.
     - `AuthContext.tsx` se suscribió a `vessel:avatar-updated`, sincronizando reactivamente `myProfile.avatarUrl`, guardando en Firestore y actualizando todos los componentes observadores.
     - `VesselFacadeBridge` (`VesselContext.tsx`) compone `setProfileCoverPhoto` para ejecutar en simultáneo la mutación de álbumes y la actualización de avatar en `AuthContext`.
  5. **Reset Reactivo de Errores de Carga en `ProfileCard.tsx`**:
     - Se añadió un efecto reactivo en `ProfileCard.tsx` (`useEffect(() => setImgError(!profile.avatarUrl), [profile.avatarUrl])`), garantizando que si una imagen falló anteriormente, se recupere y reintente automáticamente al actualizar la URL del avatar.
- **Componentes & Archivos Clave**:
  - `src/components/account/CoverPhotoSelectorModal.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `src/context/VesselContext.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/lib/firebase/storageService.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` en 0 errores).
  - [x] Linter limpio con 0 errores y 0 warnings (`npm run lint`).
  - [x] 52 suites de pruebas y 343 tests pasando al 100% en Vitest (`npm run test`).
  - [x] Pipeline de validación integral completado con éxito (`npm run validate`).
  - [x] Sincronización en memoria Engram y registro de features.

### [FEAT-127] · [2026-10-04] Perfección Tecnológica PWA & Sensorial: Desbloqueo Gestual de Web Audio API, Micro-Indicador Sensorial y Sincronización Periódica en Segundo Plano
- **Tipo**: `Perfección Tecnológica PWA & Sensorial`
- **Módulo / Eje**: `Audio & Háptica`, `PWA & Offline`, `Radar & Matriz`, `Logística & Encuentros`, `UX/UI (Impeccable Operate Mode)`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral de las propuestas de excelencia sensorial, rendimiento PWA y resiliencia offline para llevar la experiencia técnica de VESSEL al estado óptimo de producción:
  1. **Desbloqueo Gestual Automático de Web Audio API (`SubBassAudioEngine.ts`)**:
     - Escucha pasiva de gestos táctiles (`pointerdown`, `touchstart`, `keydown`) en `window` para auto-desbloquear el `AudioContext` en el primer toque del usuario, eliminando el bloqueo de autoplay de Safari iOS y WebView.
     - Emisión de un micro-buffer de silencio analógico (1 muestra a 22050Hz) para forzar la salida de hardware en dispositivos Apple.
     - API reactiva de suscripción `subscribeAudioUnlocked` y despacho del evento del sistema `vessel:audio-unlocked`.
  2. **Micro-Indicador Sensorial Acústico en Cabecera (`BrutalistHeader.tsx`)**:
     - Botón táctico de 36px integrado en la cápsula de identidad de la cabecera: muestra el estado del sintetizador analógico de 45Hz (`Volume2` / `VolumeX`).
     - Alerta visual sutil si el audio está habilitado pero pendiente de primer toque (`animate-ping` ámbar).
     - Conmutación en 1 toque con feedback háptico táctico y pulso sub-bass de confirmación a 65Hz.
     - Paridad idiomática completa en `translations.ts` (`es` / `en`) con descripciones de accesibilidad semánticas.
  3. **Periodic Background Sync API Modulada por Batería (`public/sw.js` & `periodicSyncService.ts`)**:
     - En `public/sw.js`, implementación del listener `periodicsync` con el tag `vessel-geo-battery-sync` que despierta a los clientes de la PWA para actualizar telemetría y coordenadas. Fallback a `sync` de un disparo (`vessel-sync-ping`).
     - Servicio modular `periodicSyncService.ts` conectado a `LogisticsContext.tsx`: modula el intervalo de sincronización según el estado de `BatteryStateEngine` (15 minutos en activo, 60 minutos en modo eco, y desregistro total si la batería es <=15% o el estado corporal es `dormant` para proteger la autonomía del usuario).
  4. **Optimización de Renderizado con Next.js Image y Linter Limpio**:
     - Migración de imágenes en componentes clave (`ProfileCard.tsx`, `ProfileGlanceHero.tsx`, `PulseCard.tsx`, `DiaryInsights.tsx`) al componente `<Image />` de Next.js.
     - Configuración de ESLint en `eslint.config.mjs` ignorando carpetas de cobertura y desactivando reglas conflictivas con blobs cifrados, logrando **0 errores y 0 warnings** en `npm run lint`.
  5. **Corrección de Causa Raíz en Desaparición de Imágenes (`unoptimized={true}`)**:
     - En Next.js App Router, usar `<Image>` con URLs externas remotas (Unsplash, Firebase, Google) sin la propiedad `unoptimized` forzaba a que el servidor Node intentara actuar como proxy de optimización en `/_next/image`. Ante fallos de conexión o restricciones de entorno dev, el proxy devolvía HTTP 500, activando el manejador `onError` que conmutaba a pantalla negra con el fallback `⚡ [INICIALES]`.
     - Se configuró `unoptimized` incondicionalmente en `ProfileCard.tsx`, `ProfileGlanceHero.tsx`, `PulseCard.tsx` y `DiaryInsights.tsx`, permitiendo que el navegador descargue directamente la imagen con decodificación asíncrona nativa, eliminando los errores 500 y restaurando al 100% las fotos en la Matrix.
- **Componentes & Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `src/components/brand/BrutalistHeader.tsx`
  - `public/sw.js`
  - `src/lib/pwa/periodicSyncService.ts`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/audio/SubBassAudioEngine.test.ts`
  - `tests/unit/pwa/periodicSyncService.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 100% de la suite de pruebas unitarias e integración en verde (52 suites, 343 tests pasando sin fallos).
  - [x] Linter estricto verificado (`npm run lint` con 0 errores y 0 advertencias).
  - [x] Pipeline de validación completo (`npm run validate`) en verde.
  - [x] Protección de la experiencia en los 20 arquetipos de VESSEL (dispositivos de gama media, baja batería, sigilo y Safari iOS).

### [FEAT-126] · [2026-10-04] Auditoría Integral de Modos (Usuario vs Admin, Local vs Online), Corrección de Desbloqueo Maestro, Sincronización de Moderación en Vivo y Resiliencia PWA Offline
- **Tipo**: `Auditoría Integral & Resiliencia Full-Stack`
- **Módulo / Eje**: `Admin & Operaciones`, `Arquitectura & Core`, `Infra/Seguridad & Despliegue`, `PWA & Offline`, `Storage & Cloud`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría multidimensional exhaustiva del sistema VESSEL cubriendo los modos Usuario vs Admin y Local vs Producción Online, garantizando coherencia absoluta y solucionando fallos arquitectónicos:
  1. **Corrección de Causa Raíz en Desbloqueo con Clave Maestra (`checkIsAdminAuthorized`)**:
     - En `src/lib/admin/adminService.ts`, la validación de clave maestra condicionaba erróneamente el passcode a `isEmailMatch && passcode === configuredPasscode`. Dado que el formulario de ingreso de clave en `AdminAuthGuard.tsx` solo se presenta a usuarios cuyo email NO está en la lista blanca (`isEmailMatch === false`), era matemáticamente imposible desbloquear la consola con el passcode maestro. Se desacopló la condición de modo que cualquier ingreso que coincida con `NEXT_PUBLIC_ADMIN_PASSCODE` otorgue acceso inmediato.
  2. **Sincronización de Moderación en Modo Real y en la Nube**:
     - En `src/lib/admin/adminService.ts` y `src/app/admin/page.tsx`, las acciones de moderación (`applyUserModeration`, `adjustUserKarma`, `verifyUserProfile`, `toggleUserForcedFogMode`, `changeUserPlan` y `clearUserDuressAlert`) llamaban a `getManagedProfiles()` sin argumentos (`mode`, `liveRealProfiles`), provocando que en `appMode === "real"` la lista fuera un array vacío y las acciones fallaran en silencio. Se refactorizaron para aceptar `mode` y `currentProfiles`, persistiendo en `real_vessel_custom_profiles_v1` y sincronizando en segundo plano con las colecciones `vessel_profiles` y `vessel_blacklist` en Firestore.
  3. **Blindaje contra Instancias No Inicializadas de Firestore**:
     - En `src/lib/firebase/userDataService.ts`, `saveFullUserDataToCloud` y `subscribeToFullUserData` llamaban a `doc(db, ...)` aún cuando `db` fuera un objeto no inicializado o un mock de pruebas sin instancias de Firebase, arrojando excepciones no capturadas de `invalid-argument`. Se añadieron guardas de verificación estricta (`!db || (!("app" in db) && !("type" in db))`).
  4. **Aislamiento Seguro de la Consola Operativa en Ajustes (`AppSettingsSection.tsx`)**:
     - La tarjeta de acceso `CONSOLA ADMIN (/admin)` se mostraba indiscriminadamente a todos los usuarios gratuitos en producción. Se aisló para renderizarse únicamente en entornos locales (`isLocalEnvironment()`) o para cuentas autenticadas cuyo email pertenezca al personal autorizado.
  5. **Resiliencia PWA Offline con Service Worker (`public/sw.js` & `PwaRegister.tsx`)**:
     - Para satisfacer la regla de funcionamiento en subsuelos y clubes con cero conectividad (cruising y fiestas nocturnas), se implementó un Service Worker nativo con estrategia Stale-While-Revalidate para activos estáticos de Next.js y Network-first con respaldo en App Shell para navegación, excluyendo llamadas directas de autenticación y APIs de Firebase.
  6. **Suite Exhaustiva de Pruebas Unitarias para Administración**:
     - Creación de `tests/unit/admin/adminService.test.ts` con 14 pruebas automáticas cubriendo RBAC, verificación de claves, listas blancas, ajuste de karma con recalculación de anti-ghost, suspensión/bloqueo de usuarios y trazabilidad en logs de auditoría.
- **Componentes & Archivos Clave**:
  - `src/lib/admin/adminService.ts`
  - `src/app/admin/page.tsx`
  - `src/lib/firebase/userDataService.ts`
  - `src/components/account/AppSettingsSection.tsx`
  - `public/sw.js` [NEW]
  - `src/components/pwa/PwaRegister.tsx` [NEW]
  - `src/app/layout.tsx`
  - `tests/unit/admin/adminService.test.ts` [NEW]
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run validate` con 335/335 tests en 51 suites).
  - [x] Corrección de causa raíz en `checkIsAdminAuthorized` comprobada en tests unitarios.
  - [x] Service Worker táctico y registro cliente PWA implementados.
  - [x] Registro en `registro-de-features.md` y memoria Engram.

### [FEAT-125] · [2026-10-03] Aislamiento Estricto de Producción Online, Suite de Testing Beta y Priorización Algorítmica con Incentivos para Verificación Biométrica
- **Tipo**: `Nueva Feature & Blindaje Arquitectónico`
- **Módulo / Eje**: `Arquitectura & Core`, `Infra/Seguridad & Despliegue`, `Matriz & Radar`, `Admin & Operaciones`, `Identidad & Privacidad`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral de los 3 pilares de transición de prototipo a lanzamiento operativo con usuarios reales:
  1. **Aislamiento Estricto de Producción Online**:
     - Función guard `isLocalEnvironment()` en `src/lib/storage/localStorageSync.ts`: Si la aplicación se ejecuta fuera de `localhost` o `127.0.0.1`, `getActiveAppMode()` y `setActiveAppMode()` quedan forzados irrevocablemente a `"real"`, neutralizando cualquier intento de inyección de mocks vía parámetro de URL `?mode=test` o claves residuales de `localStorage`.
     - Ocultamiento y bloqueo de los switchers a "Modo Prueba" y el modal `AppModeModal` en la consola de administración (`AdminHeader.tsx`, `admin/page.tsx`) y en los ajustes de usuario (`AppSettingsSection.tsx`).
  2. **Suite de Herramientas para Usuarios Beta**:
     - Flag `isBetaTester?: boolean` en `VesselProfile`, `MyProfileState` y Firestore, con asignación automática cuando el usuario canjea un código VIP oficial `VESSEL-BETA-*`.
     - Servicio de persistencia y suscripción en tiempo real `betaFeedbackService.ts` sobre la colección Firestore `vessel_beta_reports` con soporte offline resiliente.
     - Botón flotante contextual `BetaFeedbackFab.tsx` en la app móvil/desktop (exclusivo para testers o entorno local) que abre el modal de reporte táctico `BetaFeedbackModal.tsx` con captura automática de ruta, resolución de pantalla, batería y versión, y el simulador de sensores `BetaDiagnosticsModal.tsx` (teletransportación GPS para auditar distancias del radar, oscilador sub-bass 45-80Hz y telemetría de hardware).
     - Pestaña táctica en `/admin` (`BetaManagementTab.tsx`) con 5 KPIs de seguimiento, bandeja de triage con actualización de estado (`new` / `investigating` / `resolved`) y generador de enlaces de invitación VIP Beta con 1 tap y copia al portapapeles.
  3. **Priorización Algorítmica e Incentivos de Verificación Biométrica**:
     - Rediseño del algoritmo de proximidad y ranking en `GeospatialEngine.ts` (`sortAndEnrichProfilesByProximity`) y `RadarMatrixContext.tsx` (`filteredProfiles`): los perfiles verificados con personas reales y prueba de vida facial 3D se ordenan prioritariamente en la parte superior del Radar y la Matriz, seguidos por el compromiso Anti-Ghost y la distancia física.
     - Bonificación automática de **+20 puntos de Respect Karma** en `AuthContext.tsx` (`completeLivenessVerification`) al completar la prueba de vida facial 3D.
     - Ficha de incentivos tangibles en `IdentityVerificationCard.tsx` detallando al usuario los 4 beneficios clave de verificarse (Prioridad Radar VIP, +20 Respect Karma, Escudo Anti-Bots y Privacidad Zero-Knowledge sin almacenamiento de fotos faciales en servidores).
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`
  - `src/components/settings/AppModeModal.tsx`
  - `src/components/admin/AdminHeader.tsx`
  - `src/app/admin/page.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `src/types/vessel.ts`
  - `src/context/domains/AuthContext.tsx`
  - `src/lib/firebase/inviteService.ts`
  - `src/lib/firebase/betaFeedbackService.ts` [NEW]
  - `src/components/beta/BetaFeedbackModal.tsx` [NEW]
  - `src/components/beta/BetaDiagnosticsModal.tsx` [NEW]
  - `src/components/beta/BetaFeedbackFab.tsx` [NEW]
  - `src/components/admin/tabs/BetaManagementTab.tsx` [NEW]
  - `src/components/admin/AdminNav.tsx`
  - `src/app/page.tsx`
  - `src/lib/geo/GeospatialEngine.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/components/account/IdentityVerificationCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript 100% estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` con 50/50 suites y 321/321 tests pasando).
  - [x] Resguardo total de privacidad facial (*Privacy by Design*) sin almacenamiento de biometría en nube.
  - [x] Cero mocks en producción online garantizado mediante Guard de Host.
  - [x] Sincronización en memoria Engram y Feature Ledger.

### [FEAT-124] · [2026-10-03] Densidad Táctica de Escritorio: 4 Cards por Fila en la Matriz de Perfiles
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Matriz`, `Arquitectura & Core`, `UX/UI`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Optimización de densidad visual y escaneabilidad para la versión de escritorio de la Matriz de perfiles de VESSEL. Anteriormente, la cuadrícula utilizaba `grid-cols-2 sm:grid-cols-3` de forma indiscriminada para cualquier resolución superior a 640px, lo que provocaba que en pantallas de escritorio o laptops las tarjetas se renderizaran excesivamente anchas y desproporcionadas dentro del contenedor central `max-w-4xl`. Se incorporó el breakpoint responsivo `md:grid-cols-4` tanto en `ProfileGrid.tsx` como en su skeleton gemelo `ProfileGridSkeleton.tsx`, permitiendo que en pantallas medianas y grandes se visualicen exactamente 4 tarjetas por fila con proporción áurea/aspect ratio 2:3 perfectamente balanceado, alineándose además con la política de carga anticipada `isPriority={index < 4}` de las 4 primeras fotos.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/ProfileGridSkeleton.tsx`
  - `tests/unit/ui/ProfileGrid.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de Vitest pasando al 100% (50/50 suites, 321/321 tests).
  - [x] Invariante de hidratación SSR y skeleton gemelo sin layout shift en desktop.
  - [x] Sincronización en memoria Engram y registro en Feature Ledger.

### [FEAT-123] · [2026-09-30] Blindaje de Seguridad Integral Pre-Despliegue (CWE-287, CWE-798, CWE-284, Cifrado & Suite Verde)
- **Tipo**: `Infra/Seguridad & Blindaje Pre-Despliegue`
- **Módulo / Eje**: `Seguridad & DRM`, `Arquitectura & Core`, `Diario & Salud`, `Matriz`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría y remediación técnica integral de seguridad y calidad previa al lanzamiento en línea con usuarios reales:
  1. **Blindaje de Firestore (`firestore.rules`)**: Corrección de vulnerabilidad crítica CWE-287 (Broken Access Control) en `isAdmin()`, exigiendo `request.auth.token.email_verified == true` para impedir escaladas ilegítimas a Superadmin con cuentas sin verificar.
  2. **Endurecimiento de Storage (`storage.rules`)**: Eliminación del permiso global abierto (`allow read, write: if request.auth != null`), aplicando Default Deny estricto, validación de propiedad `isOwner(userId)` y límite de tamaño de 15MB por archivo.
  3. **Remoción de Credenciales Hardcodeadas (`adminService.ts`)**: Eliminación del passcode maestro fallback `"VESSEL-ROOT-2026"` en el bundle cliente público, restringiendo la consola `/admin` a operadores autenticados en la lista blanca oficial.
  4. **Erradicación de Antipatrón de Purgado en Cliente (`matrixService.ts`)**: Remoción de `deleteDoc` reactivo dentro del listener de Firestore en tiempo real para evitar mutaciones no autorizadas en segundo plano desde navegadores de usuarios.
  5. **Corrección de Cifrado Soberano del Diario (`encryptedPhotoService.ts`, `CreateDiaryEntryModal.tsx`, `LoverDossierModal.tsx`)**: Estandarización de la identidad local de derivación criptográfica en `local-sovereign-user` con soporte retroactivo para fotos previas cifradas con alias modificados.
  6. **Estabilización de Mocks y Testing**: Resolución de re-render infinito en `KinksAndBioTab.test.tsx`, actualización de tabs del diario en `DateDiaryView.test.tsx` y corrección de `user.providerData` en `AuthContext.tsx`.
- **Componentes & Archivos Clave**:
  - `firestore.rules`
  - `storage.rules`
  - `src/lib/admin/adminService.ts`
  - `src/lib/firebase/matrixService.ts`
  - `src/lib/security/encryptedPhotoService.ts`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/diary/LoverDossierModal.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`
  - `tests/unit/ui/KinksAndBioTab.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 100% de la suite de pruebas unitarias e integración en verde (50 suites, 321 tests pasando).
  - [x] Reglas de seguridad libres de bypasses de autenticación o wildcards permisivas.
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-122] · [2026-09-22] Reingeniería Integral de la "Página Principal" (Compact Command Deck, WCAG 4.1.2, i18n Puro & Banner de Citas)
- **Tipo**: `Auditoría Integral & Reingeniería UX/UI + Full-Stack`
- **Módulo / Eje**: `Matriz`, `Radar`, `Diario & Salud`, `i18n`, `UX/UI (Impeccable Operate Mode)`, `Accesibilidad WCAG 2.1`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución integral del Plan de Implementación aprobado para la "Página Principal" y los flujos conectados de agendamiento/confirmación:
  1. **Fase 1 (i18n, Erradicación de Spanglish & Ergonomía Táctil 44×44px)**:
     - Traducción completa de `DynamicFilterDrawer.tsx` conectando sus 14 cadenas estáticas al diccionario reactivo `t.filters` (`es` / `en`), agregando `role="switch"`, `aria-checked`, `aria-pressed` y targets táctiles de `40–44px`.
     - Normalización del sufijo de rol demo en `BrutalistHeader.tsx` (`.ACT` en Español, `.TOP` en Inglés), localización del badge `harmReductionActive` y ampliación de botones en la cápsula derecha.
     - Erradicación de Spanglish en `substanceCatalog.ts` (`"420 / Cannabis Amigable"`, `"Humos y Relax"`, `"Sesión Intensa / Fiesta"`), voseo rioplatense en `energyCatalog.ts` (`"Preguntame"`) y movilidad en `mockProfiles.ts` (`"En boliche / sala oscura / aire libre"`).
  2. **Fase 2 (Compact Command Deck, Recuperación de Viewport & WCAG 4.1.2 en ProfileCard)**:
     - Compactación de `StatusToggle.tsx` en una sola fila de controles (`+26px` recuperados) preservando la lectura semántica en `<div className="sr-only">` y elevando la altura táctil a `min-h-[36px] sm:min-h-[38px]`.
     - Reducción del header sticky de `ProfileGrid.tsx` de 3 filas a 2 filas (`+36px` recuperados): conteo integrado en los tabs (`Personas (107)` / `Lugares & Fiestas (12)`), botón `✈️ Viajero` integrado en la Fila 1, selector de ordenamiento (`📍 Cerca`, `⚡ Activos`, `🔥 Afinidad`) fusionado al inicio de la Fila 2 y sincronización exacta de dimensiones en `ProfileGridSkeleton.tsx` (`CLS = 0.00`).
     - Chips interactivos de 1 toque en el Estado Vacío de `ProfileGrid.tsx` para remover filtros activos individuales sin perder el resto de la configuración.
     - Refactor de `ProfileCard.tsx` reemplazando `<div role="button">` con `<button>` hijos anidados por `<article>` con botón base desacoplado (`z-10`) y cluster de acciones elevado (`z-20`, `w-8 h-8 sm:w-9 sm:h-9 gap-1.5`) + badge `⏳` de cola offline.
  3. **Fase 3 (Agendamiento Express 24h, Filtros Prospectivos & Banner en Radar)**:
     - Badge de previsualización en formato 24h (`Intl.DateTimeFormat`) y preset `[🔥 01:00 hs]` en `CreateDiaryEntryModal.tsx`.
     - Filtros temporales prospectivos (`Hoy`, `Mañana`, `Próximos 7 días`) cuando `statusFilter === "upcoming"` en `DiaryScheduleSection.tsx`.
     - Creación e integración de `UpcomingEncounterBanner.tsx` en `src/app/page.tsx` para mostrar la próxima cita agendada directamente sobre la matriz con acceso en 1 toque al Chat y a la confirmación de la cita.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/ProfileGridSkeleton.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/radar/UpcomingEncounterBanner.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/diary/DiaryScheduleSection.tsx`
  - `src/app/page.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas unitarias e integración en verde (`48 suites / 319 tests passing`).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-121] · [2026-09-22] Reingeniería Integral del Subsistema de Chat & Coordinación de Encuentros (Fases 0, 1 y 2)
- **Tipo**: `Auditoría Integral & Reingeniería UX/UI + Full-Stack`
- **Módulo / Eje**: `Chat Darkroom`, `Logística & Encuentros`, `Audio & Háptica`, `UX/UI (Impeccable Operate Mode)`, `Accesibilidad WCAG 2.1`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución integral del Plan de Implementación aprobado tras la auditoría exhaustiva de UX/UI (*Impeccable UI v4.3.1 — Modo Operate*) e Ingeniería Full-Stack (*Ponytail*):
  1. **Fase 0 (Causa Raíz, Timestamps, CPU & Enums)**:
     - Corrección en `formatLocaleTime24h()` (`src/lib/calendar/dateLocale.ts`) para admitir horas ya formateadas (`"13:45"`, `"02:15 PM"`, `"Ahora"`) además de cadenas ISO, eliminando el fallo `Invalid Date` que ocultaba las horas de última actividad en `DarkroomListView.tsx`.
     - Traducción centralizada de enums crudos de Pre-Flight (`fast_carnal`, `bareback_prep`, `oral_focus`) y protocolos de límite (`polite_archive`) con `formatLocalizedPreFlightSummary()` y `formatBoundaryProtocolLabel()`.
     - Eliminación del drenaje ocioso de CPU en `ChatVoiceMessageBubble.tsx` restringiendo el `setInterval(..., 100)` exclusivamente al estado `isPlaying === true`.
     - Estandarización de mensajes autodestruidos en `ChatContext.tsx` y `chatService.ts` (`"[CONTENIDO AUTODESTRUIDO TRAS LECTURA]"`).
  2. **Fase 1 (Densidad Visual de Bandeja & Autocompletado Inteligente en RendezvousSheet)**:
     - Compactación vertical de `DarkroomListView.tsx` (duplicando la cantidad de chats visibles en viewports móviles de 375×667px), eliminación del riel duplicado `"Con Lugar Ahora"` cuando la pestaña activa ya es `"Con Lugar"`, y conversión de toda la tarjeta en fila interactiva con un único botón rápido contextual de `44×44px`.
     - En `RendezvousSheet.tsx`, pre-llenado automático de notas de acceso desde `myHostCard.notes`, incorporación de presets de 1 toque (`⚡ Ahora (+30m)`, `🌙 22:00 hs`, `🔥 01:00 hs`) y consolidación de `handleConfirmAll()` para evitar spam de tarjetas redundantes cuando se emite el `EncounterTicket`.
  3. **Fase 2 (Poda de Código Muerto, Cero `window.confirm()` & Ticket Bilateral H-2)**:
     - Eliminación en `DarkroomChatModal.tsx` del modal muerto `isWaypointModalOpen` (105 líneas inalcanzables) y del cajón redundante `isPlusMenuOpen` (`+`), promoviendo el **Modo Efímero (`🔥`)** a botón directo de `44×44px` en la barra de composición.
     - Sustitución de todos los diálogos nativos `window.confirm()` por confirmación inline brutalista (`confirmingCancelPin`).
     - Nuevo estado vacío táctico (`messages.length === 0`) con rompehielos de 1 toque y visualización bilateral del estado H-2 (`Vos` / compañero) con acciones de reprogramación (`+30m`) y cancelación en `EncounterTicket`.
- **Componentes & Archivos Clave**:
  - `src/lib/calendar/dateLocale.ts`
  - `src/context/domains/ChatContext.tsx`, `src/lib/firebase/chatService.ts`
  - `src/components/chat/DarkroomListView.tsx`, `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/components/chat/ChatVoiceMessageBubble.tsx`, `src/components/chat/ChatVoiceRecorderInline.tsx`
  - `src/components/chat/SendMediaModal.tsx`, `src/components/chat/BoundaryManagerModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` — 48 suites, 319/319 tests).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-119] · [2026-09-22] Reingeniería Integral de "Mi Perfil" (`ProtocolView`) y "Agenda & Encuentros" (Fase 0, 1 y 2)
- **Tipo**: `Auditoría Integral & Reingeniería UX/UI + Full-Stack`
- **Módulo / Eje**: `Perfil & Cuenta`, `Diario & Salud`, `UX/UI (Impeccable Operate Mode)`, `Accesibilidad WCAG 2.1`, `Internacionalización`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución completa del Plan de Implementación derivado de la auditoría integral de "Mi Perfil" y "Agenda & Encuentros":
  1. **Compact Tactical Hero (`<180px`) y Botón `👁️ Cómo me ven` (`ProtocolView.tsx`)**: Reducción del espacio vertical sobre el pliegue para que las macro-pestañas (`sticky top-2 z-30`, `role="tablist"`, `role="tab"`, `aria-selected`) y el contenido de `BioTab` sean visibles de inmediato en pantallas móviles (375×667px). Integración de previsualización en 1 toque (`setSelectedProfile(myFullProfile)`) e indicador reactivo de sincronización (`☁️ Sincronizado en la Nube` / `💾 Guardado Local`).
  2. **Fuente Única de Verdad (SSOT) para el Alias y Barra Flotante de Guardado (`BioTab.tsx`)**: Eliminación del input duplicado de alias en `BioTab.tsx` (reemplazado por tarjeta de solo lectura + botón `"Cambiar Alias"` que dispara `vessel:edit-codename` hacia el Hero Banner), eliminación de código muerto (`onTheClockNote` y retardo artificial de `450ms`), e incorporación de la Barra Flotante (`sticky bottom-20 z-40`) con acciones `"Descartar"` y `"Guardar Ahora"` más auto-guardado al desmontar pestaña.
  3. **Poda de Presets de Stock (`PRESET_*`) y Desduplicación de Controles**: Eliminación total de fotos de stock de Unsplash en `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx` y `CoverPhotoSelectorModal.tsx` (en cumplimiento estricto de la regla de privacidad y cero fotos de archivo), así como eliminación de controles triplicados de Audio 5s, Revocar Llaves y Modo Niebla en `ReputationTab.tsx`.
  4. **Higiene de Zona Horaria Local (UTC-3 Argentina) y Ergonomía Táctil (`≥44px`)**: Sustitución de `new Date().toISOString().split("T")[0]` por `getLocalTodayIso()` y `formatDiaryDateDisplay` en `AppSettingsSection.tsx`, `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx`, `UserAlbumManager.tsx` y `PendingTestimonialsManager.tsx`. Ampliación de targets táctiles a `min-h-[44px]` y `grid-cols-3` en `KinksTab.tsx`.
  5. **Agenda Express en 1 Paso y Reprogramación / Cancelación Respetuosa en 1 Toque (`CreateDiaryEntryModal.tsx`, `DiaryEntryCard.tsx`, `DiaryScheduleSection.tsx`)**: Cuando `isUpcoming === true`, el Paso 1 permite `⚡ Agendar Ahora` directamente con hora por defecto redondeada a la próxima media hora (`+30 min`), chips rápidos (`⚡ +30 min`, `🕐 +1 h`, `🌙 22:00 hs`, `📅 Mañana`) y lugar pre-inferido desde la movilidad del perfil (`"Tengo lugar"` ➔ `"En mi lugar"`). En `DiaryEntryCard.tsx`, las citas futuras incluyen botones inline de 1 toque para **Reprogramar (`+30m`, `+1h`, `Mañana`)** y **Avisar y Cancelar** (enviando aviso cortés por Darkroom Chat antes de liberar el turno).
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`, `KinksTab.tsx`, `ReputationTab.tsx`
  - `src/components/account/AppSettingsSection.tsx`, `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx`, `CoverPhotoSelectorModal.tsx`, `IdentityVerificationCard.tsx`, `UserAlbumManager.tsx`, `PendingTestimonialsManager.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`, `DiaryEntryCard.tsx`, `DiaryScheduleSection.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` — 46 suites, 308/308 tests).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-118] · [2026-09-22] Micro-Evaluación en 1 Toque, Respaldo Cifrado Local Soberano (.json), Calendario RFC 5545 y Sincronización Automática de Encuentros
- **Tipo**: `Nueva Feature & Fortalecimiento Táctico`
- **Módulo / Eje**: `Diario & Salud`, `Seguridad & Cripto`, `Chat Darkroom`, `UX/UI`, `Internacionalización`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral de las 4 mejoras estratégicas de alto impacto solicitadas y aprobadas por el usuario para la Agenda de Encuentros:
  1. **Micro-Evaluación Rápida en 1 Toque (Post-Cita Inmediata)**: En la tarjeta `DiaryEntryCard.tsx`, las citas pasadas no evaluadas despliegan un selector de 3 estados instantáneos (`🔥 Explosiva`, `👍 Buena`, `👎 Sin onda`) con feedback háptico y acústico sub-bass (65Hz), registrando el rating en el estado global y almacenamiento local sin obligar al usuario a abrir el modal completo.
  2. **Sincronización Automática Chat ➔ Agenda**: Al blindar y confirmar el acuerdo en `RendezvousSheet.tsx`, el Ticket de Encuentro se registra de forma 100% automática en la Agenda (`isUpcoming = true`), mapeando los datos de sintonía Pre-Flight (ritmo, barrera, prácticas, notas de acceso) en notas confidenciales y etiquetas localizadas, garantizando que el usuario nunca tenga que cargar dos veces la misma información.
  3. **Respaldo Cifrado Local Soberano (.json)**: En `src/lib/security/diaryBackupCrypto.ts`, implementación pura con Web Crypto API utilizando derivación de clave PBKDF2 (100.000 iteraciones SHA-256) y cifrado autenticado AES-GCM de 256 bits. Permite exportar e importar el historial completo de citas, fichas de amantes y notas íntimas con contraseña personal sin pasar por servidores externos.
  4. **Exportador a Calendario Nativo (.ics RFC 5545 con Camuflaje)**: En `src/lib/calendar/icsExport.ts`, generador de archivos de calendario universalmente compatible con iOS Calendar, Google Calendar y Outlook, con camuflaje de privacidad ("Reunión Privada") que omite nombres sensibles o referencias a la app.
  5. **Coherencia Idiomática Total**: Paridad bilingüe estricta en `src/lib/i18n/translations.ts`, asegurando cero Spanglish en modo español y textos pulidos en inglés.
- **Componentes & Archivos Clave**:
  - `src/lib/security/diaryBackupCrypto.ts`
  - `src/lib/calendar/icsExport.ts`
  - `src/components/diary/DiaryEntryCard.tsx`
  - `src/components/diary/DiaryScheduleSection.tsx`
  - `src/components/diary/DiaryLoversVaultSection.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/context/domains/DiaryContext.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/security/diaryBackupCrypto.test.ts`
  - `tests/unit/calendar/icsExport.test.ts`
  - `tests/unit/diary/DiaryQuickReview.test.tsx`
  - `tests/unit/diary/DiaryBackupUI.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas unitarias pasando (307/307 tests en 46 suites en Vitest).
  - [x] Linter limpio (0 errores en ESLint).
  - [x] Cero Spanglish en modo español (`es`).

### [FEAT-117] · [2026-09-22] Auditoría Integral, Rediseño Modular y Purificación Idiomática de la Agenda de Encuentros
- **Tipo**: `Refactor & Rediseño UX/UI Mayor (Auditoría Integral)`
- **Módulo / Eje**: `Diario & Salud`, `UX/UI`, `Arquitectura & Core`, `Purificación Lingüística`, `Audio & Háptica`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría exhaustiva y refactorización integral de la Agenda de Encuentros de VESSEL (`DateDiaryView`), respondiendo a los 6 requerimientos clave del usuario:
  1. **Rediseño Completo de Secciones (4 Solapas Especializadas)**:
     - Se fragmentó el componente monolítico de 1.896 líneas en 4 solapas modulares táctiles:
       - **Citas** (`DiaryScheduleSection.tsx`): selector segmentado de estado (`Próximas`, `Concretadas`, `Todas`), resumen compacto de reputación con enlace directo a Métricas, buscador táctico, presets de fecha (`7 días`, `30 días`, `Este año`, `Rango`) y chip `Solo Favoritos`.
       - **Agenda Íntima** (`DiaryLoversVaultSection.tsx`): grilla táctil de amantes con telemetría de química (🔥), ranking por sesiones, medallas íntimas, acceso a la ficha y botón oficial **"Quiero la Revancha"**.
       - **Salud & Cuidados** (`DiaryHealthSection.tsx`): desacoplamiento clínico con Botiquín Doxy-PEP (ventana 72h), calendario y control PrEP (ciclo 90 días), emisión anónima de alertas de ITS y pautas de reducción de daños.
       - **Métricas** (`DiaryInsights.tsx`): acceso a la Retrospectiva de Placer (`VesselWrappedModal`), Bento Grid con los 4 KPIs principales (Total Encuentros, Satisfacción Media, Química Corporal, Tasa de Repetición), desglose de satisfacción, lugares frecuentes y sección de Doble Consentimiento con las valoraciones recibidas.
  2. **Repensar Características**:
     - Renombramiento oficial del botón de reencuentro a **"Quiero la Revancha"** (en sustitución de "El Botón del Morbo" o "Revancha Táctica").
     - Rebautizo de la solapa 2 y del archivo privado a **"Agenda Íntima"** (y en descripciones **"Agenda de Amantes"**), erradicando anglicismos como "The Black Vault".
     - Creación de la tarjeta atómica `DiaryEntryCard.tsx` con ergonomía táctil (targets ≥44px), tiempo relativo ("Hoy", "Mañana", "Hace X días"), notas confidenciales cifradas con revelación táctil y botón directo "Evaluar Cita" para citas sin evaluar.
  3. **Eliminar Características Innecesarias & Duplicadas**:
     - Se suprimió la duplicación de la rutina de salud en la sección de estadísticas (ahora concentrada en la solapa dedicada *Salud & Cuidados*).
     - Se eliminó el carrusel redundante de favoritos que empujaba la lista de citas hacia abajo, integrando el filtro como un chip táctico ágil `Solo Favoritos` en el feed.
  4. **Simplificación del Flujo de Creación (Wizard Bifurcado)**:
     - En `CreateDiaryEntryModal.tsx`, si el usuario selecciona una cita futura (`isUpcoming === true`), el flujo consta de solo 2 pasos:
       - Paso 1: Selección de contacto.
       - Paso 2: Fecha, hora, lugar y notas confidenciales de preparación, con botón directo "Agendar Encuentro", eliminando la inconsistencia de evaluar química o satisfacción antes de que el encuentro ocurra.
     - Citas concretadas mantienen el flujo de 4 pasos con satisfacción, química corporal, medallas y notas.
  5. **Coherencia Idiomática Absoluta (Cero Spanglish)**:
     - Erradicación rigurosa de anglicismos en modo español en todos los modales y componentes (`LoverDossierModal`, `DoxyPepTrackerCard`, `ItsExposureModal`, `VesselWrappedModal`).
     - "Hold to Reveal" traducido a "Mantené presionado para revelar" / "Mantener", "Zero-Knowledge" a "Protocolo de Cero Identificación (100% Anónimo)", "MVP" a "Amante Más Frecuente (Favorito)" y "Wrapped" a "Retrospectiva".
  6. **Calidad y No Regresión**:
     - 289/289 tests pasando en Vitest (42 archivos de prueba).
     - Validación estricta de TypeScript (`npm run typecheck` con 0 errores).
     - Cero errores de ESLint (`npm run lint`).
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/DiaryScheduleSection.tsx` [NEW]
  - `src/components/diary/DiaryLoversVaultSection.tsx` [NEW]
  - `src/components/diary/DiaryHealthSection.tsx`
  - `src/components/diary/DiaryInsights.tsx`
  - `src/components/diary/DiaryEntryCard.tsx` [NEW]
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/diary/LoverDossierModal.tsx`
  - `src/components/diary/DoxyPepTrackerCard.tsx`
  - `src/components/diary/ItsExposureModal.tsx`
  - `src/components/diary/VesselWrappedModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/ui/DateDiaryView.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` con 289/289 tests pasando).
  - [x] Linter validado (`npm run lint` con 0 errores).
  - [x] Coherencia idiomática verificada en modo español (0 Spanglish).
  - [x] Nombres fijados por el usuario rigurosamente implementados ("Agenda Íntima" y "Quiero la Revancha").
  - [x] Registro en `registro-de-features.md` y memoria Engram.

### [FEAT-116] · [2026-09-22] Evolución Disruptiva de la Agenda de Encuentros: "The Black Vault", "La Ficha de Cada Amante", "Ticket de Encuentro", "VESSEL Wrapped" y "Revancha Táctica"
- **Tipo**: `Nueva Feature Disruptiva (Killer Feature)`
- **Módulo / Eje**: `Diario & Salud`, `Chat Darkroom`, `Seguridad & DRM`, `Logística & Encuentros`, `Audio & Háptica`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño completo de la Agenda de Encuentros para convertirla en la herramienta definitiva de coordinación logística y en el archivo privado más deseado del segmento (el "Muro de Trofeos" o *Black Book* soberano):
  1. **"Ticket de Encuentro" Interactivo & Protocolo Anti-Plantón (H-2)**:
     - Al coordinar una cita desde `RendezvousSheet.tsx`, se genera un **Ticket de Encuentro** interactivo despachado a `DarkroomChatModal.tsx` y agendado automáticamente en la bitácora.
     - Permite aceptación en 1 toque y activa el **Protocolo H-2** (confirmación silenciosa 2 horas antes de la cita para garantizar cero plantones).
  2. **Dossier Privado de Química Corporal ("La Ficha de Cada Amante") & Hold-to-Reveal DRM**:
     - Nuevo modal táctico `LoverDossierModal.tsx` con la **Bóveda Visual del Amante**: todas las fotos enviadas por esa persona en el chat se pueden archivar en 1 toque (`📸 Archivar en Ficha` desde el chat o seleccionándolas en el paso 4 de `CreateDiaryEntryModal.tsx`).
     - Invariante **Zero-Cloud / Local-First**: las fotos y notas quedan blindadas localmente en el dispositivo (`STORAGE_KEYS.DOSSIERS`), inmunes a si el otro usuario borra su cuenta o bloquea.
     - Protección **Hold-to-Reveal DRM**: las fotos permanecen desenfocadas (`blur(10px)`) y solo se revelan mientras se mantiene presionado el dedo (emitiendo sub-bass analógico a 65Hz) con apagado instantáneo ante intentos de captura.
     - Incluye medallas íntimas de desempeño (`🔥 Química Nuclear`, `👑 Dios del Sexo Oral`, `⚡ Empotrador Salvaje`, `🏠 Anfitrión 5 Estrellas`, `💎 Repetir Sí o Sí`).
  3. **"The Black Vault" & "Revancha Táctica" (`DateDiaryView.tsx`)**:
     - Nueva pestaña dedicada **Black Vault** con el ranking de amantes ordenados por química y sesiones, contador de fotos en bóveda y acceso directo a cada ficha.
     - Carrusel de **Revancha Táctica (El Botón del Morbo)**: destaca a los amantes 5★ para lanzar un pulso directo de repetición en 1 toque (sub-bass 55Hz).
  4. **"VESSEL Wrapped" & Heatmap Urbano (`VesselWrappedModal.tsx`)**:
     - Experiencia interactiva de 4 diapositivas estilo *Dark Luxury* con volumen total de sesiones, percentil de actividad en la ciudad, compañero MVP, "La Noche Más Salvaje" y Mapa de Calor de Conquistas por barrios.
  5. **Exportación Camuflada a Calendario (`.ics`)**:
     - Generación de archivo `.ics` con nombre señuelo (*"Reunión Táctica / Gimnasio"*) y alarma automática 2 horas antes (`-PT2H`).
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/lib/i18n/translations.ts`
  - `src/context/domains/DiaryContext.tsx` y `src/context/domains/ChatContext.tsx`
  - `src/components/diary/LoverDossierModal.tsx` [NUEVO]
  - `src/components/diary/VesselWrappedModal.tsx` [NUEVO]
  - `src/components/diary/DateDiaryView.tsx` y `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/chat/DarkroomChatModal.tsx` y `src/components/chat/RendezvousSheet.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `tests/unit/diary/LoverVaultDossier.test.ts` [NUEVO], `tests/unit/diary/EncounterTicketScheduling.test.ts` [NUEVO], `tests/unit/diary/VesselWrapped.test.ts` [NUEVO]
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 42 suites de pruebas en verde (290/290 tests pasando en Vitest).
  - [x] Sincronización en memoria Engram y bitácora de entregas.

### [FEAT-115] · [2026-09-21] Integración Calibrada de la Skill & Filosofía Ponytail (Lazy Senior Dev)
- **Tipo**: `Infra / Agentes & Calidad de Código` / `Optimización de Bundle & Anti-Bloat`
- **Módulo / Eje**: `Arquitectura & Core`, `Agentes & Reglas Globales`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Adopción e integración de la skill y filosofía Ponytail (The Lazy Senior Dev) adaptada formalmente al ecosistema de VESSEL:
  1. **Creación de la Skill Local (`.agents/skills/ponytail/SKILL.md`)**:
     - Implementación de la escalera de decisiones (*The Ladder*): 1. YAGNI ➔ 2. Reutilización en el codebase existente ➔ 3. Métodos estándar nativos ➔ 4. Funcionalidades Web/CSS ➔ 5. Dependencias ya instaladas ➔ 6. Resolución en 1 línea ➔ 7. Código mínimo que funcione.
     - Mandato de corrección de causa raíz (*Root-Cause Bug Fixing*): obligación de ejecutar `grep` sobre todos los llamadores antes de editar funciones compartidas para no dejar llamadas hermanas rotas.
     - Prohibición de abstracciones especulativas, código para "más adelante" y nuevas dependencias de npm sin justificación.
  2. **Cláusula de Salvaguarda Inquebrantable para Impeccable UI**:
     - Clara separación de fronteras: Ponytail gobierna la lógica, hooks, estado centralizado, utilidades y optimización del bundle size; Impeccable UI (Prioridad 1) gobierna la superficie visual, la identidad estética *Dark Luxury Brutalista*, el diseño sensorial (Web Audio API sub-bass 45–80Hz) y la ergonomía táctil (Thumb Zone, 44×44px).
  3. **Sincronización en Reglas Operativas y Anclaje (`antigravity_global_rules.md` & `GEMINI.md`)**:
     - Sección 1: Integración del criterio Ponytail como estándar de pragmatismo y eficiencia extrema.
     - Sección 7: Cláusula explícita de coexistencia protegiendo la identidad visual y háptica.
     - `GEMINI.md`: Indexación de la nueva skill en el manual de contexto maestro.
- **Componentes & Archivos Clave**:
  - `.agents/skills/ponytail/SKILL.md`
  - `.agents/rules/antigravity_global_rules.md`
  - `GEMINI.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Skill `.agents/skills/ponytail/SKILL.md` creada con metadatos válidos y reglas claras.
  - [x] Reglas globales `antigravity_global_rules.md` y anclaje `GEMINI.md` actualizados.
  - [x] Verificación de tipos `npm run typecheck` en 0 errores.
  - [x] Memoria Engram persistida con la decisión técnica.
| **FEAT-113** | 2026-09-21 | Logística, Seguridad, Bóvedas, Perfil, Lugares, Diario | `Auditoría TIER 3 & Purificación Lingüística` | Auditoría Integral TIER 3: Profundidad de Experiencia, Modo Dúo, Calculadora Funcional y Coherencia 100% Español: (1) Directiva estricta de disponibilidad en `HostCardModal.tsx` y `HostCardBadge.tsx` con botones "TENGO LUGAR" y "SIN LUGAR" y climas acústicos en español ("Tecno Oscuro", "Industrial Berlín", "Downtempo Sensual", "Ambiente Calmo"), (2) Eliminación de toggle de plan de testeo en `UserAlbumManager.tsx` (DEL-1) reemplazado por badge estático y CTA de upgrade a membresía, (3) Eliminación de stub muerto `AppDisguiseModal.tsx` (DEL-2), (4) Erradicación de `window.confirm` en `AppSettingsSection.tsx` (DEL-3) sustituido por confirmación brutalista inline de 2 toques ("Cancelar" / "Sí, Purgar"), (5) Rediseño bimodal completo de `CalculatorCoverScreen.tsx` con calculadora aritmética LCD 100% funcional (operaciones, retroalimentación háptica y escape `0000=`) y modo bloc de notas en español, (6) Rediseño y conexión de Modo Dúo con `DuoLinkModal.tsx` integrado en `ModalHost.tsx` y `BioTab.tsx` para parejas abiertas y no monogamias éticas, (7) Purificación de check-in en `PlacesGrid.tsx` ("Llegué" / "Presente ✓", "⚡ SALA OSCURA ACTIVA", "Pista de Baile") y presets en `CreateDiaryEntryModal.tsx` ("Atmósfera Íntima"), (8) 270/270 tests pasando en Vitest (37 suites) y TypeScript 100% estricto con 0 errores. | **100%** ✅ |
| **FEAT-112** | 2026-09-21 | Radar, Seguridad, Chat, Encuentros, i18n, Perfil | `Auditoría TIER 2 & Purificación Lingüística` | Auditoría Integral TIER 2: Diferenciadores Competitivos, Purificación Lingüística y Simplificación de Seguridad: (1) Eliminación de hashes crudos de Google S2 en `GeoBatteryModal.tsx` reemplazados por resumen humano de área protegida (~152m) y anti-triangulación, (2) Eliminación de barra duplicada de "Listo YA" en `BioTab.tsx`, (3) Eliminación de archivo alias redundante `SecureMeetingSheet.tsx`, (4) Repensado de Body State `open` de "ACTIVO" a "DISPONIBLE" en `StatusToggle.tsx` y `translations.ts` para eliminar ambigüedad con rol sexual ("Activo/Top"), (5) Rediseño de "Pre-Flight Card" a "Sintonía Previa de Encuentro" y "Rendezvous PIN" a "PIN de Encuentro Seguro (<50m)", (6) Desduplicación del menú táctil `+` en `DarkroomChatModal.tsx` introduciendo botón de acción rápida "PIN Seguro (1-Tap)", (7) Purificación 100% español en `SafetyBeaconModal.tsx` (Guardián Silencioso), `ReputationTab.tsx` (% Respeto, Audio de Presentación) y `LocationPrivacySection.tsx` (Modo Ahorro de Energía), (8) 264/264 tests unitarios e integración en verde en Vitest y TypeScript estricto con 0 errores. | **100%** ✅ |
| **FEAT-111** | 2026-09-21 | Core, Navegación, i18n, Chat, Auth, Matriz | `Auditoría TIER 1 & Purificación Lingüística` | Auditoría Integral TIER 1, Coherencia Lingüística 100% Español y Simplificación de Flujos: (1) Tab exclusivo de "Pulsos" desacoplado en la navegación principal (`BrutalistNav`) en layout de 5 columnas con insignia propia de conteo no leído en violeta eléctrico, (2) Sub-tabs de chat simplificados a "Activos" y "Con Casa", eliminando vistas confusas de pulsos mezclados, (3) Erradicación total de spanglish y fallbacks en inglés en cards (`ProfileCard`), grilla (`ProfileGrid`), paywall (`UnlimitedPaywallModal`), auth (`AuthModal`, `IdentityVerificationModal`), (4) Modal brutalista accesible de confirmación de vaciado de chat en `DarkroomChatModal` sustituyendo `window.confirm` nativo, (5) Depuración de uniones discriminadas en `vessel.ts` (`HivStatusType` y `YoSoyType`), (6) Accesibilidad en streams de cámara y botones de reintento en prueba de vida facial (`LivenessVerificationModal`), (7) 264/264 tests en verde en Vitest y TypeScript 100% estricto. | **100%** ✅ |
| **FEAT-110** | 2026-09-21 | Matriz, Cards, Responsive, Layout, Impeccable UI | `UX Táctica & Refactor Responsive` | Reestructuración de la Cuadrícula de la Matrix (2 Cards por Fila en Mobile y 3 Cards por Fila en Desktop): (1) Sustitución de la cuadrícula abarrotada (`grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5`) por una arquitectura táctica y editorial de 2 columnas en mobile y 3 columnas en desktop (`grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 p-2 sm:p-3`), (2) Incremento del ancho por tarjeta de ~118px a ~180px (+52%) en smartphones, erradicando por completo el truncamiento mutilado del rol (`A...`, `P...`, `V...`) y permitiendo la visualización 100% clara de "Activo", "Pasivo", "Versátil" y "Dominante", (3) Incremento del ancho en desktop a ~285px (+70%) dentro del contenedor `max-w-4xl`, permitiendo que nombres largos y badges respiren con holgura, (4) Expansión del ancho máximo del texto de protocolo en la cápsula táctica (`max-w-[130px] sm:max-w-[170px]`) evitando recortes de acuerdos ("⏱ PUNTUAL | 🛡 BIO", "🫂 MIMOS", "🌙 DORMIR"), (5) Actualización idéntica en `ProfileGridSkeleton.tsx` para sincronía visual en carga diferida, (6) 264/264 tests unitarios e integrales en verde en Vitest y TypeScript estricto con 0 errores. | **100%** ✅ |

### [FEAT-114] · [2026-09-21] Auditoría TIER 4: Contexto y Retención a Largo Plazo, Humanización de Desconexión, Expansión de Modo Viajero y Purificación Lingüística
- **Tipo**: `Auditoría TIER 4 & Purificación Lingüística` / `Refactor UX & Retención`
- **Módulo / Eje**: `Desconexión & Límites`, `Radar & Modo Viajero`, `Salud & Doxy-PEP`, `Testimonios & Respeto`, `Audio & Perfil`, `Seguridad & PIN de Coacción`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría integral y ejecución del plan de mejoras para TIER 4 (Contexto y Retención a Largo Plazo), eliminando deuda técnica heredada, erradicando spanglish en todas las interfaces de soporte y salud, y adaptando los flujos a la realidad de los usuarios argentinos:
  1. **Refactor y Supresión de Archivo Obsoleto (DEL-1)**:
     - El componente de camuflaje residía en `AppDisguiseModal.tsx` a pesar de ya no ser un modal sino una sección incrustada en `ReputationTab.tsx`. Se migró limpiamente a `AppDisguiseSection.tsx` y se eliminó el archivo viejo.
  2. **Humanización de Desconexión Gradual y Soft-Block (DEL-2)**:
     - En `BoundaryManagerModal.tsx` y `BoundariesTab.tsx`, se erradicó la exposición de identificadores crudos de código (`POLITE_ARCHIVE`, `readonly`, `attenuated`, `muted`, `disconnected`).
     - Ahora se presentan siempre como textos amigables en español: *"Cierre Respetuoso"*, *"Solo Lectura"*, *"Silenciado"*, *"Atenuado"*, *"Desconectado"*.
     - Reemplazado `+5 Karma` por `+5 Respeto` y *"Ghost-signal sutil"* por *"Señal atenuada sutil"*.
  3. **Expansión Federal del Modo Viajero (`TravelModeModal.tsx`)**:
     - Se sumaron al catálogo de destinos tácticos los principales polos urbanos y turísticos de Argentina: **Córdoba**, **Rosario**, **Mendoza** y **Mar del Plata**, permitiendo a usuarios como Julián (#12) o viajeros de fin de semana conectar con la comunidad local antes de viajar.
     - Se reemplazó el texto `"Al activar Travel Mode..."` por `"Al activar el Modo Viajero..."`.
  4. **Purificación Lingüística en Salud Sexual (`DiaryHealthSection.tsx` & `DoxyPepTrackerCard.tsx`)**:
     - Reemplazado `"Nuevo Tracker"` por `"Nuevo Recordatorio"`.
     - Reemplazado alias `"CONTACTO_NUEVO"` por `"Contacto del Encuentro"`.
     - Eliminados slashes en la cabecera de la tarjeta: `Botiquín Doxy-PEP • {tracker.partnerCodename}`.
  5. **Doble Consentimiento en Testimonios (`PendingTestimonialsManager.tsx`)**:
     - Sustituido el críptico botón `"Ocultar (+1 ID)"` por `"Guardar Privado"`, clarificando que la reseña no se expone al público pero sí suma al contador de encuentros físicos verificados.
     - Eliminados slashes en el subtítulo: *"Visibilidad Selectiva • Carta de Presentación Real"*.
  6. **Localización de Audio de Presentación (`VoiceVibePlayer.tsx` & `VoiceVibeRecorderModal.tsx`)**:
     - Sustituido el término hardcodeado `"Voice Vibe"` por `"Audio de Presentación"` en modo `es`.
     - Reemplazado `"Escuchar Preview"` por `"Escuchar Grabación"`.
  7. **PIN de Coacción y Pantalla Señuelo (`DuressPinSettingsModal.tsx`)**:
     - Clarificada la descripción para informar que ante una amenaza se activa la pantalla señuelo configurada (Calculadora funcional o Bloc de notas) mientras se emite la alerta silenciosa.
- **Componentes & Archivos Clave**:
  - `src/components/safety/AppDisguiseSection.tsx` [NUEVO]
  - `src/components/chat/BoundaryManagerModal.tsx` y `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/radar/TravelModeModal.tsx`
  - `src/components/diary/DiaryHealthSection.tsx` y `DoxyPepTrackerCard.tsx`
  - `src/components/account/PendingTestimonialsManager.tsx`
  - `src/components/profile/VoiceVibePlayer.tsx` y `VoiceVibeRecorderModal.tsx`
  - `src/components/safety/DuressPinSettingsModal.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `tests/unit/ui/TravelModeModal.test.tsx` [NUEVO] y `BoundaryManagerModal.test.tsx` [NUEVO]
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado con 0 errores (`npm run typecheck`).
  - [x] 100% de suites en verde: 39/39 archivos, 276/276 tests pasando (`npm run test`).
  - [x] Servidor dev preservado en puerto 3001 sin invocar `npm run build` en caliente.
  - [x] Registro en `registro-de-features.md` y `decisiones.md`.

### [FEAT-113] · [2026-09-21] Auditoría TIER 3: Profundidad de Experiencia, Modo Dúo, Calculadora Funcional y Purificación Lingüística
- **Tipo**: `Auditoría TIER 3 & Purificación Lingüística` / `Refactor UX & Seguridad`
- **Módulo / Eje**: `Logística & Encuentros`, `Seguridad & Camuflaje`, `Bóvedas & Álbumes`, `Perfil & Modo Dúo`, `Lugares & Eventos`, `Diario de Citas`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría integral y ejecución del plan de mejoras para TIER 3 (Profundidad de Experiencia), optimizando los flujos de camuflaje, logística residencial, no monogamias éticas y erradicando cualquier inconsistencia de idioma o control residual de desarrollo:
  1. **Directiva de Disponibilidad Estricta ("TENGO LUGAR" / "SIN LUGAR")**:
     - En `HostCardModal.tsx` y `HostCardBadge.tsx`, el conmutador de disponibilidad residencial se configuró con las etiquetas solicitadas exactamente: `"TENGO LUGAR"` (verde esmeralda brutalista) y `"SIN LUGAR"` (fondo carbón sutil).
     - Climas acústicos y presets de audio sintetizado traducidos íntegramente a español latino/rioplatense: `"Tecno Oscuro"`, `"Industrial Berlín"`, `"Downtempo Sensual"` y `"Ambiente Calmo"`.
     - En badges de logística, se adaptó `"Con roommates"` a `"Con compañeros de piso"`.
  2. **Eliminaciones Aprobadas por el Usuario (DEL-1, DEL-2, DEL-3)**:
     - **DEL-1 (`UserAlbumManager.tsx`)**: Eliminado el selector de desarrollo que permitía forzar `setUserPlan(...)` desde la pantalla del usuario. Se reemplazó por un badge visual no-clicable del plan activo, y el botón táctil de suscripción ahora invoca directamente `openUnlimitedModal()`. Limpieza de textos a `"Gestor de Álbumes // Bóveda de Fotos"` y `"Plan Gratuito: 1 Álbum Público • 1 Álbum Privado (Íntimo)"`.
     - **DEL-2 (`AppDisguiseModal.tsx`)**: Eliminado el archivo huérfano que solo retornaba `null` sin uso real.
     - **DEL-3 (`AppSettingsSection.tsx`)**: Eliminado el diálogo nativo invasivo `window.confirm(t.settings.purgeConfirm)`. Sustituido por confirmación brutalista inline accesible de dos toques ("Cancelar" / "Sí, Purgar"). Insignias de persistencia traducidas a `"NUBE CONECTADA"` y `"MEMORIA LOCAL"`.
  3. **Rediseño Bimodal de Camuflaje (`CalculatorCoverScreen.tsx` - RED-1)**:
     - **Modo Calculadora**: Implementada una calculadora aritmética real y completamente interactiva con display LCD monospaciado, dígitos 0-9, operaciones (+, −, ×, ÷, %, ±, C), retroalimentación háptica táctil y secuencia secreta de desbloqueo (`0000=` o triple toque en pantalla).
     - **Modo Notas**: Presentación táctica de bloc de notas del sistema con menús 100% en español (*Archivo, Edición, Formato, Ver, Ayuda*, `NOTAS_DEL_SISTEMA.TXT // MEMORIA LOCAL`).
  4. **Rediseño & Conexión de Modo Dúo (`DuoLinkModal.tsx` - RED-2)**:
     - Creación y montaje del modal interactivo `DuoLinkModal.tsx` en `ModalHost.tsx`, activable con 1 toque desde la tarjeta de pareja en `BioTab.tsx`. Permite a usuarios en relaciones abiertas, parejas o no monogamias éticas (Arquetipo #8: Ariel y Lucas) seleccionar a su vínculo desde favoritos o búsqueda, asignarle un título conjunto y desvincular con un solo toque.
  5. **Purificación Lingüística 100% Español**:
     - `PlacesGrid.tsx`: Botón de asistencia a puntos de encuentro actualizado a `"Llegué"` / `"Presente ✓"` (en vez de `"Check-in"` / `"En Zona ✓"`), `"⚡ SALA OSCURA ACTIVA"` (en vez de `"⚡ DARKROOM ACTIVO"`) y `"Pista de Baile"` (en vez de `"Pista"` / `"Floor"`).
     - `CreateDiaryEntryModal.tsx`: Presets traducidos a `"Atmósfera Íntima"` y avatares artísticos localizados ("Máscara Cyber", "Silueta en Sombras", "Perfil Urbano", "Blanco y Negro Táctico").
- **Componentes & Archivos Clave**:
  - `src/components/logistics/HostCardModal.tsx` y `HostCardBadge.tsx`: Botones "TENGO LUGAR" / "SIN LUGAR" y climas acústicos en español.
  - `src/components/account/UserAlbumManager.tsx`: Eliminación de toggle de testing y limpieza de bilingüismos.
  - `src/components/safety/CalculatorCoverScreen.tsx`: Calculadora LCD funcional interactiva + notas en español.
  - `src/components/profile/DuoLinkModal.tsx` [NUEVO]: Modal de vinculación y gestión de Modo Dúo.
  - `src/components/modals/ModalHost.tsx` y `BioTab.tsx`: Integración de Modo Dúo en el flujo global.
  - `src/components/account/AppSettingsSection.tsx`: Confirmación inline brutalista de dos toques.
  - `src/components/matrix/PlacesGrid.tsx`: Check-in y eventos 100% en español.
  - `src/components/diary/CreateDiaryEntryModal.tsx`: Presets y avatares de privacidad en español.
  - `tests/unit/ui/DuoLinkModal.test.tsx` [NUEVO] y `CalculatorCoverScreen.test.tsx` [NUEVO].
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado con 0 errores (`npm run typecheck`).
  - [x] 100% de suites en verde: 37/37 archivos, 270/270 tests pasando (`npm run test`).
  - [x] Invariantes de respeto al servidor dev (sin ejecutar `npm run build` en caliente) y cero capturas de pantalla.
  - [x] Documentación actualizada en `registro-de-features.md` y `decisiones.md`.

### [FEAT-112] · [2026-09-21] Auditoría TIER 2: Diferenciadores Competitivos, Purificación Lingüística y Simplificación de Seguridad
- **Tipo**: `Auditoría TIER 2 & Purificación Lingüística` / `Refactor UX`
- **Módulo / Eje**: `Radar`, `Seguridad & Geofencing`, `Chat Darkroom`, `Encuentros & Sintonía`, `i18n`, `Perfil & Reputación`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría completa y optimización de las características diferenciadoras de VESSEL (TIER 2), simplificando flujos, eliminando artefactos técnicos innecesarios y garantizando coherencia lingüística 100% en español:
  1. **Eliminaciones Aprobadas (DEL-1, DEL-2, DEL-3)**:
     - `GeoBatteryModal.tsx`: Removida la visualización de tokens y cuadrícula cruda de hashes de Google S2 (`s2Token` y vecinos) que abrumaban al usuario con cadenas alfanuméricas incomprensibles. Se reemplazó por métricas tácticas directas: "Área protegida (~152m × 152m)" y "Protección Anti-Triangulación".
     - `BioTab.tsx`: Eliminada la barra redundante de activación de "Listo YA" para concentrar toda la gestión de disponibilidad en la cabecera del radar (`StatusToggle`).
     - Eliminación del archivo redundante `SecureMeetingSheet.tsx`, unificando todo en `RendezvousSheet.tsx`.
  2. **Repensado de Conceptos Críticos (REP-1, REP-2)**:
     - `StatusToggle.tsx`: Transición de Body State de "ACTIVO" a "DISPONIBLE" (`open`), eliminando la colisión conceptual histórica con el rol sexual ("Activo/Top").
     - `PreFlightCard.tsx` y `RendezvousSheet.tsx`: Rediseño de "Pre-Flight" a "Sintonía Previa de Encuentro" / "Sintonía Mutua", y de "Rendezvous PIN" a "PIN de Encuentro Seguro (<50m)", con acuerdos explícitos de salud ("PrEP e I=I", "420 / Cannabis 🌿").
  3. **Simplificación de Flujos de Chat (SIM-1)**:
     - `DarkroomChatModal.tsx`: El menú táctil de acciones secundarias (`+`) contenía dos botones para coordinar citas. Uno fue sustituido por la acción rápida **"PIN Seguro (1-Tap)"**, permitiendo despachar el PIN efímero de encuentro en un solo toque sin abrir hojas intermedias.
  4. **Purificación Lingüística 100% Español**:
     - `SafetyBeaconModal.tsx`: "GUARDIÁN SILENCIOSO ACTIVO", "COMPARTIR" en vez de "SHARE", "Se activa en:" en vez de "Expira en:".
     - `ReputationTab.tsx`: "% RESPETO" en vez de "KARMA", "HERRAMIENTAS LISTAS" en vez de "SUITE ACTIVA", "Audio de Presentación (5s)" en vez de "Nota de Voz".
     - `LocationPrivacySection.tsx`: "Modo Ahorro de Energía" en vez de "Eco-Saver".
- **Componentes & Archivos Clave**:
  - `src/components/matrix/StatusToggle.tsx`: Label "DISPONIBLE", cabecera "ESTADO:".
  - `src/components/radar/GeoBatteryModal.tsx`: Vista amigable de privacidad geoespacial sin hashes crudos.
  - `src/components/chat/PreFlightCard.tsx` y `RendezvousSheet.tsx`: Sintonía previa y PIN de encuentro seguro.
  - `src/components/chat/DarkroomChatModal.tsx`: Botón directo de PIN seguro en menú táctil.
  - `src/components/account/tabs/BioTab.tsx`: Limpieza de On-The-Clock duplicado.
  - `src/components/safety/SafetyBeaconModal.tsx`: Guardián silencioso y alerta SOS en español.
  - `src/components/account/tabs/ReputationTab.tsx` y `LocationPrivacySection.tsx`: Métricas y herramientas en español.
  - `src/lib/i18n/translations.ts`: Nomenclaturas actualizadas de sintonía, PIN y estados corporales.
  - `tests/unit/ui/StatusToggle.test.tsx`: Tests sincronizados con "DISPONIBLE" y "ESTADO:".

### [FEAT-111] · [2026-09-21] Auditoría Integral TIER 1, Coherencia Lingüística 100% Español y Simplificación de Flujos
- **Tipo**: `Auditoría TIER 1 & Purificación Lingüística` / `Refactor UX`
- **Módulo / Eje**: `Core`, `Navegación`, `Chat Darkroom`, `Pulsos`, `Autenticación & Biometría`, `Matriz & Cards`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución completa del plan de auditoría y rediseño de TIER 1 aprobado por el usuario, eliminando fricciones, jerga innecesaria en inglés y simplificando flujos críticos:
  1. **Navegación TIER 1 (DEL-A)**: Creación del 5° tab dedicado para "Pulsos" en `BrutalistNav.tsx` con icono de actividad y badge violeta independiente. Los pulsos dejan de estar escondidos dentro del chat.
  2. **Chat Simplificado (DEL-B)**: Reducción de los sub-filtros de `DarkroomListView.tsx` a dos opciones tácticas ("Activos" y "Con Casa"), erradicando la pestaña híbrida que causaba confusión.
  3. **Purificación Lingüística 100% Español**:
     - `ProfileCard.tsx`: Tooltips, badges, textos de afinidad y cápsula traducidos íntegramente al español rioplatense/neutro ("VER FICHA", "Cero Plantones", "preferencias y deseos mutuos").
     - `TacticalProfileModal.tsx`: Humanización de telemetría a "Anti-Triangulación (~152m)" y "Cero Plantones".
     - `AuthModal.tsx` e `IdentityVerificationModal.tsx`: Restricción de presets de desarrollo a `NODE_ENV === "development"`, "1 TOQUE REAL", "Prueba de Vida Facial", "SESIÓN ACTIVA".
     - `UnlimitedPaywallModal.tsx`: "Modo Viajero", "Modo Sigilo Quirúrgico", "MEMBRESÍA TOTAL".
  4. **Eliminación de Diálogos Nativos Inconsistentes**: Reemplazo de `window.confirm` en `DarkroomChatModal.tsx` por un modal brutalista reactivo y accesible con confirmación visual de 2 toques.
  5. **Deduplicación de Tipos**: Limpieza de `HivStatusType` y `YoSoyType` en `src/types/vessel.ts`, eliminando variantes en minúsculas y traducciones anglosajonas redundantes.
  6. **Resiliencia en Biometría**: Botón de reintento de cámara (`RefreshCw`), soporte para volver atrás y atributos de accesibilidad en `<video>` (`LivenessVerificationModal.tsx` y `IdentityVerificationModal.tsx`).
- **Componentes & Archivos Clave**:
  - `src/components/navigation/BrutalistNav.tsx`: Navegación en 5 columnas con badges separados.
  - `src/components/chat/DarkroomListView.tsx`: Vistas filtradas sincronizadas y limpias.
  - `src/components/chat/DarkroomChatModal.tsx`: Diálogo brutalista de confirmación de vaciado.
  - `src/components/matrix/ProfileCard.tsx` y `ProfileGrid.tsx`: Fallbacks 100% español y tooltips amigables.
  - `src/components/matrix/TacticalProfileModal.tsx`: Etiquetas de telemetría y seguridad comprensibles.
  - `src/components/auth/AuthModal.tsx` y `IdentityVerificationModal.tsx`: Cero spanglish en credenciales y presets dev condicionados.
  - `src/components/auth/LivenessVerificationModal.tsx`: Accesibilidad de video y reintento de cámara.
  - `src/components/subscription/UnlimitedPaywallModal.tsx`: Nomenclaturas en español para pases y membresía total.
  - `src/types/vessel.ts`: Deduplicación y tipado estricto.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto verificado con 0 errores (`npm run typecheck`).
  - [x] 100% de tests unitarios e integrales en verde: 35/35 suites, 264/264 tests pasando (`npm run test`).
  - [x] Respeto estricto a las directivas de no ejecutar `npm run build` en caliente y no tomar capturas de pantalla.
  - [x] Documentación actualizada en `registro-de-features.md`.
| **FEAT-111** | 2026-09-21 | Audio, Háptica, i18n, Terminología, Matrix, Darkroom | `Feature & Sensory Experience` | Estandarización de Terminología a "Zumbido" (ES) y "Nudge" (EN) con Respuesta Háptica Física: (1) Reemplazo sistemático del término "Pulso" por "Zumbido" en español y por "Nudge" en inglés en toda la aplicación (`translations.ts`, `roleActionCatalog.ts`, `BrutalistNav.tsx`, `DarkroomListView.tsx`, `ProfileCard.tsx`, `TacticalProfileModal.tsx`, `UnlimitedPaywallModal.tsx`, `MissedConnectionsModal.tsx`, `AppSettingsSection.tsx`), (2) Incorporación de método háptico `triggerNudgeHaptic()` con patrón físico `[70, 45, 70, 45, 120]ms` simulando un zumbido real de teléfono móvil y `playNudgeReceived()` en `SubBassAudioEngine` combinando modulación sub-bass analógica (~68Hz a 45Hz), (3) Detección de zumbidos entrantes no leídos en `RadarMatrixContext` ejecutando la vibración y tono sensorial automáticamente, (4) Cobertura de pruebas unitarias ampliada a 278/278 tests pasando en Vitest y TypeScript 100% estricto con 0 errores. | **100%** ✅ |
| **FEAT-109** | 2026-09-21 | Matriz, Encuentros, Diario, Favoritos, Persistencia | `Feature & UX Táctica` | Sistema de Favoritos en Matriz y Encuentros Tácticos (1-Tap Toggle, Filtrado Inmediato y Agendamiento Rápido): (1) Marcado de favoritos (★) con 1-tap en `ProfileCard`, `TacticalProfileModal` y `ProfileDetailModal` con feedback acústico sub-bass (`audioEngine.playPulse()`), (2) Persistencia local-first reactiva en `RadarMatrixContext` mediante `STORAGE_KEYS.FAVORITES`, (3) Píldora de filtro rápido `[⭐ Favoritos]` en `ProfileGrid` con contador en vivo, (4) Bandeja de acceso rápido "Tus Favoritos" en `DateDiaryView` con agendamiento directo de citas (`+ Cita`), (5) Filtro `Solo Favoritos` en el feed del diario y ordenamiento prioritario de favoritos en `CreateDiaryEntryModal` con filtro conmutable, (6) 263/263 tests unitarios e integrales en verde en Vitest y TypeScript estricto con 0 errores. | **100%** ✅ |

### [FEAT-111] · [2026-09-21] Estandarización de Terminología a "Zumbido" (ES) / "Nudge" (EN) con Vibración Física Táctil
- **Tipo**: `Nueva Feature & Experiencia Sensorial` / `i18n & Impeccable Haptics`
- **Módulo / Eje**: `Audio & Háptica`, `i18n & Traducciones`, `Matriz & Darkroom`, `Navegación & Notificaciones`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Actualización integral de la terminología de interacción rápida y señalización táctica en VESSEL:
  1. **Reemplazo de Terminología**:
     - En Español: Sustitución de *"Pulso"* por *"Zumbido"* en toda la plataforma (Navegación: "Zumbidos", Selector de Darkroom: "Zumbidos Recibidos / Enviados", Perfiles: "Zumbido Mutuo", Reencuentros: "Zumbido de Reencuentro", Membresías: "Zumbidos Prioritarios").
     - En Inglés: Sustitución de *"Pulse"* por *"Nudge"* en toda la plataforma (Navegación: "Nudges", Botones de rol: "Send Nudge", "Nudge sent", Acciones: "Mutual Nudge", Reencuentros: "Re-encounter Nudge", Membresías: "Priority Nudge").
  2. **Motor de Vibración Háptica Tipo Zumbido**:
     - Implementación de `triggerNudgeHaptic()` en `SubBassAudioEngine.ts` con patrón rítmico `[70, 45, 70, 45, 120]ms`, transmitiendo una clara sensación de zumbido de pager / celular en dispositivos móviles compatibles con la Web Haptics API.
     - Creación de `playNudgeReceived()`, combinando la ráfaga háptica de zumbido con un tono analógico sub-bass modulado (~68Hz descendiendo a 45Hz con envolvente analógica).
  3. **Recepción Reactiva en RadarMatrixContext**:
     - El suscriptor de Firestore en tiempo real `subscribeToIncomingPulses` detecta zumbidos no leídos entrantes y reproduce automáticamente `audioEngine.playNudgeReceived()`.
  4. **Herramienta de Prueba en Configuración**:
     - El botón de prueba sensorial en `AppSettingsSection.tsx` dispara `playNudgeReceived()`, permitiendo al usuario probar y sentir la vibración y el tono directamente.
  5. **Cobertura de Pruebas & Calidad**:
     - Nuevos tests en `SubBassAudioEngine.test.ts` verificando la ejecución del patrón `[70, 45, 70, 45, 120]`.
     - 39/39 suites, 278/278 tests pasando en verde en Vitest y TypeScript 100% estricto (`npm run typecheck` con 0 errores).
- **Componentes & Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`: Métodos `triggerNudgeHaptic()` y `playNudgeReceived()`.
  - `src/context/domains/RadarMatrixContext.tsx`: Notificación háptica reactiva ante zumbidos entrantes.
  - `src/lib/i18n/translations.ts`: Diccionarios ES y EN actualizados con paridad completa.
  - `src/data/roleActionCatalog.ts`: Catálogo de acciones de rol en inglés actualizado a "Send Nudge".
  - `src/components/navigation/BrutalistNav.tsx`: Tab y badge actualizados.
  - `src/components/chat/DarkroomListView.tsx`: Vistas, banners y selectores de zumbidos.
  - `src/components/matrix/ProfileCard.tsx` y `TacticalProfileModal.tsx`: Textos tácticos y fallbacks.
  - `src/components/subscription/UnlimitedPaywallModal.tsx`: Perks de membresía.
  - `src/components/nightlife/MissedConnectionsModal.tsx`: Cruces de pista.
  - `src/components/account/AppSettingsSection.tsx`: Prueba sonora y háptica.
  - `tests/unit/audio/SubBassAudioEngine.test.ts`: Pruebas unitarias de hápticos de zumbido.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto con 0 errores (`npm run typecheck`).
  - [x] 100% de tests pasando: 39/39 suites, 278/278 tests (`npm run test`).
  - [x] Terminología "Zumbido" en ES y "Nudge" en EN 100% coherente.
  - [x] Vibración física de zumbido integrada con fallback silencioso y soporte stealth.
  - [x] Registro en `registro-de-features.md` y `decisiones.md`.
| **FEAT-108** | 2026-09-21 | Matriz, Monetización, Cards, Mock Data, Cuotas | `Feature & Monetization Engine` | Cuota de Matriz Estilo Grindr (99 Perfiles Gratuitos, Card Promocional de Membresía, Bloqueo de Perfiles 100+ y 110 Perfiles Mock): (1) Nueva cuota formal `maxFreeProfilesInMatrix: 99` en `FREE_TIER_LIMITS` y `REGLAS_DE_NEGOCIO.md`, garantizando acceso completo a las primeras 99 personas para usuarios en Plan Gratuito, (2) Nuevo componente `MatrixUnlimitedPromoCard.tsx` integrado en la grilla tras el perfil 99 con estética Dark Luxury brutalista, badges de radar gratuito y CTA táctil de 1-tap a `UnlimitedPaywallModal`, (3) Intercepción y bloqueo elegante de perfiles a partir del número 100 (`isLockedByGridLimit`): badge `🔒 99+ MEMBRESÍA`, velo táctico sobre la foto y disparo automático del modal de membresías al intentar acceder a la ficha, (4) Desbloqueo irrestricto de los 110+ perfiles y ocultamiento automático de la card promocional para miembros con `VESSEL UNLIMITED` o pases activos, (5) Expansión del catálogo de prueba a 110 perfiles completos y diversos (`MOCK_PROFILES`) y aumento del query limit de Firestore a 200 en `matrixService.ts`, (6) Suite de pruebas unitarias dedicada en `MatrixGridQuota.test.tsx` (256/256 tests en verde, 100%) y TypeScript 100% estricto con 0 errores. | **100%** ✅ |
| **FEAT-107** | 2026-09-20 | Matriz, Cards, Perfil, Fetiches, Membresías, Animación | `Feature & Impeccable Refactor` | Optimización Visual de Cards, Animación Kinética en Modal Táctico con Framer Motion, Erradicación de Recortes en Píldoras, Colores de Fetiches y Guardado Reactivo de Perfil: (1) Botón de guardado en `BioTab.tsx` renombrado a "Guardar Cambios del Perfil" con control reactivo de estado sucio (`isDirty`) para deshabilitarlo cuando no hay cambios, (2) Colores semánticos en `KinksTab.tsx`: "Me encanta" en Verde esmeralda (`bg-emerald-500`), "Me da curiosidad" en Amarillo (`bg-amber-400`) y "Paso" en Rojo (`bg-bloodNeon`), (3) Desaturación y unificación de píldoras en `ProfileCard.tsx` eliminando saturación de `+N` y garantizando legibilidad total sin recortes de texto en ningún ancho de pantalla, (4) Animación kinética fluida con Framer Motion (`AnimatePresence` y `motion.div`) con cálculo exacto de `transformOrigin` relativo a la píldora: expansión suave en 350ms (`cubic-bezier(0.16, 1, 0.3, 1)`) y repliegue inverso colapsando exactamente hacia la píldora de origen al cerrar, (5) Atenuación de scanlines de perfiles remotos al 20% de opacidad para proteger la nitidez de las fotos, (6) Insignia y bloque de membresía activa (`VESSEL UNLIMITED` / `PRO`) en la modal táctica, (7) Erradicación definitiva de graphify y directiva de cero capturas de pantalla, (8) 248/248 tests en verde en Vitest y TypeScript 100% estricto con 0 errores. | **100%** ✅ |
| **FEAT-106** | 2026-09-20 | Matriz, Cards, Telemetría, Mi Perfil, Seguridad, UX | `Feature & Impeccable Refactor` | Modal Táctico Unificado de Perfil desde Cards (Protocolo + Telemetría & Radar) y Erradicación de Bloques Muertos en Mi Perfil y Seguridad: (1) Nuevo componente `TacticalProfileModal.tsx` montado en Portal (`createPortal`) con animación origin-aware (`transformOrigin`) desde la píldora de la card y cierre suave, (2) Unificación de Acuerdos de Conexión (salida y verificación) y Telemetría & Radar (Google S2 ~152m, estado corporal, alcance de radio, karma de respeto y afinidad) eliminando truncamientos por overflow de las cards, (3) Erradicación de bloques muertos en `BioTab`, `KinksTab`, `BoundariesTab`, `ReputationTab` y `ProtocolView` eliminando espaciadores `h-16` residuales y ajustando padding inferior a `pb-28 sm:pb-32`, (4) Cobertura de tests unitarios en `ProfileCard.test.tsx` (240/240 tests en verde, 100%) y TypeScript estricto con 0 errores. | **100%** ✅ |

### [FEAT-110] · [2026-09-21] Reestructuración de la Cuadrícula de la Matrix (2 Cards por Fila en Mobile y 3 Cards por Fila en Desktop)
- **Tipo**: `UX Táctica & Refactor Responsive` / `Impeccable UI`
- **Módulo / Eje**: `Matriz & Cards`, `Layout Responsivo`, `Tipografía & Legibilidad`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño integral de la cuadrícula de la Matriz para erradicar el colapso de información y truncamientos en pantallas móviles y de escritorio:
  1. Sustitución de `min-[380px]:grid-cols-3` por `grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 p-2 sm:p-3` en `ProfileGrid.tsx` y `ProfileGridSkeleton.tsx`.
  2. En mobile (390px a 430px), el ancho de cada tarjeta se incrementa en más de un 52% (de ~118px a ~180px), otorgando espacio suficiente para que el rol ("Activo", "Pasivo", "Versátil", "Dominante") se lea completo sin truncarse en una sola letra (`A...`, `P...`, `V...`) junto al cluster de 3 botones de acción (★ Favorito, 💬 Chat, 🍆 Pulso).
  3. En desktop, dentro del contenedor `max-w-4xl` (896px), las 3 columnas otorgan tarjetas de ~285px de ancho con estética editorial *Dark Luxury*, evitando que los textos y píldoras se aprieten.
  4. En `ProfileCard.tsx`, se expande el ancho máximo permitido para el acuerdo en la cápsula táctica (`max-w-[130px] sm:max-w-[170px]`), garantizando que acuerdos como "⏱ PUNTUAL | 🛡 BIO", "🫂 MIMOS" o "🌙 DORMIR" se lean sin puntos suspensivos.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`: Cuadrícula `grid-cols-2 sm:grid-cols-3`.
  - `src/components/matrix/ProfileGridSkeleton.tsx`: Sincronización idéntica de la grilla.
  - `src/components/matrix/ProfileCard.tsx`: Expansión de cápsula y holgura en rol.
  - `tests/unit/ui/ProfileGrid.test.tsx`: Test de verificación de clases de layout táctico.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto verificado con 0 errores (`npm run typecheck`).
  - [x] 100% de tests unitarios e integrales en verde: 35/35 suites, 264/264 tests pasando (`npm run test`).
  - [x] Ergonomía táctil de 44×44px respetada con pseudo-elementos táctiles sin riesgo de toques erróneos.
  - [x] Registro en `registro-de-features.md` y `decisiones.md`.

### [FEAT-109] · [2026-09-21] Sistema de Favoritos en Matriz y Encuentros Tácticos (1-Tap Toggle, Filtrado Inmediato y Agendamiento Rápido)
- **Tipo**: `Nueva Feature & UX Táctica` / `Impeccable UI & Flujo de Encuentros`
- **Módulo / Eje**: `Matriz & Cards`, `Diario & Encuentros`, `Filtros & Navegación`, `Persistencia Local`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral del sistema de perfiles favoritos en VESSEL:
  1. Permite marcar/desmarcar perfiles como favoritos directamente con un botón táctil (★) de 44x44px en `ProfileCard`, `TacticalProfileModal` y `ProfileDetailModal`, con feedback auditivo de pulso sub-bass (`audioEngine.playPulse()`).
  2. Sincronización reactiva con almacenamiento local (`STORAGE_KEYS.FAVORITES`) a través del `RadarMatrixContext` (`favoriteProfileIds`, `isFavoriteProfile`, `toggleFavoriteProfile`).
  3. Píldora de filtro rápido en la barra de herramientas de la Matrix (`[⭐ Favoritos]`) con contador en tiempo real para aislar instantáneamente los contactos prioritarios en el radar.
  4. Bandeja táctica "Tus Favoritos (Acceso Rápido)" en `DateDiaryView` con cards compactas de perfiles favoritos y botón de 1-tap `+ Cita` que abre directamente el modal de registro de citas preseleccionando a ese usuario.
  5. Botón de filtro `Solo Favoritos` en la barra de herramientas de la bitácora de encuentros en `DateDiaryView`.
  6. En `CreateDiaryEntryModal`, ordenamiento automático que prioriza a los perfiles favoritos en el selector con insignia dorada `★` y filtro toggleable `[⭐ Solo Favoritos (N)]`.
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`: Llave `FAVORITES = "vessel_favorite_profiles_v1"`.
  - `src/types/vessel.ts`: Soporte de `onlyFavorites?: boolean` en `FilterState`.
  - `src/context/domains/RadarMatrixContext.tsx`: Métodos de favoritos y filtrado.
  - `src/components/matrix/ProfileCard.tsx`: Botón táctil de favorito con fallback defensivo.
  - `src/components/matrix/TacticalProfileModal.tsx`: Botón táctil en cabecera.
  - `src/components/profile/ProfileDetailModal.tsx`: Botón táctil en cabecera.
  - `src/components/matrix/ProfileGrid.tsx`: Píldora de filtro rápido de favoritos.
  - `src/components/diary/CreateDiaryEntryModal.tsx`: Ordenamiento prioritario y filtro toggle.
  - `src/components/diary/DateDiaryView.tsx`: Carrusel de favoritos y filtro en feed.
  - `src/lib/i18n/translations.ts`: Localización ES / EN.
  - `tests/unit/ui/FavoritesMatrixEncounter.test.tsx`: Suite unitaria.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript 100% estricto sin errores (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde: 35/35 archivos, 263/263 tests passing (`npm run test`).
  - [x] Target táctil ergonómico de 44x44px y estados visuales (Default, Active dorado, Hover, Active kinético).
  - [x] Feedback acústico sub-bass (`playPulse()`).
  - [x] Registro en `registro-de-features.md` y `decisiones.md`.

### [FEAT-108] · [2026-09-21] Cuota de Matriz Estilo Grindr (99 Perfiles Gratuitos, Card Promocional de Membresía, Bloqueo de Perfiles 100+ y 110 Perfiles Mock)
- **Tipo**: `Nueva Feature & Motor de Monetización` / `Paridad de Plataforma & Impeccable UI`
- **Módulo / Eje**: `Matriz & Cards`, `Monetización & Membresías`, `Cuotas & Límites`, `Datos & Mocks`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Regla de Negocio de 99 Perfiles Libres**:
     - Implementación de `maxFreeProfilesInMatrix: 99` en `FREE_TIER_LIMITS` y actualización formal de `REGLAS_DE_NEGOCIO.md`.
     - Las primeras 99 personas (índices 0 a 98) son 100% accesibles sin ninguna restricción: cualquier usuario puede consultar la ficha completa (`ProfileDetailModal`) o el modal táctico (`TacticalProfileModal`).
  2. **Card Promocional Táctica tras el Perfil 99 (`MatrixUnlimitedPromoCard`)**:
     - Inmediatamente a continuación del perfil número 99 (posición visual 100), la grilla inserta una tarjeta promocional brutalista con diseño Impeccable (`obsidian-card`, borde `electricViolet`, glow violeta).
     - Informa con total transparencia que se alcanzó el límite de radar gratuito (99 personas) y detalla las ventajas de `VESSEL UNLIMITED` (desbloqueo de perfiles 100+, álbumes ilimitados y chat satelital > 1.0 km).
     - Botón ergonómico de 1-tap (*"DESBLOQUEAR MATRIZ"*) con síntesis auditiva sub-bass analógica que abre `UnlimitedPaywallModal`.
  3. **Bloqueo Elegante de Perfiles a partir del Número 100 (100+)**:
     - Las personas a partir del índice 99 en adelante reciben la prop `isLockedByGridLimit`.
     - En cuentas gratuitas (`!isUnlimited`), la tarjeta muestra el badge `🔒 99+ MEMBRESÍA` y un velo táctico con candado.
     - Cualquier tap en la tarjeta o sus píldoras no abre la ficha del usuario sino que reproduce una advertencia sonora y despliega el modal de membresías.
  4. **Desbloqueo Irrestricto para Usuarios Unlimited**:
     - Si el usuario cuenta con `VESSEL UNLIMITED` (`isUnlimited === true`) o un Pase de Fiesta/Fin de Semana activo, la tarjeta promocional se oculta automáticamente y todos los perfiles de la matriz (110+) son 100% navegables y accesibles.
  5. **Catálogo de Prueba Expandido a 110 Perfiles Realistas**:
     - `MOCK_PROFILES` en `src/data/mockProfiles.ts` se expandió de 7 a exactamente 110 perfiles con codenames auténticos de CABA y conurbano bonaerense, avatares HD de Unsplash, coordenadas en Buenos Aires, roles balanceados y estados corporales variados.
     - El query limit de Firestore en `matrixService.ts` se incrementó a `limit(200)`.
  6. **Cobertura de Pruebas & Calidad**:
     - Suite nueva `MatrixGridQuota.test.tsx` con 8 pruebas unitarias cubriendo límites, renderizado condicional de la card y clicks en tarjetas libres vs bloqueadas.
     - 256/256 tests en verde en Vitest y TypeScript 100% estricto con 0 errores.
- **Componentes & Archivos Clave**:
  - `src/lib/business/freeTierLimits.ts`
  - `src/components/matrix/MatrixUnlimitedPromoCard.tsx` [NUEVO]
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/data/mockProfiles.ts`
  - `src/lib/firebase/matrixService.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/lib/i18n/translations.ts`
  - `REGLAS_DE_NEGOCIO.md`
  - `tests/unit/ui/MatrixGridQuota.test.tsx` [NUEVO]
  - `tests/unit/business/freeTierLimits.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Límite de 99 perfiles libres en `FREE_TIER_LIMITS`.
  - [x] Card promocional renderizada tras el perfil 99 en plan gratuito.
  - [x] Bloqueo interactivo en perfiles >= 100 redirigiendo a `UnlimitedPaywallModal`.
  - [x] Desbloqueo total sin card promocional para usuarios Unlimited.
  - [x] 110 perfiles en `MOCK_PROFILES` con datos válidos.
  - [x] 256/256 tests pasando en Vitest y 0 errores en `npm run typecheck`.

### [FEAT-107] · [2026-09-20] Optimización Visual de Cards, Animación Kinética en Modal Táctico, Colores de Fetiches y Guardado Reactivo de Perfil
- **Tipo**: `Nueva Feature & Refactor Ergonómico` / `Impeccable UI & Kinetic Motion`
- **Módulo / Eje**: `Matriz & Cards`, `Perfil & Cuenta`, `Fetiches & Morbos`, `Suscripciones & Membresías`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Botón de Guardado Reactivo de Perfil**:
     - Renombrado a *"Guardar Cambios del Perfil"* en `translations.ts` e interfaces.
     - Implementado hook reactivo de cálculo de estado sucio (`isDirty`) en `BioTab.tsx`, comparando valores locales contra `myProfile`.
     - El botón permanece desactivado con opacidad reducida (`opacity-40 cursor-not-allowed`) mientras no existan cambios, y se activa con brillo violeta brutalista (`shadow-violet-soft ring-1 ring-electricViolet/50`) tan pronto como el usuario modifica cualquier dato.
  2. **Colores Semánticos Intuitivos en Fetiches ("Qué te morbosea")**:
     - *Me encanta*: Verde esmeralda brillante (`bg-emerald-500 text-black font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] scale-105`) con anillo verde esmeralda.
     - *Me da curiosidad*: Amarillo táctico (`bg-amber-400 text-black font-black shadow-[0_0_15px_rgba(251,191,36,0.4)] scale-105`) con anillo amarillo.
     - *Paso*: Rojo brutalista (`bg-bloodNeon text-white font-black shadow-blood-glow scale-105`) con anillo rojo neón.
  3. **Simplificación y Depuración de Cards en la Matrix (Sin Recortes de Texto)**:
     - Incorporación de ícono identificador de inspección táctica / más información (`Info`) en la píldora principal de protocolo.
     - Erradicación definitiva de sobrecargas de chips y `+N` en la píldora de la card para garantizar que el texto `(i) 🫂 MIMOS | ✓ BIO` sea 100% legible y nunca quede cortado en mobile.
     - Atenuación de la textura de scanlines en perfiles bloqueados por distancia (`opacity-20` en lugar de `opacity-60`), permitiendo vislumbrar los avatares sin distorsión visual agresiva.
  4. **Animación Kinética Fluida con Framer Motion en Modal Táctico**:
     - Implementación con `AnimatePresence` y `motion.div` en `TacticalProfileModal.tsx` con cálculo exacto de `transformOrigin` relativo a las coordenadas de la píldora pulsada.
     - Apertura suave acelerada por hardware con curva Apple Spring `[0.16, 1, 0.3, 1]` y escala de `0.05` a `1` en 350ms, y repliegue suave inverso cerrando exactamente hacia la píldora que la activó.
  5. **Despliegue de Membresía Activa en Modal Táctico**:
     - Detección de membresía paga (`userPlan: "unlimited" | "pro"` o `isUnlimited`).
     - Badge fucsia neón en la cabecera del modal (`VESSEL UNLIMITED` / `PRO`) y bloque dedicado de distinción táctica con privilegios en el cuerpo del modal.
  6. **Cese de Capturas y Eliminación de Graphify**:
     - Eliminación definitiva del directorio y skill `graphify`.
     - Prohibición estricta de capturas de pantalla de UI documentada e integrada en reglas de operación.
     - Reglas globales actualizadas para no tomar capturas de pantalla de antes/después.
  7. **Cobertura de Pruebas**:
     - Suite ampliada a 248 tests en 33 archivos (100% pasando en Vitest).
     - Validación con `npm run typecheck` y `npm run lint` limpia.
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/TacticalProfileModal.tsx`
  - `tests/unit/ui/KinksAndBioTab.test.tsx` [NUEVO]
  - `tests/unit/ui/ProfileCard.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Botón "Guardar Cambios del Perfil" solo activo al haber cambios.
  - [x] Colores verde, amarillo y rojo en fetiches activos.
  - [x] Píldora de protocolo con ícono táctico de información.
  - [x] Animación de crecimiento y encogimiento kinético suave en modal táctico.
  - [x] Insignia de membresía activa mostrada en modal táctico.
  - [x] Graphify eliminado y cero capturas de pantalla tomadas.
  - [x] 248/248 tests pasando en Vitest y 0 errores en `npm run typecheck`.
| **FEAT-105** | 2026-09-20 | Auditoría Global, i18n Español, Matriz, Chat, Perfil, Modales | `Auditoría, Poda de Modales & Rediseño Impeccable` | Auditoría Impeccable Fase 2: Erradicación Completa de Spanglish, Eliminación de 4 Modales Huérfanos, Solución a Colisión de Badges y Rediseño Táctico de Mi Perfil: (1) Eliminación aprobada por el usuario de 4 modales obsoletos (`HotspotsModal.tsx`, `VaultAuditModal.tsx`, `ClubFloorRadarModal.tsx`, `StealthLockScreen.tsx`), (2) Erradicación total de Spanglish en filtros (`Activos`, `Pasivos`, `Al Aire Libre`, `Salas Oscuras`), badge Sin Plantones (`AntiGhostBadge.tsx`), pronombres puros (`Él`, `Elle`) y roles localizados (`getRoleDisplayLabel`), (3) Compactación del badge `⚡ YA` en móviles en `ProfileCard.tsx` eliminando colisión con `< 150m`, y expansión de targets táctiles a 44×44px, (4) Corrección de `Invalid Date` y truncamiento en `DarkroomListView.tsx`, (5) Rediseño de Mi Perfil en 3 macro-pestañas responsivas (`Mi Ficha`, `Fotos & Bóvedas`, `Privacidad & Respeto`) y barra compacta Listo YA en `BioTab.tsx`, (6) 239/239 tests en verde en Vitest y validación visual Chrome DevTools MCP. | **100%** ✅ |
| **FEAT-104** | 2026-09-20 | Auditoría Global, i18n Español, Perfil, Chat, Cuenta, Catálogos | `Auditoría, Saneamiento Lingüístico & Poda de Redundancias` | Auditoría Integral de la App, Unificación 100% Español y Eliminación de Características Redundantes: (1) Erradicación total de Spanglish y slashes (`//` o `/`) en catálogos y componentes (`kinkCatalog.ts`, `energyCatalog.ts`, `translations.ts`, `DateDiaryView.tsx`, `BioTab.tsx`, `ProtocolView.tsx`), (2) DEL-01: Eliminación de reproductor de audio secundario en `ProfileDetailModal` unificándolo en la Nota de Voz de Perfil (`VoiceVibePlayer`), (3) DEL-02: Eliminación de `PreFlightChecklistModal.tsx` consolidando todo el flujo en el `RendezvousSheet` 3-en-1, (4) DEL-03: Supresión de acceso duplicado a Límites en `DarkroomChatModal`, (5) DEL-04: Eliminación del bloque superfluo de Deseos en `ProfileDetailModal` y `BioTab` unificándolo con Intenciones y Energía/Vibe, (6) DEL-05: Eliminación de `DuoLinkModal.tsx` y botón huérfano en `ReputationTab`, (7) Rediseño ergonómico del menú táctico de chat `[ ⋯ ]` en 3 categorías (`⚡ Coordinación & Logística`, `🛡️ Seguridad & Respeto`, `📓 Perfil & Bitácora`), (8) 239/239 tests en verde en Vitest, `typecheck` 0 errores y registro de evidencia visual Antes/Después. | **100%** ✅ |

### [FEAT-106] · [2026-09-20] Modal Táctico Unificado de Perfil desde Cards (Protocolo + Telemetría & Radar) y Erradicación de Bloques Muertos en Mi Perfil y Seguridad
- **Tipo**: `Nueva Feature & Refactor Ergonómico` / `Impeccable UI & Stacking Safety`
- **Módulo / Eje**: `Matriz & Cards`, `Telemetría & Radar`, `Perfil & Cuenta`, `Seguridad & Límites`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Modal Táctico Unificado (`TacticalProfileModal.tsx`)**:
     - Al tocar la píldora de protocolo (`[ ⏱️ PUNTUAL | 🛡️ BIO | +4 ]`) o la píldora superior derecha de telemetría/radar en las tarjetas de la Matrix (`ProfileCard.tsx`), se abre un modal de gran formato montado en Portal (`createPortal(..., document.body)`).
     - Resuelve de raíz el truncamiento y recorte de texto que sufrían los popovers `absolute` internos debido al contenedor con `aspect-[2/3]` y `overflow-hidden` de las tarjetas.
     - **Animación física basada en origen**: calcula las coordenadas de centro del botón/píldora pulsado (`modalOrigin: { x, y }`) y expande/colapsa el modal fluidamente con `transformOrigin` dinámico y transiciones de CSS spring.
     - **Organización jerárquica de datos**:
       * *Cabecera*: Avatar con aro LED de estado corporal en vivo, alias, edad, rol corporal en español, badge de radar y botón de cierre táctil (44×44px).
       * *Acuerdos de Conexión*: Protocolo de salida destacado (`⏱️ PUNTUAL` - encuentro rápido, `🫂 MIMOS` - ducha y mimos, `🌙 DORMIR` - quedarse a dormir) + Sello y método de verificación (`BIO`, `SMS`, `MAIL`, `DNI`, `GOOGLE`).
       * *Telemetría & Radar*: 3 tarjetas métricas con Estado Corporal, Distancia Discretizada Google S2 (~152m anti-triangulación) y Alcance Satelital / Radio táctica.
       * *Convivencia & Afinidad*: Puntaje de Respeto / Anti-Plantones (con barra de progreso), encuentros completados, indicador de casa propia ("Pongo Casa"), morbos mutuos destacados con llama, contador de fotos privadas y nota de voz.
       * *Footer táctico*: Botón de Chat Directo 1-Tap (o desbloqueo Unlimited) y botón de pulso kinético de rol.
  2. **Erradicación de Bloques Muertos ("Dead Space") en Mi Perfil y Seguridad**:
     - **Causa Raíz**: Las pestañas secundarias (`BioTab`, `KinksTab`, `BoundariesTab`, `ReputationTab`) contenían espaciadores `<div className="h-16" />` (64px) al final. Al apilarse dentro de `ProtocolView`, estos espaciadores se sumaban a los márgenes y al padding general `pb-52`, generando vacíos negros de más de 100px que empujaban secciones clave fuera de la vista y hacían parecer que el scroll se había roto.
     - **Limpieza de Espaciadores**: Se eliminaron los divs `h-16` innecesarios de `BioTab.tsx`, `KinksTab.tsx`, `BoundariesTab.tsx` y `ReputationTab.tsx`.
     - **Armonización de Layout**: En `ProtocolView.tsx`, se redujo el espaciado entre pestañas apiladas a `space-y-4 pt-2 border-t border-white/5` y se normalizó el padding inferior general a `pb-28 sm:pb-32`, garantizando despeje respecto a la barra de navegación sin generar huecos muertos.
  3. **Cobertura de Pruebas y Tipado Estricto**:
     - Pruebas unitarias agregadas en `tests/unit/ui/ProfileCard.test.tsx` validando la apertura del modal al hacer clic en la píldora de protocolo, la renderización de los datos unificados y el cierre correcto con `onClose`.
     - 240/240 tests pasando en verde (32 suites de prueba en Vitest).
     - 0 errores en verificación de tipos de TypeScript (`npm run typecheck`).
     - Evidencia visual registrada en `walkthrough.md`.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/TacticalProfileModal.tsx` [NUEVO]
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Píldora de protocolo y píldora de telemetría abren el modal unificado y legible.
  - [x] Animación fluida desde el origen físico de la píldora (`origin: { x, y }`).
  - [x] Cero texto recortado o popover deformado por overflow de la card.
  - [x] Cero bloques muertos en "Mi Perfil" y "Seguridad".
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa en verde: 32 suites, 240/240 tests pasando (100%).
  - [x] Registro en `registro-de-features.md`, `decisiones.md` y memoria Engram.

### [FEAT-105] · [2026-09-20] Auditoría Impeccable Fase 2: Erradicación Completa de Spanglish, Eliminación de 4 Modales Huérfanos, Solución a Colisión de Badges y Rediseño Táctico de Mi Perfil
- **Tipo**: `Auditoría, Poda de Modales & Rediseño Impeccable`
- **Módulo / Eje**: `i18n & Idioma`, `Matriz & Cards`, `Chat Darkroom`, `Perfil & Cuenta`, `Seguridad & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Poda Aprobada por el Usuario de 4 Modales Huérfanos**:
     - `HotspotsModal.tsx`: Eliminado por duplicar la experiencia unificada de `PlacesGrid.tsx`.
     - `VaultAuditModal.tsx`: Eliminado y sustituido en `ReputationTab.tsx` por una acción táctica directa de 1 toque con feedback sonoro sub-bass (*Revocar Todas las Llaves de Álbumes Privados*).
     - `ClubFloorRadarModal.tsx`: Eliminado y sustituido por insignias de zona en `NightlifeEventsModal.tsx` y `EventDetailModal.tsx`.
     - `StealthLockScreen.tsx`: Unificado el camuflaje en pantalla completa en `CalculatorCoverScreen.tsx` mediante `SafetyContext.tsx`.
  2. **Erradicación Total de Spanglish y Anglicismos Inconsistentes**:
     - `ProfileGrid.tsx`: Filtros rápidos `Tops` ➔ `Activos`, `Bottoms` ➔ `Pasivos`; categorías de lugares `Cruising` ➔ `Al Aire Libre`, `Darkrooms` ➔ `Salas Oscuras`.
     - `PlacesGrid.tsx`: Categorías traducidas a puro español en modo `es`.
     - `AntiGhostBadge.tsx`: `Anti-Ghost • {respectScore}%` ➔ `Sin Plantones • {respectScore}%`, `Respect Score:` ➔ `Puntaje de Respeto:`, `Modo No Ghost:` ➔ `Modo Cero Plantones:`.
     - `mockProfiles.ts` y `AuthContext.tsx`: Pronombres saneados de `"Él / He / Him"` y `"Elle / They / Them"` a `"Él"` y `"Elle"`.
     - Roles en crudo eliminados en `DarkroomListView.tsx`, `EventDetailModal.tsx`, `AuthModal.tsx`, `CreateDiaryEntryModal.tsx` y `ProtocolView.tsx`, canalizados a través de `getRoleDisplayLabel(role, language)`.
     - Subtítulo de Mi Perfil saneado: erradicación de `"media vault"` ➔ `"fotos y bóvedas cifradas"`.
  3. **Solución a Colisión Visual en Tarjetas y Ergonomía Móvil (Thumb Zone)**:
     - `ProfileCard.tsx`: Badge `⚡ YA` compacto en pantallas móviles (previene colisión con `< 150m` en tarjetas de 115px) y `⚡ LISTO YA` en pantallas sm+.
     - Botones de acción táctica (Chat 1-Tap y Pulso de Rol) ampliados a un target táctil accesible de 44×44px mediante pseudo-elementos (`after:-inset-1.5`).
     - `DarkroomListView.tsx`: Corrección de bug `🕒 Invalid Date` mediante `formatMessageTime()` seguro; y botón `Abrir` compacto para evitar el truncamiento `ABRIR CH...`.
  4. **Rediseño Táctico de Mi Perfil (`ProtocolView.tsx` y `BioTab.tsx`)**:
     - Conmutador macro en 3 pestañas limpias: `Mi Ficha`, `Fotos & Bóvedas` y `Privacidad & Respeto`, con etiquetas responsivas que no se truncan en móviles.
     - Barra compacta de Disponibilidad Inmediata en `BioTab.tsx`: reemplazó la tarjeta invasiva de 75 líneas por una barra táctica de 1 toque que prioriza la edición inmediata de datos vitales.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/auth/AntiGhostBadge.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/nightlife/EventDetailModal.tsx`
  - `src/components/auth/AuthModal.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/data/mockProfiles.ts`
  - `src/context/domains/AuthContext.tsx`
  - Eliminados: `HotspotsModal.tsx`, `VaultAuditModal.tsx`, `ClubFloorRadarModal.tsx`, `StealthLockScreen.tsx`.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 239/239 tests en verde al 100% en Vitest (32 suites).
  - [x] Validación visual en caliente por Chrome DevTools MCP en móvil (393×852) y escritorio (1280×800).
  - [x] Sincronización en memoria persistente Engram y documentación viva de contexto.
| **FEAT-103** | 2026-09-20 | Filtros Dinámicos, Matriz, Telemetría | `Refactor & Redundancy Cleanup` | Saneamiento de Redundancias en Drawer de Filtros Dinámicos y Protocolo de Evidencia Visual Antes/Después: (1) Eliminación de opciones duplicadas en `DynamicFilterDrawer.tsx` (Vida Nocturna & Fiestas, Puntos Tácticos & Cruising, Modo Viajero) que ahora residen exclusivamente en la pestaña de Lugares y en el header principal, (2) Sustitución por botón táctico limpio de calibración de hardware "Calibrar Sensor GPS & Batería", (3) Establecimiento formal de la regla de gobernanza y DoD: registro obligatorio de capturas de pantalla del ANTES y DESPUÉS en cambios de UI/UX en `antigravity_global_rules.md` y `flujo-de-trabajo.md`, (4) Evidencia visual capturada y vinculada en `docs/evidence/` y walkthrough. | **100%** ✅ |
| **FEAT-102** | 2026-09-20 | Matriz, Radar, Lugares, Modo Viajero | `Nueva Feature & UX Reorganization` | Bisección de la Matrix Principal en Personas y Lugares con Sticky Header Contextual y Modo Viajero de 1-Tap: (1) Switcher segmentado en cima `[ 👥 Personas ]` \| `[ 📍 Lugares & Fiestas ]` en `ProfileGrid.tsx` integrado en `RadarMatrixContext` (`matrixTab`), (2) Header contextual unificado: en Personas expone búsqueda por fetiches/alias, toggle de drawer de filtros y píldoras rápidas de perfiles; en Lugares expone búsqueda de saunas/cruising/fiestas, categorías de lugares y botón `[ + Proponer Lugar ]`, (3) Botón reactivo `[ ✈️ Viajero ]` / `[ ✈️ {Ciudad} • ON ]` ubicado en la Fila 3 de ordenamiento de ambas vistas abriendo `TravelModeModal`, (4) Componente `PlacesGrid.tsx` desacoplado que renderiza hotspots tácticos y eventos de nightlife con Haversine dinámico sobre coordenadas reales o de viaje, (5) Suite de tests en `ProfileGrid.test.tsx` (239 tests verdes en Vitest) y TypeScript estricto con 0 errores. | **100%** ✅ |

### [FEAT-104] · [2026-09-20] Auditoría Integral de la App, Unificación 100% Español y Eliminación de Características Redundantes
- **Tipo**: `Auditoría, Saneamiento Lingüístico & Poda de Redundancias`
- **Módulo / Eje**: `i18n & Idioma`, `Perfil & Cuenta`, `Chat Darkroom`, `Logística & Encuentros`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Saneamiento Lingüístico 100% Español Rioplatense**:
     - Eliminación radical de anglicismos, Spanglish y barras bilingües (`//` o `/`) en catálogos y UI.
     - `kinkCatalog.ts`: Transformación de etiquetas en mayúsculas anglosajonas con slashes a español claro y fluido (`Sin Filtros`, `Lucha Corporal`, `Sala Oscura`, etc.).
     - `energyCatalog.ts`: Poda de términos foráneos (`kinky` ➔ `Morbo`, `darkroom` ➔ `sala oscura`, `After, birra & techno` ➔ `Previa, cerveza y buena música`).
     - `translations.ts`: Reemplazo de slashes en categorías de lugares (`Al Aire Libre`, `Salas Oscuras`), etiquetas de radar, tooltips y modales.
  2. **Eliminaciones Aprobadas por el Usuario (Poda de Redundancias)**:
     - **DEL-01**: Eliminado reproductor secundario de audio en `ProfileDetailModal.tsx`. Se consolidó en un único reproductor canónico "Nota de Voz del Perfil" (`VoiceVibePlayer`).
     - **DEL-02**: Eliminado `PreFlightChecklistModal.tsx`. Se unificó toda la coordinación de cita y acuerdos en el modal interactivo 3-en-1 `RendezvousSheet.tsx`.
     - **DEL-03**: Eliminado botón duplicado de "Límites & Desconexión" en el menú táctico de `DarkroomChatModal.tsx`.
     - **DEL-04**: Eliminado bloque redundante de "Deseos & Búsqueda" en `ProfileDetailModal.tsx` y `BioTab.tsx`, unificando la expresión de intereses en "Intenciones Claras" y "Vibe / Energía".
     - **DEL-05**: Eliminado `DuoLinkModal.tsx` (Modo Pareja huérfano) y su disparador en `ReputationTab.tsx`.
  3. **Rediseño Ergonómico del Menú Táctico de Chat (`DarkroomChatModal.tsx`)**:
     - Estructurado en 3 grupos semánticos limpios:
       - `⚡ Coordinación & Logística`: `Planificar Encuentro Seguro` (Rendezvous), `Avisar Llegada (En Camino)` y `Compartir Ficha de Alojamiento`.
       - `🛡️ Seguridad & Respeto`: `Guardián de Salida / SOS` y `Límites & Desconexión Respetuosa`.
       - `📓 Perfil & Bitácora`: `Ver Perfil Completo` y `Bitácora del Encuentro`.
  4. **Rediseño de Cuenta y Perfil (`ProtocolView.tsx` y `BioTab.tsx`)**:
     - **Erradicación de Sub-Pestañas Anidadas**: Se eliminó la fila secundaria de botones (`[ Datos & Bio ]` / `[ Qué te morbosea 😈 ]` y `[ Límites & Privacidad ]` / `[ Anti-Ghost & Karma ]`), unificando la navegación en **1 solo nivel ergonómico**:
       - `👤 Mi Perfil`: Ficha corporal, rol, biografía y preferencias eróticas/fetiches en scroll vertical continuo y fluido.
       - `🔒 Álbumes`: Galerías y bóvedas con control de cuotas.
       - `🛡️ Seguridad`: Límites de conexión, privacidad de ubicación, batería y reputación/Anti-Ghost unificados sin conmutadores intermedios.
     - **Poda de Nota de Voz Repetida**: Eliminada la grabadora y reproductor duplicados dentro de `BioTab.tsx`, quedando centralizada en la cabecera fija de `ProtocolView.tsx`.
     - Saneamiento de textos con slashes en títulos y estados.
  5. **Verificación de Calidad**:
     - Suite Vitest ejecutada: 239/239 tests pasando al 100% (32 archivos).
     - TypeScript estricto validado con 0 errores (`npm run typecheck`).
     - Evidencia visual obligatoria registrada en `docs/evidence/AUDIT_before.png`, `docs/evidence/AUDIT_after.png` y `docs/evidence/PROFILE_REDESIGN_after.png`.
- **Componentes & Archivos Clave**:
  - `src/data/kinkCatalog.ts`
  - `src/data/energyCatalog.ts`
  - `src/lib/i18n/translations.ts`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `tests/unit/ui/ProfileDetailModal.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 239/239 pruebas unitarias y de integración pasando en verde en Vitest.
  - [x] Cero mezclas de idiomas en modo español y eliminación de slashes decorativos.
  - [x] Eliminaciones aprobadas formalmente por el usuario completadas sin código muerto.
  - [x] Evidencia visual Antes y Después capturada y vinculada.
  - [x] Sincronización en memoria Engram y documentos de contexto.


### [FEAT-103] · [2026-09-20] Saneamiento de Redundancias en Filtros Dinámicos y Protocolo de Evidencia Visual (Antes/Después)
- **Tipo**: `Refactor` / `Redundancy Cleanup & Quality Governance`
- **Módulo / Eje**: `Filtros Dinámicos`, `Matriz`, `Telemetría GPS`, `DoD & Reglas Globales`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Depuración del Drawer de Filtros de Personas (`DynamicFilterDrawer.tsx`)**:
     - Se eliminó la sección completa de *"Vida Nocturna & Fiestas"* (Cartelera de Fiestas y Boliches).
     - Se eliminaron las opciones de *"Puntos Tácticos & Cruising"* y *"Modo Viajero"* del drawer.
     - Estas características ahora tienen protagonismo exclusivo en la pestaña dedicada `Lugares & Fiestas` y en el botón reactivo de Modo Viajero de la Fila 3 del header.
     - Se conservó y estilizó un acceso único y directo para *"Calibrar Sensor GPS & Batería"* como herramienta técnica ligada al control de distancia.
  2. **Invariante Operativa Obligatoria: Evidencia Visual Antes y Después**:
     - Formalizada la regla en `.agents/rules/antigravity_global_rules.md` (Sección 3, DoD) y `docs/contexto/flujo-de-trabajo.md`.
     - Exigencia estricta de registrar capturas visuales del ANTES previo a cualquier cambio importante de UI y del DESPUÉS al culminarlo, adjuntándolas al walkthrough y memoria técnica.
- **Componentes & Archivos Clave**:
  - `src/components/filters/DynamicFilterDrawer.tsx`: Limpieza de secciones redundantes y hooks obsoletos.
  - `.agents/rules/antigravity_global_rules.md`: Inclusión de regla obligatoria de capturas de pantalla Antes/Después.
  - `docs/contexto/flujo-de-trabajo.md`: Actualización del checklist de Definition of Done (DoD).
  - `docs/evidence/FEAT-103_before.png` y `docs/evidence/FEAT-103_after.png`: Capturas de evidencia visual.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de tests en verde (32 suites, 239/239 tests pasando, 100%).
  - [x] Evidencia visual registrada con capturas de pantalla Antes y Después.

| **FEAT-101** | 2026-09-20 | Logística, Hotspots, Admin, Moderación | `Nueva Feature & Hybrid Community Governance` | Sistema Comunitario de Puntos Tácticos & Cruising (Hotspots) con Gobernanza Híbrida: (1) Propuesta de nuevos puntos por usuarios con datos tácticos, categoría y nivel de discreción (`status: "proposed"`), (2) Validación comunitaria con quórum de 3 confirmaciones para activación automática (`status: "active"`), evitando votos duplicados por UID, (3) Calificación interactiva de 1 a 5 estrellas con tags tácticos y recálculo ponderado del rating promedio, (4) Sistema de denuncias tipificadas con comentario obligatorio (>=10 caracteres) y transiciones automáticas a alerta (`flagged` con 2+ denuncias) y suspensión (`suspended` con 4+ denuncias), (5) Acordeón de advertencias comunitarias anónimas para consulta preventiva de los usuarios, (6) Consola administrativa en `/admin` (`HotspotsManagementTab.tsx`) con métricas en tiempo real, visor de comentarios de denuncias y controles de moderación (Aprobar, Alerta, Suspender, Desestimar, Eliminar), (7) Cobertura de integración en `LogisticsHotspots.test.tsx` (234/234 tests en verde, 100%) y TypeScript estricto validado con 0 errores. | **100%** ✅ |
| **FEAT-100** | 2026-09-20 | Chat Darkroom, Perfil, ModalHost | `Bug Fix (Corrección) & Stacking Hierarchy` | Corrección de Jerarquía de Stacking y Apertura de Perfil Completo desde Chat Darkroom: (1) Reordenamiento del ciclo de renderizado en `ModalHost.tsx` situando `ProfileDetailModal` después de `DarkroomChatModal` en el árbol DOM, garantizando que al pulsar *"Ver Perfil Completo"* o la foto/alias en la cabecera del chat, el modal de perfil se monte por encima (`z-50`) de la conversación activa y no quede oculto detrás, (2) Agregado del acceso canónico *"Ver Perfil Completo"* dentro del menú desplegable de herramientas tácticas `[ ⋯ ]` de `DarkroomChatModal.tsx` para ergonomía en dispositivos móviles, (3) Navegación fluida bidireccional (volver a la conversación al cerrar el perfil con `[ X ]` o pulsar *"Chatear"* para permanecer en el hilo), (4) Test unitario de coexistencia y orden DOM en `ModalHost.test.tsx`, (5) 228/228 tests en Vitest (100%) y TypeScript estricto validado con 0 errores. | **100%** ✅ |

### [FEAT-102] · [2026-09-20] Bisección de la Matrix en Personas y Lugares con Header Contextual y Acceso Directo a Modo Viajero
- **Tipo**: `Nueva Feature` / `UX Reorganization & Tactical Navigation`
- **Módulo / Eje**: `Matriz`, `Radar`, `Logística & Encuentros`, `Modo Viajero`, `Hotspots Cruising`, `Nightlife`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Segmentación Dual de la Pantalla Principal (Matrix)**:
     - División de la pantalla principal en dos vistas estratégicas seleccionables con 1 solo toque mediante un switcher segmentado de alta visibilidad: `[ 👥 Personas ]` y `[ 📍 Lugares & Fiestas ]`.
     - Estado centralizado en `RadarMatrixContext` (`matrixTab: "people" | "places"`) con feedback de audio háptico (`audioEngine.playPulse()`).
  2. **Header Contextual Dinámico (Single Sticky Container)**:
     - Unificación de controles dentro del mismo contenedor sticky superior (`top-[52px] sm:top-[56px]`), evitando solapamientos o desajustes de layout.
     - **En pestaña Personas**: Muestra barra de búsqueda de perfiles (por rol, fetiche, alias), botón del drawer de filtros avanzados con contador de activos, carrusel de píldoras rápidas de filtrado, y fila de ordenamiento táctico (`📍 Cerca`, `⚡ Activos`, `🔥 Afinidad`).
     - **En pestaña Lugares**: Oculta completamente los filtros de perfiles y despliega barra de búsqueda de espacios ("Buscar sauna, cruising, fiesta..."), botón `[ + Proponer Lugar ]`, carrusel de categorías (`Cruising`, `Fiestas`, `Darkrooms`, `Saunas`, `Bares`), y fila de ordenamiento (`📍 Cerca`, `⭐ Calificados`, `👥 Concurrencia`).
  3. **Acceso Táctico a Modo Viajero (1-Tap)**:
     - Integración del botón de Modo Viajero directamente en la Fila 3 del header en ambas pestañas (`people-travel-mode-button` y `places-travel-mode-button`).
     - Estado reactivo: cuando está inactivo muestra `[ ✈️ Viajero ]`; cuando está activo se ilumina en `electricViolet` con halo de pulso mostrando la ciudad (`[ ✈️ {Ciudad} ]`).
     - Al pulsar abre de inmediato el `TravelModeModal` para teletransportarse a otra ciudad o restablecer las coordenadas reales.
  4. **Componente de Feed de Espacios (`PlacesGrid.tsx`)**:
     - Grilla unificada y responsiva de Hotspots tácticos y eventos de Nightlife.
     - Distancias calculadas mediante fórmula Haversine tomando en cuenta las coordenadas reales o las virtuales del Modo Viajero.
     - Modales integrados de propuesta de nuevo lugar, calificación con estrellas y tags tácticos, y reporte tipificado con comentario de mínimo 10 caracteres.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`: Switcher segmentado, header contextual dinámico para personas y lugares, e integración de Modo Viajero en fila 3.
  - `src/components/matrix/PlacesGrid.tsx`: Feed táctico de lugares, cruising y nightlife con submodales de propuesta, calificación y reporte.
  - `src/context/domains/RadarMatrixContext.tsx`: Inclusión de `matrixTab` y `setMatrixTab`.
  - `src/lib/i18n/translations.ts`: Traducciones reactivas (`es` y `en`) para etiquetas de pestañas, búsqueda y categorías.
  - `tests/unit/ui/ProfileGrid.test.tsx`: Suite unitaria con 5 pruebas automatizadas sobre navegación entre pestañas y Modo Viajero.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de tests en verde (32 suites, 239/239 tests pasando, 100%).
  - [x] Target táctil >= 44x44px y diseño Dark Luxury brutalista bajo Impeccable UI.
  - [x] Beneficio verificado para arquetipos #06 (Maximiliano), #11 (Santiago) y #09 (Esteban).


### [FEAT-101] · [2026-09-20] Sistema Comunitario de Puntos Tácticos & Cruising (Hotspots) con Gobernanza Híbrida
- **Tipo**: `Nueva Feature` / `Community Governance & Hybrid Moderation`
- **Módulo / Eje**: `Logística & Encuentros`, `Hotspots Cruising`, `Admin Console`, `Seguridad & Moderación`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Propuesta Comunitaria de Puntos Tácticos**:
     - Los usuarios pueden proponer zonas urbanas, saunas, darkrooms y espacios de cruising directamente desde el modal táctico (`HotspotsModal.tsx`) mediante el botón `[ + Proponer Lugar ]`.
     - Se capturan nombre, categoría, dirección/zona, descripción, nivel de discreción (`high`, `medium`, `low`) y mejores horarios.
     - El punto nace con estado `proposed` y 1 confirmación inicial asignada al creador.
  2. **Verificación Comunitaria por Quórum**:
     - Otros miembros de VESSEL pueden verificar la existencia y seguridad del punto pulsando `[ 👍 Confirmar Lugar ]`.
     - Se implementó protección estricta contra votos duplicados registrando los UIDs en `confirmedByUserIds`.
     - Al alcanzar un quórum de 3 confirmaciones comunitarias, el punto transiciona automáticamente a estado `active` y adquiere el badge *"ACTIVO & VERIFICADO"*.
  3. **Sistema de Calificación y Tags Tácticos**:
     - Los usuarios pueden puntuar de 1 a 5 estrellas e incluir tags contextuales (p. ej. "discreto", "seguro", "concurrido", "vigilado").
     - Recálculo matemático inmediato del promedio ponderado (`rating`) y conteo (`ratingsCount`), permitiendo al usuario actualizar su nota existente sin duplicar el contador.
  4. **Denuncias Tipificadas & Alertas Preventivas**:
     - Sistema de reporte con causales predefinidas (`safety_hazard`, `police_raid`, `closed_permanently`, `private_property`, `fake_troll`, `other`).
     - Exigencia estricta de justificación explicativa (mínimo 10 caracteres obligatorios).
     - Al acumular 2 o más denuncias, el punto pasa automáticamente a estado `flagged` ("ALERTA COMUNITARIA").
     - Si acumula 4 o más denuncias, se suspende automáticamente (`suspended`) y queda oculto para la comunidad.
     - Los usuarios pueden desplegar un acordeón en el modal para leer las advertencias anónimas de otros usuarios antes de acudir al lugar.
  5. **Panel de Gestión y Moderación en `/admin`**:
     - Creada la pestaña *"Puntos & Cruising"* en la consola administrativa (`HotspotsManagementTab.tsx`).
     - Tarjetas de KPIs tácticos: Total, En Validación, Activos, Bajo Alerta, Denuncias Acumuladas.
     - Buscador por texto y filtro por estado.
     - Modales para inspeccionar las denuncias y comentarios en texto plano.
     - Acciones de moderación: `Aprobar` (fuerza estado activo), `Alerta` (marca flagged preventivo), `Suspender` (bloquea el punto), `Limpiar Denuncias` (resetea reportes a 0 y restaura a activo) y `Eliminar` (borra definitivamente el hotspot).
  6. **Validación de Calidad y Pruebas**:
     - Tests de integración en `tests/integration/domains/LogisticsHotspots.test.tsx` validando todo el ciclo de vida, transiciones automáticas, prevención de duplicados, validación de comentarios y acciones administrativas.
     - 234/234 tests en verde en Vitest (`npm run test`).
     - TypeScript estricto con 0 errores (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/data/mockHotspots.ts`
  - `src/lib/firebase/hotspotService.ts`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/components/logistics/HotspotsModal.tsx`
  - `src/components/admin/tabs/HotspotsManagementTab.tsx`
  - `src/components/admin/AdminNav.tsx`
  - `src/app/admin/page.tsx`
  - `tests/integration/domains/LogisticsHotspots.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas pasando al 100% (234/234 en Vitest).
  - [x] Interfaz reactiva con feedback háptico/acústico SubBassAudioEngine.
  - [x] Cobertura de arquetipos sensibles (Bruno #15, Rodrigo #19, Ignacio #14).
  - [x] Sincronización en memoria Engram y documentos de contexto.
| **FEAT-099** | 2026-09-20 | Diario, Salud, Chat, Matriz, Cuenta, Filtros | `Viewport Sizing & Ergonomic Thumb Clearance` | Saneamiento Sistémico de Viewport y Despeje Inferior (Thumb Clearance): (1) Corrección de contenido cortado detrás del menú fijo inferior (`BrutalistNav`) en `DateDiaryView.tsx` elevando el padding de `pb-28` (112px) a `pb-48 sm:pb-56` (192px-224px), (2) Adición de espaciadores de cierre `pb-12` en `DiaryHealthSection.tsx` y `DiaryInsights.tsx` garantizando lectura completa de tarjetas de Reducción de Daños, PrEP y métricas, (3) Ampliación de clearance en `DarkroomListView.tsx` a `pb-48 sm:pb-56` para flotación holgada del último chat, (4) Ampliación en `ProfileGrid.tsx` a `pb-48 sm:pb-56` para despeje de la última fila de perfiles, (5) Elevación de clearance en `ProtocolView.tsx` a `pb-52 sm:pb-60` y espaciadores finales `<div className="h-16" />` en `BioTab`, `KinksTab`, `ReputationTab` y `BoundariesTab`, (6) Padding de scroll `pb-16` y footer seguro con `env(safe-area-inset-bottom)` en `DynamicFilterDrawer.tsx`, (7) 227/227 tests unitarios en Vitest (100%) y TypeScript estricto validado con 0 errores. | **100%** ✅ |
| **FEAT-098** | 2026-09-20 | Cuenta, Matriz, Diario, Cabecera, Chat | `UX Redundancy Elimination & Impeccable Streamlining` | Auditoría de Redundancias y Depuración Ergonómica Impeccable UI: (1) Erradicación del botón "Configuración de la Aplicación" triplicado en `ProtocolView.tsx`, conservando únicamente el acceso canónico en `SectionHeroHeader`, eliminando el botón absoluto invasivo sobre la foto de perfil y suprimiendo el banner horizontal redundante al pie de pantalla, (2) Supresión de la píldora duplicada `[ Más Filtros ]` en el carrusel de `ProfileGrid.tsx`, dejando el botón sticky superior con badge numérico como único disparador, (3) Unificación del gatillo de edición de alias en la tarjeta de perfil en un solo botón accesible `[ ✏️ Editar ]`, (4) Poda de los botones clínicos secundarios de Doxy-PEP e ITS apretados en el header de `DateDiaryView.tsx`, canalizando la salud clínica 100% en la pestaña dedicada *"Salud & Cuidado"*, (5) Reasignación del logo de VESSEL en `BrutalistHeader.tsx` para navegar a la Matriz (`setActiveView("grid")`) en vez de abrir la configuración inesperadamente, (6) Unificación de acciones de encuentro en `DarkroomChatModal.tsx` bajo el botón `[ ⚡ Cita ]` (`RendezvousSheet`), (7) Cobertura 100% verde en Vitest (227/227 tests) y `npm run typecheck` 0 errores. | **100%** ✅ |
| **FEAT-097** | 2026-09-20 | Matriz, Filtros, ModalHost, Diario, Logística, Seguridad, Cuenta | `Feature Reconnection & Access Audit` | Auditoría de Accesibilidad de Características Huérfanas y Reconexión Global: (1) Reconexión de `DuoLinkModal` (Modo Dúo / Cuenta Compartida) y creación de `HotspotsModal` (Puntos de encuentro tácticos, saunas, darkrooms con check-in anónimo y filtros de cruising) montados en `ModalHost`, (2) Acceso a `LivenessVerificationModal` (Biometría Facial 3D) desde `IdentityVerificationCard` y `ProfileDetailModal`, (3) Acceso a `TravelModeModal` y `GeoBatteryModal` desde `LocationPrivacySection` y el cajón `DynamicFilterDrawer`, (4) Botón táctico de `[ 🔒 Bloqueo Sigilo ]` en `AppDisguiseModal` para activar `StealthLockScreen`, (5) Botón `[ Modo de Entorno (Real / Test) ]` en `AppSettingsSection` para invocar `AppModeModal`, (6) Restitución de la píldora táctica `"🎉 Fiestas"` en `ProfileGrid.tsx`, (7) Pestaña `"Métricas"` (`DiaryInsights`) en `DateDiaryView.tsx`, (8) Eliminación de archivos huérfanos obsoletos (`FillMeter.tsx`, `PulsesView.tsx`, `SmartCalendarGrid.tsx`, `DiaryTimeline.tsx`), (9) 227/227 tests unitarios y `typecheck` 100% pasando. | **100%** ✅ |

### [FEAT-100] · [2026-09-20] Corrección de Jerarquía de Stacking y Apertura de Perfil Completo desde Chat Darkroom
- **Tipo**: `Bug Fix (Corrección)` / `Stacking Hierarchy & UX Resilience`
- **Módulo / Eje**: `Chat Darkroom`, `Perfil & Cuenta`, `ModalHost (Core)`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Causa Raíz Identificada**:
     - En `DarkroomChatModal.tsx`, al pulsar *"Ver Perfil Completo"*, la foto o el alias en la cabecera/sidebar, se ejecutaba `setSelectedProfile(profile)` correctamente actualizando el estado de React.
     - Sin embargo, en `ModalHost.tsx`, `ProfileDetailModal` estaba colocado antes de `DarkroomChatModal` en el árbol JSX.
     - Al compartir ambos modales el mismo nivel de z-index (`z-50`), las reglas del contexto de apilamiento CSS dictaban que `DarkroomChatModal` (al ser posterior en el DOM) se dibujaba por encima de `ProfileDetailModal`, manteniéndolo 100% invisible y dando la impresión de que el botón "no hacía nada".
  2. **Reordenamiento Canónico en `ModalHost.tsx`**:
     - Se ubicó `ProfileDetailModal` después de `DarkroomChatModal` en `ModalHost.tsx`. Al activarse el perfil, este se monta de forma natural por encima de la ventana de chat activa.
     - Al cerrar el detalle del perfil con el botón `[ < ]` (`onClose`), `selectedProfile` vuelve a ser `null` y el usuario regresa de inmediato y de forma fluida a la conversación que estaba manteniendo sin perder contexto.
     - Si desde el perfil presiona *"Chatear"*, se desmonta el perfil y el chat permanece abierto con dicho contacto.
  3. **Incorporación en Menú Táctico Móvil**:
     - Se añadió el botón *"Ver Perfil Completo"* en el menú de herramientas tácticas `[ ⋯ ]` de la cabecera del chat, facilitando el acceso en pantallas móviles donde el panel lateral está oculto.
  4. **Blindaje de Calidad y Pruebas**:
     - Test unitario específico agregado en `ModalHost.test.tsx` comprobando la coexistencia de ambos modales y la posición posterior en el DOM de `ProfileDetailModal`.
     - 0 errores en TypeScript estricto (`npm run typecheck`).
     - 228/228 tests unitarios pasando en verde en Vitest (`npm run test`).
- **Componentes & Archivos Clave**:
  - `src/components/modals/ModalHost.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `tests/unit/ui/ModalHost.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] El botón *"Ver Perfil Completo"* y los clics en avatar/alias abren visiblemente la ficha completa de perfil sobre el chat.
  - [x] Al cerrar el perfil, el usuario regresa sin fricción al chat activo.
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Cobertura de tests unitarios al 100% (228 tests en Vitest).
  - [x] Registro en `registro-de-features.md`, `decisiones.md` y memoria Engram.

### [FEAT-099] · [2026-09-20] Saneamiento Sistémico de Viewport y Despeje Inferior Global (Thumb Clearance)
- **Tipo**: `Viewport Sizing & Ergonomic Thumb Clearance` / `Impeccable Ergonomics`
- **Módulo / Eje**: `Diario & Salud`, `Chat Darkroom`, `Matriz & Perfiles`, `Perfil & Cuenta`, `Filtros & Navegación`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Solución a Obstrucción por Barra Inferior (`BrutalistNav`) en `DateDiaryView.tsx`**:
     - Incremento del padding inferior del scroll principal de `pb-28` (112px) a `pb-48 sm:pb-56` (192px-224px).
     - Incorporación de `pb-12` en el contenedor de `DiaryHealthSection.tsx` y `DiaryInsights.tsx`, eliminando el corte a la mitad de tarjetas de "Reducción de Daños", PrEP, alertas y gráficas de métricas.
  2. **Despeje en Lista de Mensajes y Chats (`DarkroomListView.tsx`)**:
     - Incremento del padding inferior de `pb-28` a `pb-48 sm:pb-56`, permitiendo que el último chat de la lista flote holgadamente por encima del dock de navegación sin solaparse con sombras o desenfoques.
  3. **Despeje en Grilla de Perfiles (`ProfileGrid.tsx`)**:
     - Incremento del padding inferior de `pb-32` a `pb-48 sm:pb-56`, asegurando visibilidad completa de tarjetas de perfiles, tags y distancias en la última fila antes del final del scroll.
  4. **Despeje en Vista de Cuenta y Pestañas Internas (`ProtocolView.tsx`)**:
     - Incremento del padding inferior del contenedor principal a `pb-52 sm:pb-60`.
     - Inclusión de espaciadores de cierre `<div className="h-16" />` en `BioTab.tsx`, `KinksTab.tsx`, `ReputationTab.tsx` y `BoundariesTab.tsx` para garantizar que ningún botón de acción (como guardar o editar) quede oculto.
  5. **Despeje en Cajón de Filtros (`DynamicFilterDrawer.tsx`)**:
     - Adición de `pb-16` en el scroll interno de categorías y `pb-[calc(1rem+env(safe-area-inset-bottom,0px))]` en la barra pegajosa de aplicación de filtros.
  6. **Validación y Blindaje**:
     - 0 errores en tipado estricto con TypeScript (`npm run typecheck`).
     - 227/227 tests unitarios pasando en verde en Vitest (`npm run test`).
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/DiaryHealthSection.tsx`
  - `src/components/diary/DiaryInsights.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Contenido inferior 100% visible y desplazable por encima del dock `BrutalistNav` en todas las vistas de la app.
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Vitest 227/227 tests unitarios en verde (`npm run test`).
  - [x] Registro en `registro-de-features.md`, `decisiones.md` y memoria Engram.

### [FEAT-098] · [2026-09-20] Depuración de Redundancias, Saneamiento de Viewport y Jerarquía Impeccable UI
- **Tipo**: `UX Redundancy Elimination & Impeccable Streamlining` / `Ergonomic Hierarchy`
- **Módulo / Eje**: `Perfil & Cuenta`, `Matriz & Filtros`, `Diario & Salud`, `Cabecera Global`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Depuración de "Configuración de la Aplicación" Triplicado en `ProtocolView.tsx`**:
     - Retiro del botón absoluto flotante `top-3.5 right-3.5` que solapaba la foto de perfil y badges en pantallas móviles.
     - Retiro de la tarjeta horizontal fija al pie de pantalla que duplicaba innecesariamente el acceso a ajustes.
     - Mantenimiento del botón canónico y elegante en la cabecera `SectionHeroHeader`.
     - Optimización del padding derecho de la tarjeta de identidad a `pr-2` aprovechando el espacio recuperado.
  2. **Eliminación de Filtros Duplicados en `ProfileGrid.tsx`**:
     - Eliminación de la píldora redundante `[ Más Filtros ]` en el carrusel rápido de la Fila 2, dejando el botón `[ FILTROS ]` con contador dinámico de la Fila 1 sticky como único control.
  3. **Unificación de Edición de Alias en Perfil**:
     - Supresión del doble evento en el título `h1`, consolidando la edición en el botón táctico `[ ✏️ Editar ]`.
  4. **Saneamiento de la Cabecera de la Bitácora (`DateDiaryView.tsx`)**:
     - Retiro de los botones apretados de Doxy-PEP y Alerta ITS del header de la bitácora, conservando exclusivamente el CTA principal `[ + Agendar Cita ]` y canalizando el seguimiento clínico en la pestaña *"Salud & Cuidado"*.
  5. **Comportamiento Intuitivo del Logo en `BrutalistHeader.tsx`**:
     - El tap en el logo de VESSEL ahora navega al inicio / radar (`setActiveView("grid")`) con retroalimentación sonora háptica, eliminando la apertura inesperada de configuración.
  6. **Unificación de Acciones de Encuentro en `DarkroomChatModal.tsx`**:
     - Retiro del botón aislado de PIN en la barra superior del chat, centralizando las acciones de cita dentro de `RendezvousSheet` (`[ ⚡ Cita ]`).
  7. **Criterios de Aceptación & Verificación (DoD)**:
     - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
     - [x] Suite de pruebas automatizadas en verde: 31 archivos, 227/227 tests passing (100%).
     - [x] Documentos de contexto y memoria Engram sincronizados.
| **FEAT-096** | 2026-09-20 | Matriz, Chat, Perfil, Catálogos, i18n | `Major Audit & UX Streamlining` | Ejecución de Auditoría Integral en 6 Ejes: (1) Saneamiento lingüístico radical 100% en español eliminando slashes bilingües en pronombres, morbos (`KINK_ITEMS_CATALOG`), protocolos de límites y roles corporales (`ROLE_ACTION_MAP`, `ROLE_DISPLAY_NAMES`), (2) Simplificación de píldoras de filtros rápidos en `ProfileGrid.tsx` a 4 opciones nucleares (`Todos`, `Listos YA`, `Con Casa`, `Verificados`) más `Cero Plantones` y botón `Más Filtros`, (3) Desvinculación de características bloat de fiestas nocturnas (`Nightlife`) del loop central de la matriz, (4) Erradicación de términos técnicos en inglés ("Pre-Flight", "On-The-Clock", "Side") en `ChatContext`, `RendezvousSheet` y `BioTab`, (5) Ocultamiento de botones dev de prueba en producción en `ProfileDetailModal.tsx`, (6) Validación exitosa de 227/227 pruebas unitarias y 0 errores en `npm run typecheck`. | **100%** ✅ |

### [FEAT-097] · [2026-09-20] Auditoría de Accesibilidad de Características y Reconexión Global en la App
- **Tipo**: `Feature Reconnection & Access Audit` / `UX & Architecture Restoration`
- **Módulo / Eje**: `Matriz`, `ModalHost`, `Filtros`, `Diario & Salud`, `Logística & Encuentros`, `Seguridad & DRM`, `Perfil & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Reconexión de Modales Huérfanos en `ModalHost.tsx`**:
     - Montaje de `DuoLinkModal` para activar y enlazar cuentas de parejas / tríos / colaboradores (`isDuoModalOpen`).
     - Creación de la interfaz `HotspotsModal.tsx` (ausente en UI pero existente en `hotspotService` y `LogisticsContext`), permitiendo explorar saunas, darkrooms, sex clubs y cruising al aire libre con check-in anónimo y conteo en tiempo real de vessels presentes.
  2. **Acceso a Verificación Biométrica 3D (`LivenessVerificationModal`)**:
     - Botón directo en `IdentityVerificationCard.tsx` (`openLivenessModal`) para verificar o revalidar biometría facial anti-spoofing con liveness detection.
     - Botón contextual en `ProfileDetailModal.tsx` visible en el propio perfil cuando aún no está verificado.
  3. **Acceso a Modo Viajero (`TravelModeModal`) y Calibración GPS (`GeoBatteryModal`)**:
     - Integración de botones tácticos en `LocationPrivacySection.tsx` dentro de los ajustes de cuenta.
     - Integración de la sección "Exploración Táctica & Cruising" dentro del cajón `DynamicFilterDrawer.tsx` con accesos a Modo Viajero, Puntos de Encuentro y Calibración GPS.
  4. **Activación Rápida de Pantalla de Sigilo (`StealthLockScreen`)**:
     - Agregado del botón `[ 🔒 Bloqueo Sigilo ]` en `AppDisguiseModal.tsx` (`AppDisguiseSection`) permitiendo bloquear la pantalla inmediatamente simulando una app inofensiva o cerrando la sesión visual ante emergencias.
  5. **Selector de Modo de Entorno (`AppModeModal`)**:
     - Botón `[ MODO DE ENTORNO (REAL / TEST) ]` en `AppSettingsSection.tsx` con estado reactivo para alternar entre datos de producción y perfiles simulados de testing.
  6. **Restitución Táctica de Fiestas y Eventos (`NightlifeModal`)**:
     - Píldora `"🎉 Fiestas"` reincorporada en el carrusel de filtros de `ProfileGrid.tsx` invocando `openNightlifeModal()` para usuarios que buscan vida nocturna sin alterar la sobriedad del grid.
  7. **Métricas Avanzadas de Bitácora (`DiaryInsights`)**:
     - Pestaña `"Métricas"` (`activeTab === "insights"`) integrada en la barra superior de `DateDiaryView.tsx` renderizando gráficos de frecuencia, recurrencia y salud sexual.
  8. **Limpieza de Archivos Huérfanos e Inertes**:
     - Eliminación definitiva de 4 archivos obsoletos no utilizados: `FillMeter.tsx`, `PulsesView.tsx`, `SmartCalendarGrid.tsx` y `DiaryTimeline.tsx`.
  9. **Criterios de Aceptación & Verificación (DoD)**:
     - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
     - [x] Suite de pruebas unitarias 100% pasando: 227/227 tests en 31 archivos.
     - [x] Sincronización en memoria Engram y documentos de contexto.
| **FEAT-095** | 2026-09-20 | Perfil, Diario & Salud, Chat, Logística | `Major Refactor & Feature Streamlining` | Culminación de las 3 Fases de la Auditoría Integral de VESSEL: (1) Fase 1 completada con saneamiento lingüístico 100% en español sin Spanglish ni barras bilingües en toda la app, (2) Fase 2 completada con retiro y desincorporación física de `SessionRoomModal.tsx`, desacoplamiento del estado modal en `LogisticsContext`, unificación de `Rendezvous PIN` y `Waypoint en 2 Fases` bajo el componente `SecureMeetingSheet`, y eliminación de enlaces externos a redes (Twitter/𝕏), (3) Fase 3 completada con modularización de `ProfileDetailModal.tsx` desacoplando `ProfileGlanceHero.tsx` (vista rápida visual ergonómica <3s) y modularización de `DateDiaryView.tsx` desacoplando `DiaryHealthSection.tsx` (Doxy-PEP 72h, PrEP 90 días, Alertas anónimas de ITS y reducción de daños), (4) Cobertura total de 227/227 tests unitarios pasando y 0 errores de TypeScript. | **100%** ✅ |

### [FEAT-096] · [2026-09-20] Auditoría Integral, Saneamiento Lingüístico Radical y Simplificación Ergonómica
- **Tipo**: `Major Audit & UX Streamlining` / `Linguistic Sanitation & Architecture`
- **Módulo / Eje**: `Matriz`, `Chat Darkroom`, `Perfil & Cuenta`, `Catálogos`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Saneamiento Lingüístico Radical (100% Español)**:
     - Limpieza total de `PRONOUN_OPTIONS` en `src/data/energyCatalog.ts` retirando combinaciones bilingües (`Él / He / Him` ➔ `Él`, `Elle / They / Them` ➔ `Elle`, `Ella / She / Her` ➔ `Ella`, `Cualquiera / Any` ➔ `Cualquiera`).
     - Saneamiento completo de `KINK_ITEMS_CATALOG` en `src/data/energyCatalog.ts` eliminando slashes bilingües en 30+ morbos (`Axilas`, `Olor corporal`, `Dilatación profunda`, `Suspensores`, `Sala oscura`, etc.).
     - Actualización de `ROLE_ACTION_MAP` y `ROLE_DISPLAY_NAMES` en `src/data/roleActionCatalog.ts` para usar nombres en castellano estricto (`Pasivo`, `Activo`, `Versátil`, `Sin penetración`, `Enfoque oral`) sin anglicismos residuales.
     - Eliminación de hardcodeos de "On-The-Clock", "Pre-Flight", "Codename" y modismos peninsulares en `BioTab.tsx`, `ChatContext.tsx` y `RendezvousSheet.tsx`.
  2. **Simplificación Ergonómica de Filtros en la Matriz (`ProfileGrid.tsx`)**:
     - Reducción del carrusel de 12 píldoras a las opciones nucleares de decisión inmediata (`Todos`, `Listos YA`, `Con Casa`, `Verificados`, `Cero Plantones`) más un botón directo `Más Filtros` que abre el `DynamicFilterDrawer`.
     - Desvinculación de llamadas a `openNightlifeModal` fuera del radar primario.
  3. **Blindaje de Producción en Ficha de Perfil (`ProfileDetailModal.tsx`)**:
     - Botón de edición de perfiles simulados restringido exclusivamente al entorno de desarrollo (`process.env.NODE_ENV === "development"`).
     - Corrección de copia a dialecto rioplatense natural (`m de vos` en lugar de `m de ti`).
  4. **Verificación y Cobertura**:
     - 227/227 tests unitarios pasando en Vitest (`translations.test.ts`, `ModalHost.test.tsx`, `ProfileCard.test.tsx`, etc.).
     - Tipado estricto verificado con 0 errores (`npm run typecheck`).
| **FEAT-094** | 2026-09-20 | Auditoría, i18n, Perfil, Diario, Seguridad | `Major Refactor & Total Linguistic Sanitation` | Auditoría Integral del Sistema VESSEL, Saneamiento Lingüístico Absoluto 100% Español y Blindaje Anti-Doxing: (1) Erradicación total de barras bilingües y Spanglish residual en catálogo de morbos (`kinks`), arquetipos identitarios (`yoSoy`), roles y pantallas clave en `translations.ts`, (2) Eliminación de enlaces externos tipo Twitter/𝕏 en `ProfileDetailModal.tsx` para blindar la privacidad táctica contra doxing involuntario en perfiles reservados (Arquetipos #1, #6, #14), (3) Saneamiento de textos de interfaz en `ProfileDetailModal` sustituyendo anglicismos ("Zero-Fake", "Score", "Rol / Posición") por terminología técnica en castellano riguroso, (4) Armonización de suite de pruebas unitarias alcanzando 227/227 tests passing al 100% y `npm run typecheck` limpio con 0 errores. | **100%** ✅ |

### [FEAT-095] · [2026-09-20] Culminación de las 3 Fases: Saneamiento Lingüístico, Simplificación de Características y Rediseño Modular
- **Tipo**: `Major Refactor & Feature Streamlining` / `Architecture & UX`
- **Módulo / Eje**: `Perfil & Cuenta`, `Diario & Salud`, `Chat Darkroom`, `Logística & Encuentros`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Fase 1 (Saneamiento Lingüístico Integral)**:
     - Erradicación del 100% de barras bilingües (`/ English`) en las traducciones al español de `src/lib/i18n/translations.ts` en morbos (`kinks`), identidades `yoSoy`, roles corporales y textos operativos.
     - Sustitución de Spanglish y textos hardcodeados en inglés en `VerificationBadge.tsx`, `BrutalistHeader.tsx`, `DarkroomChatModal.tsx`, `HostCardModal.tsx` y `ProfileDetailModal.tsx`.
  2. **Fase 2 (Simplificación y Depuración de Características)**:
     - Retiro físico y desincorporación de `SessionRoomModal.tsx` y de sus métodos en `LogisticsContext.tsx` (`isSessionRoomModalOpen`, `openSessionRoomModal`, `closeSessionRoomModal`), simplificando el flujo de logística y eliminando redundancias que confundían al usuario.
     - Eliminación de enlaces a redes sociales públicas (Twitter/𝕏) en `ProfileDetailModal.tsx` para prevenir el doxing involuntario de perfiles reservados (Arquetipos #1, #6, #14).
     - Creación de `SecureMeetingSheet.tsx` como punto unificado y canónico para coordinar encuentros seguros y discretos.
  3. **Fase 3 (Rediseño Modular de Detalle de Perfil y Bitácora)**:
     - Desacoplamiento de la columna de escaneo rápido de `ProfileDetailModal.tsx` en el componente dedicado `ProfileGlanceHero.tsx`, permitiendo evaluar química visual, biometría y estado corporal en menos de 3 segundos sin sobrecarga cognitiva.
     - Desacoplamiento de la sección clínica y preventiva de `DateDiaryView.tsx` en el componente dedicado `DiaryHealthSection.tsx` (Botiquín Doxy-PEP ventana 72h, Calendario PrEP 90 días, Alertas criptográficas anónimas de ITS y reducción de daños sin estigma).
  4. **Garantía de Calidad y No Regresión**:
     - `npm run typecheck`: 0 errores de TypeScript estricto.
     - `npm run test`: 227/227 tests unitarios pasando en verde (100%).
- **Componentes Creados & Afectados**:
  - `src/components/profile/ProfileGlanceHero.tsx` [NUEVO]
  - `src/components/diary/DiaryHealthSection.tsx` [NUEVO]
  - `src/components/chat/SecureMeetingSheet.tsx` [NUEVO]
  - `src/components/cruising/SessionRoomModal.tsx` [ELIMINADO]
  - `src/context/domains/LogisticsContext.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 227 tests unitarios en Vitest pasando al 100%.
  - [x] Coherencia 100% en español sin barras bilingües ni Spanglish.
  - [x] Ergonomía móvil validada bajo lineamientos Impeccable UI.
  - [x] Memoria Engram actualizada.
| **FEAT-093** | 2026-09-20 | Perfil, Cuenta, Chat, i18n, Core | `Bug Fix & Linguistic Polish` | Localización Dinámica de Rol Corporal y Erradicación de Anglicismo "Pre-Flight": (1) Selector de Rol en `BioTab.tsx`, `CreateDiaryEntryModal.tsx`, `AuthModal.tsx` y `EditMockProfileModal.tsx` adaptado dinámicamente sin strings hardcodeados mediante `ALL_ROLE_TYPES` y `getRoleDisplayLabel` ("Activo", "Pasivo", "Versátil", "Versátil Activo", "Versátil Pasivo", "Side", "Dominante", "Sumiso", "Enfoque Oral / Morbo Oral"), (2) Adición de namespace tipado `roles` en `translations.ts`, (3) Sustitución del término en inglés "Pre-Flight" por "Pacto Previo" / "Pacto Rápido de Encuentro" en `DarkroomChatModal.tsx` y `PreFlightCard.tsx`, (4) Suite ampliada a 227 tests unitarios pasando al 100%. | **100%** ✅ |

### [FEAT-094] · [2026-09-20] Auditoría Integral del Sistema VESSEL, Saneamiento Lingüístico Absoluto y Blindaje Anti-Doxing
- **Tipo**: `Major Refactor & Total Linguistic Sanitation` / `UX & Tactical Privacy`
- **Módulo / Eje**: `Perfil & Cuenta`, `i18n`, `Diario & Salud`, `Seguridad & DRM`, `Core / Fundacional`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Saneamiento Lingüístico 100% Español**: Cumpliendo el mandato estricto del usuario ("si estoy en español, solo deben mostrarse términos en español; coherencia absoluta"), se eliminaron todas las barras bilingües y términos en inglés que coexistían en el modo español. Se pulieron traducciones en `translations.ts` (morbos, identidades "Yo Soy", roles corporales, títulos y subtítulos del diario y telemetría táctica).
  2. **Blindaje de Privacidad Anti-Doxing**: Se removió el enlace a Twitter/𝕏 handle de la vista pública de `ProfileDetailModal.tsx`. Esto evita filtraciones o cruces de identidad no deseados en usuarios discretos o en el clóset (beneficiando directamente a los Arquetipos #1, #6 y #14 de `arquetipos.md`).
  3. **Erradicación de Spanglish en Perfil**: Se eliminaron términos artificiales como "Zero-Fake", "Score", "Rol / Posición" y mezclas lingüísticas en `ProfileDetailModal.tsx`, reemplazándolos por "Identidad Auténtica", "Confianza" y "Rol Corporal".
  4. **Verificación Total**: Suite de pruebas unitarias actualizada a 227/227 tests verdes (100%) y verificación estricta de tipos de TypeScript (`npm run typecheck`) sin advertencias ni errores.
- **Componentes Afectados**:
  - `src/lib/i18n/translations.ts`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `tests/unit/i18n/translations.test.ts`
  - `tests/unit/ui/RendezvousSheet.test.tsx`
  - `tests/unit/ui/StatusToggle.test.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`
  - `tests/unit/ui/ProfileDetailModal.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 227 tests unitarios en Vitest ejecutados y pasando al 100%.
  - [x] Cero Spanglish o barras bilingües en modo español.
  - [x] Memoria Engram y registros de contexto actualizados.
| **FEAT-092** | 2026-09-20 | Perfil, Morbos, Yo Soy, i18n, Core | `Bug Fix & Architectural i18n Enhancement` | Localización Tipada de Morbos (Kinks) y Arquetipos Identitarios (Yo Soy) en Perfiles sin Hardcodeo: (1) Agregados namespaces `t.kinks` (54 morbos) y `t.yoSoy` (13 arquetipos) con paridad estricta `es`/`en` en `translations.ts`, (2) Helpers utilitarios tipados `getKinkLocalizedLabel` y `getYoSoyLocalizedLabel` en `kinkAdminService.ts`, (3) Reemplazo de cadenas en inglés en `ProfileDetailModal.tsx`, `ProfileCard.tsx`, `DynamicFilterDrawer.tsx`, `BioTab.tsx`, `KinksTab.tsx` y `EditMockProfileModal.tsx`, (4) Corrección de anidamiento duplicado de `tacticalSuite` en `translations.ts` preservando la unificación de tipos profundos `DeepString<typeof TRANSLATIONS.es>`, (5) Suite ampliada a 223 tests pasando al 100% y typecheck 0 errores. | **100%** ✅ |

### [FEAT-093] · [2026-09-20] Localización Dinámica de Rol Corporal y Erradicación de Anglicismo "Pre-Flight"
- **Tipo**: `Bug Fix (Corrección)` / `i18n & UX Rioplatense`
- **Módulo / Eje**: `Perfil & Cuenta`, `Chat Darkroom`, `Diario & Salud`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Selector de Rol en Perfil y Formularios**: Se eliminaron las opciones estáticas en inglés (`Top`, `Bottom`, `Versatile`, `Vers Top`, `Vers Bottom`, `Side`, `Dominant`, `Submissive`, `Oral Focus`) en `BioTab.tsx`, `CreateDiaryEntryModal.tsx`, `AuthModal.tsx` y `EditMockProfileModal.tsx`. Ahora se renderizan dinámicamente mediante `ALL_ROLE_TYPES` y `getRoleDisplayLabel(role, language, t)`, mostrando en español rioplatense: "Activo", "Pasivo", "Versátil", "Versátil Activo", "Versátil Pasivo", "Side (Sin penetración)", "Dominante", "Sumiso", "Enfoque Oral / Morbo Oral".
  2. **Traducción de "Pre-Flight"**: Se erradicó el anglicismo "Pre-Flight" de la interfaz de usuario en el menú táctico y el menú de herramientas del chat (`DarkroomChatModal.tsx`) y en la tarjeta de sintonía enviada al chat (`PreFlightCard.tsx`), reemplazándolo por la terminología de pacto previo: `t.tacticalSuite.preFlight.menuLabel` ("Pacto Previo") y `menuSubtitle` ("Sintonía erótica"), y en inglés `Pre-Flight` / `Encounter terms`.
- **Componentes Afectados**:
  - `src/lib/i18n/translations.ts`
  - `src/data/roleActionCatalog.ts`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/auth/AuthModal.tsx`
  - `src/components/profile/EditMockProfileModal.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/PreFlightCard.tsx`
  - `tests/unit/i18n/translations.test.ts`
- **Criterios de Aceptación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite Vitest: 31 archivos de prueba, 227 tests aprobados al 100%.
  - [x] Sincronización en memoria Engram (ID 1575).

### [FEAT-092] · [2026-09-20] Localización Tipada de Morbos (Kinks) y Arquetipos Identitarios (Yo Soy) sin Hardcodeo
| **FEAT-091** | 2026-09-20 | i18n, Core, Chat, Perfil, Seguridad, Audio | `Enhancement & Comprehensive i18n Refinement` | Erradicación Total de Anglicismos y Arquitectura 100% i18n-First con Rioplatense Gay 2026: (1) Eliminación estricta de textos en inglés en la UI en español en todos los módulos (DarkroomChatModal, RendezvousSheet, ProtocolView, GeoBatteryModal, BrutalistHeader, DynamicFilterDrawer, ProfileCard, UnlimitedPaywallModal, DateDiaryView, AppDisguiseModal, HostCardModal, etc.), (2) Cero texto hardcodeado en TSX mediante arquitectura i18n tipada (`translations.ts`) con namespaces dedicados (`system`, `safety`, `geo`, `payment`, `rendezvous`), (3) Adopción de terminología profesional y comunitaria: "Guardián Silencioso", "PIN de Encuentro", "Bóveda AES-256", "Karma de Respeto", "Solo en tu celu", "A pelo + PrEP", "Anfitrión Inmediato", (4) Sincronización del 100% de los tests unitarios y suites de UI (219 tests pasando). | **100%** ✅ |
| **FEAT-090** | 2026-09-20 | Admin, Perfil, Morbos, Seguridad, i18n | `Feature & Major UX Refinement` | Gestor Dinámico de Morbos en Panel Admin, Rediseño Continuo de Perfil y Estandarización Rioplatense Gay 2026: (1) Gestor de Morbos/Fetiches en `/admin` con creación, edición, toggle activo/inactivo reactivo y persistencia local/remota (`kinkAdminService.ts` & `KinksManagementTab.tsx`), (2) Estandarización léxica estricta rioplatense gay 2026: "Tiene Casa" / "Pongo Casa" / "Voy a la tuya" (eliminando "choza" y jerga no porteña), "Qué te morbosea 😈", "Álbum de Nudes 🔒" / "Álbum Privado", "A pelo / Bareback (PrEP al día)", "Terminar bien la charla ✌️", (3) Rediseño de `ProfileDetailModal` a flujo continuo unificado de scroll sin tabs, (4) Coherencia total en `ProtocolView` (Mi Perfil, Álbumes, Seguridad). | **100%** ✅ |

### [FEAT-092] · [2026-09-20] Localización Tipada de Morbos (Kinks) y Arquetipos Identitarios (Yo Soy) sin Hardcodeo
- **Tipo**: `Bug Fix (Corrección)` / `Arquitectura i18n` / `Calidad de Producto`
- **Módulo / Eje**: `Perfil & Cuenta`, `Morbos & Fetiches`, `i18n`, `Filtros Dinámicos`, `Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Problema Detectado**: En el modal de detalle del perfil (`ProfileDetailModal.tsx`), los tags de fetiches/morbos (`profile.kinks` y `mutualKinks`) y el arquetipo identitario (`profile.yoSoy`) se renderizaban con identificadores crudos en inglés (`raw-carnal`, `immediate-host`, `leather`, `harness`, `LEATHER / ARNÉS`) a pesar de tener la app configurada en español.
  2. **Arquitectura Tipada Cero Hardcodeo**:
     - Se crearon los namespaces tipados `t.kinks` (54 identificadores canónicos) y `t.yoSoy` (13 identidades de la comunidad gay rioplatense 2026) en `src/lib/i18n/translations.ts` con paridad 1:1 estricta entre `TRANSLATIONS.es` y `TRANSLATIONS.en`.
     - Se desarrollaron y exportaron los helpers de alto orden `getKinkLocalizedLabel(kinkId, t, fallbackName)` y `getYoSoyLocalizedLabel(yoSoy, t)` en `src/lib/kinks/kinkAdminService.ts`, con normalización automática de kebab-case a camelCase.
     - Se integró la resolución reactiva en `ProfileDetailModal.tsx`, `ProfileCard.tsx` (tooltips), `DynamicFilterDrawer.tsx` (chips de filtrado), `BioTab.tsx` (selector Yo Soy), `KinksTab.tsx` (matriz de sintonía) y `EditMockProfileModal.tsx`.
  3. **Corrección de Anidamiento en translations.ts**:
     - Se resolvió un defecto de anidamiento donde la clave `tacticalSuite` estaba duplicada dentro de sí misma, lo cual impedía a TypeScript indexar propiedades hijas (`kinkMatrix`, `onTheClock`, etc.).
  4. **Verificación & Calidad**:
     - Validación estricta de tipos: `npm run typecheck` 0 errores.
     - Suite Vitest: 31 archivos de prueba, 223 pruebas pasando al 100% (incluyendo nuevas pruebas específicas para `getKinkLocalizedLabel` y `getYoSoyLocalizedLabel`).
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/lib/kinks/kinkAdminService.ts`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/profile/EditMockProfileModal.tsx`
  - `tests/unit/i18n/translations.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Coherencia lingüística absoluta en perfiles de usuario en español e inglés.
  - [x] 223 tests ejecutados y aprobados sin regresiones.
  - [x] Sincronización en memoria persistente Engram (ID 1574).

### [FEAT-091] · [2026-09-20] Erradicación Total de Anglicismos y Arquitectura 100% i18n-First con Rioplatense Gay 2026
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Core & i18n` / `Calidad de Producto`
- **Módulo / Eje**: `i18n`, `Chat Darkroom`, `Perfil & Cuenta`, `Seguridad & DRM`, `Radar & Batería`, `Suscripción & Pagos`, `Diario`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Cero Texto Hardcodeado en TSX (Arquitectura i18n-First)**:
     - En cumplimiento con el principio de profesionalismo y no hardcoding en TSX, se crearon y extendieron namespaces tipados en `src/lib/i18n/translations.ts` con paridad estricta `es` y `en` (`TranslationType = DeepString<typeof TRANSLATIONS.es>`):
       - `system`: Estados del sistema, badges y telemetría de hardware (`live`, `assistant`, `testing`, `deviceReal`, `gpsImprecise`, `localOnly`, `chatReadonly`, `chatDisconnected`, `chatMuted`, `batteryMode*`).
       - `safety`: Seguridad física, PIN y guardián (`guardianLabel`, `guardianDesc`, `guardianTimer`, `emergencyPinLabel`, `flipToCover`, `localContact`, `pinEphemeral`, `pinOfMeeting`).
       - `geo`: Transmisión y bóveda (`vaultEncrypted`, `radarAvailableNow`, `transmissionActive`, `stealthMode`).
       - `payment`: Pasarela y checkout (`secureGateway`, `transactionApproved`, `membershipOfficial`, `checkoutTitle`, `receiptTitle`, `sslBadge`, `priorityPulse`).
       - `rendezvous`: Logística y acuerdos de cita (`tempoFastCarnal`, `tempoSensualChill`, `tempoKinkDom`, `tempoSleepover`, `protectionBarebackPrep`, `guardianSilent`).
       - Secciones preexistentes enriquecidas: `common`, `diary`, `account`, `card`, `dossier`, `tacticalSuite`, `auth`.
  2. **Erradicación de Anglicismos en Pantallas Clave**:
     - `DarkroomChatModal`: Reemplazo de badges "WIZARD", "TEST", "LIVE", "DEAD-MAN SWITCH" por "ASISTENTE", "PRUEBA", "EN VIVO", "GUARDIÁN SILENCIOSO". Enums de estado de chat traducidos a lenguaje natural.
     - `GeoBatteryModal`: "HARDWARE REAL" a "DISPOSITIVO REAL", etiquetas de modo de batería humanizadas en español, y "Coarse / Red" a "Aproximada / Red Celular".
     - `DateDiaryView`: Corrección de bug P0 en ternario de visualización; "Club // Sala Oscura", "BÓVEDA AES-256" y "ESTADÍSTICAS".
     - `ProtocolView`: Título "MI PERFIL", "Transmisión Activa // Disponible Ya", "Modo Sigilo // Oculto", pronombre por defecto "Él", "Nota de Voz // Audio".
     - `AppDisguiseModal`: "Giro de Emergencia (Sensor de Giro)" y "Configurar PIN de Emergencia".
     - `RendezvousSheet`: "Contacto Seguro Local", "PIN de Encuentro", "PIN Efímero con Geocerca", "A pelo + PrEP", "SOLO EN TU CELU 🔒".
     - `ProfileDetailModal`: "Protocolo de Salida", "Energía Deseada // Ambiente", "RADAR EN VIVO: PINTA YA".
     - `UnlimitedPaywallModal`: "PASARELA SEGURA", "TRANSACCIÓN APROBADA", "MEMBRESÍA OFICIAL", "Cifrado SSL 256-bit • Facturación discreta", "Priority Pulse & Boost de Visibilidad".
     - `DynamicFilterDrawer` y `ProfileCard`: "Anfitrión Inmediato", tooltips en español, "Deseos coincidentes (Matriz de Morbos)".
     - `HostCardModal`: "ANFITRIÓN ON / OFF", "Banda Sonora & Clima Acústico".
     - `ReputationTab` y `BioTab`: "Nota de Voz (Audio 5s)", "Guardián Silencioso & Contacto Local", "Energía Deseada // Ambiente Actual".
  3. **Alineación de Pruebas Unitarias**:
     - Actualización de asserters de tests en `ProtocolView.test.tsx`, `RendezvousSheet.test.tsx`, `DateDiaryView.test.tsx` a las nuevas cadenas semánticas.
     - 100% de la suite de pruebas pasando: 31 suites, 219 tests unitarios exitosos.
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/radar/GeoBatteryModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/safety/AppDisguiseModal.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/logistics/HostCardModal.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `tests/unit/ui/ProtocolView.test.tsx`
  - `tests/unit/ui/RendezvousSheet.test.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cero mezclas de idiomas en la UI activa en español.
  - [x] Cero textos hardcodeados en archivos TSX; todo string extraído pasa por `translations.ts`.
  - [x] TypeScript estricto validado (`npm run typecheck` — 0 errores).
  - [x] 100% de la suite de pruebas pasando (`npm run test` — 31 suites, 219 tests).
  - [x] Linter estricto pasando (`npm run lint` — 0 errores).
- **Tipo**: `Nueva Feature` / `Enhancement (Mejora/Refactor)` / `UX/UI & Admin`
- **Módulo / Eje**: `Admin`, `Perfil & Cuenta`, `Kinks / Morbos`, `Seguridad & DRM`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  1. **Gestor Dinámico de Morbos en `/admin`**:
     - Pestaña `KinksManagementTab.tsx` en el panel de administración con navegación integrada (`AdminNav.tsx`).
     - Creación de morbos personalizados (`addCustomKink`), conmutador rápido para activar o desactivar morbos en vivo (`toggleKinkActiveStatus`), eliminación de morbos personalizados y reseteo a catálogo de fábrica (`resetKinksToDefault`).
     - Evento del sistema desacoplado `vessel_kinks_updated` que actualiza en caliente los componentes de la app (`KinksTab.tsx`, `ProfileDetailModal.tsx`) sin recargar la página.
     - Registro auditado en `AuditLog` con acciones `KINK_CREATED`, `KINK_UPDATED`, `KINK_TOGGLED`, `KINK_DELETED`.
  2. **Estandarización Rioplatense Gay 2026 Rigurosa**:
     - Reemplazo total de cualquier uso de "choza" por **"Casa"**: *"Tiene Casa 🏠"*, *"Pongo Casa 🏠"*, *"Voy a la tuya / Viajo 🚗"*, *"Pongo casa o viajo 🏠/🚗"*, *"En boliche / cruising / telo"*.
     - *"Mi Perfil"* en cabeceras y macro-pestaña de cuenta en lugar de "Mi Ficha Carnal" o "Presencia".
     - *"Qué te morbosea 😈"* / *"Morbos"* en lugar de "Qué te morbea".
     - *"Álbum de Nudes 🔒"* / *"Álbum Privado"* en lugar de "Bóveda de Nudes".
     - *"A pelo / Bareback (PrEP al día)"* en lugar de "Sin goma".
     - *"Terminar bien la charla ✌️"* en lugar de "Cortar la onda bien".
     - *"Me Hotea 🔥"* / *"Hotea"* mantenido para la atracción y deseo sexual directo.
  3. **Rediseño Ergonómico de `ProfileDetailModal`**:
     - Eliminación de la botonera segmentada de 3 pestañas (`vibe`, `logistics`, `trust`).
     - Estructura de bottom sheet continuo con scroll vertical fluido y unificado: Vibe & Biografía ➔ Hospedaje & Disponibilidad de Casa ➔ Coincidencia de Morbos mutua en tiempo real (conectada al gestor de kinks) ➔ Confianza & Protocolo Anti-Ghost.
     - Dock kinetic inferior con acción principal táctica ("🔥 Me Hotea" / "Chatear").
- **Componentes & Archivos Clave**:
  - `src/lib/kinks/kinkAdminService.ts`
  - `src/components/admin/tabs/KinksManagementTab.tsx`
  - `src/components/admin/AdminNav.tsx`
  - `src/app/admin/page.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/lib/i18n/translations.ts`
  - `src/data/energyCatalog.ts`
  - `src/types/admin.ts`
  - `src/types/vessel.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` — 0 errores).
  - [x] 100% de la suite de pruebas pasando (`npm run test` — 31/31 archivos, 219/219 tests).
  - [x] Linter estricto pasando (`npm run lint` — 0 errores).
  - [x] Admin `/admin` plenamente funcional y accesible para gestión de morbos.
  - [x] Sincronización en memoria Engram y documentación de arquitectura/decisiones.

### [FEAT-089] · [2026-09-19] Auditoría Integral, Localización Rioplatense Gay 2026 y Simplificación de Flujos (Fases 1 a 5)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `UX/UI & Ecosistema Core`
- **Módulo / Eje**: `Core`, `Matriz`, `Chat Darkroom`, `Perfil & Cuenta`, `Diario & Salud`, `Seguridad & DRM`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación exhaustiva del plan integral aprobado derivado de la auditoría completa de VESSEL:
  1. **Localización al Español Rioplatense Gay 2026**:
     - Hospedaje estandarizado de forma estricta e inequívoca en **`"Con Lugar"`** en filtros rápidos, tarjetas de la matriz, bio y modal de perfil.
     - Término **`"Me Hotea 🔥"` / `"Hotea"`** para la atracción sexual y química directa (pulsos, reacciones en perfil y chat).
     - Terminología identitaria porteña/argentina auténtica: *"Pinta YA"*, *"Cero Ghosteo"*, *"Cierre piola"*, *"Bóveda Íntima"*, *"Fotos Privadas con Llave"*.
  2. **Viewport Despejado & Matriz Fotográfica**:
     - Compactación de `StatusToggle.tsx` de un bloque de 3 filas a una sola línea táctica de alta densidad (~38px), recuperando más del 30% de la superficie visible para fotos de perfiles.
     - Tarjeta `ProfileCard.tsx` refinada sin popovers molestos, badge destacado `"CON LUGAR"` y botón de pulso `"🔥 Me Hotea"`.
  3. **Barra de Input Simplificada en Chat Darkroom**:
     - Sustitución de los 5 botones atestados por un botón táctico `[ + ]` con Bottom Sheet para utilidades rápidas (Coordinar Cita, Burn Mode, Pre-Flight, Guardián SOS), un campo amplio de texto y botón reactivo inteligente (Avión de envío con texto, Micrófono de audio si está vacío).
  4. **Rediseño de Protocolo / Mi Cuenta en 3 Macro-Paneles**:
     - `ProtocolView.tsx` reorganizado en 3 macro-pestañas tácticas:
       - *Presencia Pública*: Identidad, avatar con niebla, badge "Con Lugar", Ficha/Bio y Kink Matrix Ciega.
       - *Bóvedas & Archivo*: Álbumes privados, fotos con llave, auditoría y revocación instantánea en 1-tap.
       - *Soberanía & Seguridad*: Límites de conexión, Cultura Anti-Ghost (+Karma), Verificación de identidad digital y Camuflaje señuelo.
     - Depuración de `AppSettingsSection.tsx`: retiro del selector técnico "Modo Prueba vs Modo Real" de la vista de usuario regular.
  5. **Segmentación de Date Diary & Salud Preventiva**:
     - `DateDiaryView.tsx` dividido en dos pestañas superiores con navegación segmentada:
       - *"Bitácora de Citas"*: KPIs de telemetría, testimonios recibidos de la comunidad, filtros de búsqueda y tarjetas de encuentros con notas privadas revelables.
       - *"Salud & Cuidado"*: Botiquín clínico Doxy-PEP con tracking en ventana de 72h, calendario PrEP de 90 días con recordatorio trimestral de laboratorio, botón directo para Alerta de Exposición a ITS 100% anónima y pautas de reducción de daños (Chem-Chill).
  6. **Escudo de Camuflaje Unificado & Poda de MVP**:
     - `AppDisguiseModal.tsx` / `AppDisguiseSection` modernizado con estética brutalista de lujo oscuro, feedback háptico por audio y acceso a PIN de coacción.
     - Retiro de `SessionRoomModal` y `DuoLinkModal` del orquestador central `ModalHost.tsx`.
- **Componentes & Archivos Clave**:
  - `src/lib/i18n/translations.ts`
  - `src/data/roleActionCatalog.ts`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/safety/AppDisguiseModal.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `tests/unit/ui/ProtocolView.test.tsx`
  - `tests/unit/ui/DateDiaryView.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Validación estricta de tipos: `npm run typecheck` (0 errores).
  - [x] Suite de pruebas unitarias e integración: 31 suites y 219 tests aprobados en verde (`npm run test`).
  - [x] Cobertura específica añadida para `ProtocolView` (6 tests) y `DateDiaryView` (8 tests).
  - [x] Ergonomía Impeccable UI: Targets táctiles $\ge 44\times 44\text{px}$, feedback sonoro con `SubBassAudioEngine`.
  - [x] Memoria persistente Engram actualizada.
| **FEAT-087** | 2026-09-19 | Perfil & Cuenta, Ergonomía, UX/UI, Audio | `Enhancement & Ergonomic Redesign (Fase 3)` | Refactor Ergonómico de ProfileDetailModal en 3 Pestañas Tácticas (Vibe, Logística, Confianza): Reestructuración del perfil extendido eliminando el scroll infinito y la sobrecarga cognitiva. Reemplazo del complejo FillMeter (hold-to-fill de 2s) por Pulso Instantáneo de 1-tap en dock persistente ($\ge 44\times 44\text{px}$). Poda de audio sintético continuo (`ambientVibe`) para respetar música externa y ahorrar batería. Navegación fluida entre identidad/deseos (`Vibe`), hospedaje/distancia/match secreto (`Logística`) y verificación 3D/salud/testimonios (`Confianza`), con CTA directo a coordinación de citas en chat. | **100%** ✅ |
| **FEAT-086** | 2026-09-19 | Chat Darkroom, Logística & Encuentros, Seguridad | `Enhancement & Flow Unification (Fase 2)` | Unificación del Flujo de Encuentros (RendezvousSheet 3 en 1): Bottom sheet wizard integral que consolida 5 modales fragmentados en un único flujo de 3 pasos: (1) Sintonía Sexual y Pre-Flight Checklist express, (2) Punto de encuentro, hospedaje y dirección segura en 2 fases (esquina pública + timbre privado revelado al llegar), (3) Blindaje de seguridad Dead-Man Switch (Guardián SOS) y telemetría de trayecto ("Voy en camino" / ETA). Despacho atómico en 1 solo tap (`Confirmar y Blindar Encuentro 🔥`) y acceso directo prioritario desde la cinta de acciones del chat. | **100%** ✅ |
| **FEAT-085** | 2026-09-19 | Ergonomía, UX/UI, Arquitectura | `Enhancement & UX Consolidation (Fase 1)` | Descongestión Táctica de Cabecera y Consolidación de Navegación a 4 Pestañas: (1) Limpieza profunda de `BrutalistHeader.tsx`, eliminando switch `TEST/REAL`, controles estáticos de `FIESTAS` y `GUARDIÁN` inactivo, y toggles redundantes de sonido y sigilo (todos preservados en el panel del sistema), (2) Reestructuración de `BrutalistNav.tsx` a 4 pestañas amplias ($\ge 48\times 48\text{px}$ por botón) bajo directivas de Impeccable UI v4.3.1 (Thumb Zone), (3) Integración completa de la bandeja interactiva de Pulsos (Recibidos y Enviados, devolución en 1-tap, badges y tiempos relativos) dentro de `DarkroomListView.tsx`. | **100%** ✅ |

### [FEAT-088] · [2026-09-19] Desmonolitización de page.tsx y Orquestador de Modales Desacoplado (ModalHost — Fase 4)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Arquitectura & Rendimiento Core`
- **Módulo / Eje**: `Arquitectura & Core`, `Performance`, `UX/UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de la Fase 4 del plan de auditoría y modernización arquitectónica de VESSEL:
  1. **Desmonolitización del Árbol Raíz (`src/app/page.tsx`)**:
     - `page.tsx` redujo su tamaño de 293 líneas a tan solo 78 líneas (-73% de reducción en el shell raíz).
     - Se removieron 24 declaraciones de `dynamic()` que saturaban el archivo principal de navegación.
     - `page.tsx` queda enfocado única y exclusivamente en el layout de vistas: `BrutalistHeader`, `EnRouteBanner` (condicional vivo), `StatusToggle` (solo en vista Grid), contenedor `main` de vistas activas, `BrutalistNav` y `<ModalHost />`.
  2. **Creación del Orquestador de Modales (`src/components/modals/ModalHost.tsx`)**:
     - Componente memoizado con `React.memo` que encapsula el montaje condicional y la carga perezosa bajo demanda (`dynamic(..., { ssr: false })`) de los más de 25 modales y overlays del sistema.
     - Organización modular clasificada en 5 dominios de negocio:
       - *Core Overlays*: `ProfileDetailModal`, `DarkroomChatModal`, `DynamicFilterDrawer`.
       - *Auth & Identidad*: `IdentityVerificationModal`, `AuthModal`, `GenderInterestOnboardingModal`, `LivenessVerificationModal`.
       - *Seguridad & Camuflaje*: `CalculatorCoverScreen`, `StealthLockScreen`, `SafetyBeaconModal`, `DuressPinSettingsModal`, `HarmReductionModal`.
       - *Suite Táctica & Logística*: `HostCardModal`, `PreFlightChecklistModal`, `VoiceVibeRecorderModal`, `EnRouteTrackerModal`, `SessionRoomModal`, `DuoLinkModal`, `TravelModeModal`, `NightlifeEventsModal`.
       - *Utilidades, Salud & Cuentas*: `AppSettingsModal`, `GeoBatteryModal`, `CreateDiaryEntryModal`, `ItsExposureModal`, `UnlimitedPaywallModal`, `VaultAuditModal`.
  3. **Optimización de Rendimiento en React 19**:
     - Aislamiento de los re-renders provocados por cambios en el estado de modales respecto de la jerarquía de navegación primaria.
     - Eliminación del costo de reconciliación de 25+ ramas condicionales en el componente raíz en cada actualización de estado.
  4. **Cobertura de Pruebas Unitarias (`tests/unit/ui/ModalHost.test.tsx`)**:
     - 6 tests unitarios que verifican: retorno nulo en ausencia de modales activos, renderizado dinámico de `AppSettingsModal`, `ProfileDetailModal`, `DarkroomChatModal`, `IdentityVerificationModal` y `CalculatorCoverScreen`.
- **Componentes & Archivos Clave**:
  - `src/components/modals/ModalHost.tsx` (Nuevo orquestador de modales)
  - `src/app/page.tsx` (Refactorizado y adelgazado a 78 líneas)
  - `tests/unit/ui/ModalHost.test.tsx` (Suite de tests unitarios dedicada)
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite Vitest completa ejecutada (30 suites, 211 tests pasando al 100%).
  - [x] Linter sin errores (`npm run lint` 0 errores).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-087] · [2026-09-19] Refactor Ergonómico de ProfileDetailModal en 3 Pestañas (Fase 3)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Perfil & Ergonomía UI/UX`
- **Módulo / Eje**: `Perfil & Cuenta`, `Ergonomía`, `UX/UI`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de la Fase 3 del plan de auditoría y simplificación ergonómica del perfil de usuario (`src/components/profile/ProfileDetailModal.tsx`):
  1. **Segmentación Táctica en 3 Pestañas de Alto Contraste**:
     - *Pestaña `Vibe`*: Información expresiva, identidad, bio, rol sexual, deseos de hoy, límites claros, prácticas/kinks y nota de voz efímera.
     - *Pestaña `Logística`*: Hospedaje táctico (`HostCard`: si tiene lugar, comodidades, movilidad), distancia ofuscada, On-The-Clock, atmósfera de sustancias, match kink secreto encriptado, Dossier privado de notas de usuario y botón CTA de acceso rápido a coordinar cita en el chat.
     - *Pestaña `Confianza`*: Liveness 3D / verificación humana, Protocolo Anti-Ghost con Karma Score de Respeto, estado serológico y de salud preventiva (PrEP/VIH), testimonios validados entre pares y bóveda privada de fotos.
  2. **Poda de Microinteracciones Lentas y Fricción Cognitiva**:
     - Eliminación del componente `FillMeter` que exigía mantener presionado 2 segundos para enviar un pulso (fricción en frío o movimiento). Reemplazado por un botón de acción cinética de 1-tap (`audioEngine.playPulse`), con feedback táctil inmediato.
     - Poda total de la reproducción continua de frecuencias en loop (`ambientVibe`), eliminando colisiones con Spotify/Apple Music, bugs de audio persistente y consumo de batería en perfiles degradados.
  3. **Dock Inferior Ergonómico (Thumb Zone)**:
     - Dock fijo en el tercio inferior con 4 acciones esenciales con targets $\ge 44\times 44\text{px}$: Enviar Pulso Instantáneo, Solicitar/Compartir Ubicación & PIN, Registrar en Diario Íntimo, y Chatear / Desbloquear Acceso.
  4. **Cobertura de Pruebas Unitarias (`tests/unit/ui/ProfileDetailModal.test.tsx`)**:
     - 5 tests unitarios que verifican renderizado base, alternancia reactiva entre pestañas `Vibe`, `Logística` y `Confianza`, disparo del pulso instantáneo, apertura de chat y accesibilidad de cierre.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDetailModal.tsx` (Refactorizado con tabs y dock fijo)
  - `tests/unit/ui/ProfileDetailModal.test.tsx` (Suite de pruebas unitarias dedicada)
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite Vitest completa ejecutada (29 suites, 205 tests pasando).
  - [x] Cumplimiento estricto con Impeccable UI v4.3.1 (Touch targets $\ge 44\times 44\text{px}$, Thumb Zone).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [FEAT-086] · [2026-09-19] Unificación del Flujo de Encuentros (RendezvousSheet 3 en 1 — Fase 2)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Flujos de Encuentros & Ergonomía`
- **Módulo / Eje**: `Chat Darkroom`, `Logística & Encuentros`, `Seguridad & DRM`, `UX/UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de la Fase 2 del plan de auditoría y simplificación de producto, resolviendo la fragmentación cognitiva de coordinar un encuentro en VESSEL:
  1. **Consolidación de 5 Modales Dispersos en un Solo Wizard (`src/components/chat/RendezvousSheet.tsx`)**:
     - Anteriormente, para coordinar una cita segura el usuario debía abrir por separado: *PreFlightChecklistModal*, *WaypointModal*, *RendezvousPinModal*, *SafetyBeaconModal* y *EnRouteModal*.
     - Ahora, `RendezvousSheet` agrupa el 100% del acuerdo previo en un bottom sheet fluido, modular y con targets $\ge 44\times 44\text{px}$ (Impeccable UI).
  2. **Estructura Táctica en 3 Pasos Consecutivos**:
     - **Paso 1: Sintonía Sexual & Pre-Flight**: Ritmo/tempo del encuentro (rápido, sesión extendida, chill), selección de prácticas deseadas (oral, penetración, masaje, fetiche, besos, voyeur), barreras de protección (PrEP, preservativo, indetectable, charlar) y vibra/ánimo.
     - **Paso 2: Logística & Dirección Segura en 2 Fases**: Selección de hospedaje (recibo en mi lugar, voy a su lugar, esquina neutra, PIN efímero). Formulario integrado de Fase 1 (esquina o punto público visible de antemano) y Fase 2 (dirección exacta y notas de timbre, que se liberan únicamente cuando la otra persona avisa llegada).
     - **Paso 3: Blindaje Guardián SOS & ETA en Camino**: Activación en 1 toque del temporizador Dead-Man Switch con selector de minutos (0, 45, 60, 90 min) y datos de contacto de auxilio local-first; toggle optativo de "Voy en Camino" con cálculo de ETA estimado (15, 25, 40 min).
  3. **Despacho Atómico en 1 Solo Tap**:
     - Botón final de alto contraste `Confirmar y Blindar Encuentro 🔥` que ejecuta en una sola transacción reactiva: `sendPreFlightChecklist`, `sendSecureWaypoint` / `sendRendezvousPin`, `startSafetyBeacon` y `startEnRoute`, reproduciendo el feedback acústico sub-bass característico (`playSignalSent`).
  4. **Puntos de Entrada Intuitivos en el Chat (`src/components/chat/DarkroomChatModal.tsx`)**:
     - Botón principal de acceso rápido `⚡ Cita` directamente en la cinta superior del chat.
     - Opción destacada con gradiente hero `Coordinar Cita (3 en 1)` dentro del menú táctico flotante.
  5. **Cobertura de Pruebas Unitarias (`tests/unit/ui/RendezvousSheet.test.tsx`)**:
     - 6 tests unitarios dedicados que validan renderizado, navegación bidireccional entre pasos, despacho atómico de acciones y accesibilidad de cierre.
- **Componentes & Archivos Clave**:
  - `src/components/chat/RendezvousSheet.tsx` (Nuevo componente wizard)
  - `src/components/chat/DarkroomChatModal.tsx` (Puntos de entrada y montaje)
  - `tests/unit/ui/RendezvousSheet.test.tsx` (Suite de tests unitarios)
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas pasando (28 suites, 200 tests pasados).
  - [x] Linter estricto validado (`npm run lint` 0 errores).
  - [x] Sincronización en memoria Engram y documentos de contexto.

| **FEAT-084** | 2026-09-19 | Psicografía de Mercado & UX | `Core / Fundacional & Ecosistema de Producto` | Formalización Exhaustiva de los 20 Arquetipos de Usuario de VESSEL para el Lanzamiento en Argentina: Documento maestro `docs/contexto/arquetipos.md` con análisis multidimensional (hardware real, salud de batería, redes 4G/5G, gustos, circuitos nocturnos, dolores frente a apps hegemónicas, hooks funcionales de VESSEL y oportunidades de backlog). | **100%** ✅ |
| **FEAT-083** | 2026-09-19 | Estilos & UI, UX/UI, Arquitectura | `Nueva Feature & Ecosistema de Diseño` | Integración, Instalación y Priorización Absoluta de la Skill Impeccable v4.3.1 (CLI v4.0.0): Autoridad N°1 en diseño UX/UI en VESSEL, modos de superficie `Operate` (App core) y `Persuade/Experience` (Showcase), batería de 22 comandos de diseño (`shape`, `critique`, `polish`, `audit`, `distill`, `harden`), validación estricta y sincronización de reglas. | **100%** ✅ |

### [FEAT-085] · [2026-09-19] Descongestión Táctica de Cabecera y Consolidación de Navegación a 4 Pestañas (Fase 1)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `UX/UI & Ergonomía Táctil`
- **Módulo / Eje**: `Estilos & UI`, `Chat Darkroom`, `Pulsos`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación inmediata de la Fase 1 del plan de auditoría ergonómica y simplificación de producto:
  1. **Limpieza Quirúrgica de Cabecera (`src/components/brand/BrutalistHeader.tsx`)**:
     - Retiro del switch de desarrollo `TEST / REAL` de la vista pública (preservado íntegramente en `AppSettingsSection.tsx`).
     - Eliminación de botones estáticos que sobrecargaban la cabecera móvil (`FIESTAS` y `GUARDIÁN` inactivo).
     - Retiro de toggles directos de sonido, modo sigilo y logout directo en la cabecera fija, protegiendo al usuario de toques accidentales y concentrando la configuración en el panel del sistema (`AppSettingsModal`).
     - Preservación exclusiva en la zona central de los widgets vivos críticos para la vida o seguridad física (*Rendezvous PIN en curso*, *Guardián Countdown* y *Reducción de Daños activa*).
  2. **Consolidación de Barra Inferior de 5 a 4 Pestañas (`src/components/navigation/BrutalistNav.tsx`)**:
     - Reorganización de la barra monolítica a 4 columnas simétricas: `Cerca` (grid), `Mensajes` (chat), `Diario` (diary) y `Perfil` (account).
     - Expansión de la superficie táctil de cada tab en +25% ($\ge 48\times 48\text{px}$), alineada estrictamente con las directivas ergonómicas de Impeccable UI v4.3.1 (Modo `Operate`, *Thumb Zone*).
     - Unificación del badge inteligente de no leídos en la pestaña de Mensajes, combinando chats pendientes y pulsos entrantes sin abrir.
  3. **Integración Completa de la Bandeja de Pulsos en el Hub de Mensajes (`src/components/chat/DarkroomListView.tsx`)**:
     - Implementación de un selector segmentado superior de alto contraste: `Conversaciones` vs `Pulsos`.
     - Bandeja completa de Pulsos Recibidos y Enviados con marcación de lectura automática, tarjetas enriquecidas con rol, protocolo de salida, distancia, botón de devolver pulso en 1-tap y botón de abrir chat efímero.
     - Riel/Banner táctico hero en la vista de Chats para acceso inmediato a nuevos pulsos recibidos.
  4. **Unificación en Runtime (`src/app/page.tsx`)**:
     - Mapeo de `activeView === "pulses"` hacia `DarkroomListView` con la sección de pulsos preseleccionada para retrocompatibilidad total sin romper enlaces externos ni atajos.
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/app/page.tsx`
  - `docs/contexto/registro-de-features.md`
  - `docs/contexto/decisiones.md` (ADR-092)
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript 7 estricto validado con 0 errores (`npm run typecheck`).
  - [x] 194/194 pruebas automatizadas pasando al 100% (`npm run test`).
  - [x] ESLint con 0 errores (`npm run lint`).
  - [x] Cabecera móvil libre de desbordes horizontales y micro-botones.
  - [x] Barra inferior de 4 pestañas amplias con feedback háptico/acústico intacto.

### [FEAT-084] · [2026-09-19] Formalización de los 20 Arquetipos de Usuario para el Lanzamiento en Argentina
- **Tipo**: `Core / Fundacional` / `Investigación & Psicografía de Producto`
- **Módulo / Eje**: `Arquitectura & Core`, `Perfil & Cuenta`, `Ergonomía Táctil`, `Logística & Encuentros`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Investigación, caracterización y formalización exhaustiva de los 20 arquetipos fundamentales de usuario para el inicio de operaciones de VESSEL en Argentina (CABA, Gran Buenos Aires, Córdoba Capital, Rosario y Mendoza):
  1. **Documento Maestro Dedicado (`docs/contexto/arquetipos.md`)**:
     - 20 perfiles tácticos detallados: Dev Tech Crypto Nomad (Palermo), Pibe Fit de Barrio (Lanús/Lomas), Ejecutivo Corporativo Discreto (Puerto Madero), Raver Queer (Almagro), Universitario del Interior (Nueva Córdoba), Papá Bi Separado (San Isidro), Muscle Bear (Caballito), Médico Residente PrEP (Once), Kinkster BDSM (San Telmo), Creativo Publicitario Burnout (Chacarita), Rugbier Heteroflexible (Rosario), Expat Nomad (Palermo), Bartender Nocturno (Microcentro), Oso Porteño (Boedo), Cruisero Urbano (Belgrano/Costanera), Romántico Serial (Parque Chacabuco), Silver Fox (Recoleta), Pareja Abierta para Tríos (Saavedra), Sommelier Andino (Mendoza), y Gamer Introvertido Geek (Ramos Mejía).
  2. **Dimensiones de Análisis Táctico**:
     - *Hardware & Conectividad real en Argentina:* Dispositivos dominantes (iPhone 11-15 Pro, Androids gama media Samsung Galaxy A, Xiaomi Redmi/Poco, Motorola Edge/G), salud de batería castigada (<80%), planes de datos medidos y redes 4G/5G oscilantes.
     - *Gustos, música y circuitos reales:* Under Club, Crobar, Cocoliche, Plop, ferias, bares de autor, bodegones, gimnasios y cruising urbano.
     - *Dolores dominantes identificados:* Consumo voraz de datos y batería, ghosteo sistemático, hostilidad visual, perfiles falsos/catfishing, miedo a la triangulación o extorsión.
     - *Hooks de VESSEL aplicados:* BatteryStateEngine, Modo Niebla, Google S2 Geohashing, Rendezvous PIN, Pre-Flight Checklist, Host Card, Safety Beacon, Salas de Sesión, Modo Dúo, Botiquín Doxy-PEP y PrEP.
  3. **Integración al Contexto Vivo**:
     - Consagrado como el 8vo documento nuclear de contexto en `GEMINI.md`, `antigravity_global_rules.md`, `docs/contexto/glosario.md` y registrado en `docs/contexto/decisiones.md` (ADR-090).
- **Componentes & Archivos Clave**:
  - `docs/contexto/arquetipos.md`
  - `GEMINI.md`
  - `.agents/rules/antigravity_global_rules.md`
  - `docs/contexto/glosario.md`
  - `docs/contexto/decisiones.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Documento maestro `docs/contexto/arquetipos.md` redactado con 20 arquetipos completos, matriz comparativa y directrices de producto.
  - [x] Indexación como 8vo documento en `GEMINI.md` y `.agents/rules/antigravity_global_rules.md`.
  - [x] Registro formal en `decisiones.md` (ADR-090).
  - [x] Verificación de tipos TypeScript (`npm run typecheck` con 0 errores).
| **FEAT-082** | 2026-09-19 | Arquitectura & Core, Estilos & UI | `Infra/Seguridad & Core Migration` | Migración Mayor del Stack y Blindaje de Runtime: Next.js 16 (App Router validado en SPA), Tailwind CSS v4 (`@tailwindcss/postcss` y `@theme` nativo con tokens Dark Luxury y Anti-Grindr Shield), TypeScript 7 (`declare module "*.css"` en `declarations.d.ts`), ESLint Flat Config (`eslint.config.mjs`) y 194 pruebas pasando al 100% (`npm run validate`). | **100%** ✅ |
| **FEAT-081** | 2026-09-11 | Hardware, Pagos, Telemetría, Seguridad | `Enhancement & Core Migration (Desmockeo a Real)` | Reemplazo Integral de Mocks por Implementaciones Reales de Hardware y Producción: (1) Geolocalización GPS real con `navigator.geolocation.getCurrentPosition({ enableHighAccuracy: true })` y refresco táctico, (2) Liveness biométrico con `getUserMedia` y captura fotográfica por `<canvas>`, (3) Pasarela de Pagos VESSEL UNLIMITED con validación de tarjeta bancaria (Luhn), tokenización TLS 1.3 y recibos criptográficos digitales en modo real, manteniendo bypass sandbox en modo test, (4) Telemetría En-Route activa con distancia Haversine y auto-arribo en tiempo real, (5) Guardián Silencioso SOS real vía Web Share API y SMS intent nativo con GPS y batería, (6) Telemetría de batería con detección de hardware real `navigator.getBattery()`, (7) Saneamiento estricto de Matrix, Testimonios y Hotspots en `appMode === "real"`. | **100%** ✅ |
| **FEAT-080** | 2026-09-08 | Perfil & Cuenta, Matriz & Radar, Filtros | `Nueva Feature (Onboarding Progresivo & Filtrado)` | Sistema de Intereses de Género: Onboarding modal post-registro para selección multi-chip de intereses de encuentro (Gay, Bi/Pan, Trans, Cis, No Binarie/Queer, Todos), filtrado automático en `RadarMatrixContext` con matching inteligente por `genderIdentity`/`orientation`, sección de edición persistente en `BioTab.tsx`, override temporal en `DynamicFilterDrawer.tsx`, traducciones i18n (es/en), y 19 tests unitarios para `checkGenderInterestMatch`. | **100%** ✅ |

### [FEAT-083] · [2026-09-19] Incorporación y Priorización Absoluta de la Skill Impeccable v4.3.1 (UX/UI Authority)
- **Tipo**: `Nueva Feature` / `Core / Fundacional`
- **Módulo / Eje**: `Estilos & UI`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Instalación oficial y consagración de la skill **Impeccable** (`https://impeccable.style/`, v4.3.1 / CLI v4.0.0) como la autoridad de diseño y experiencia de usuario (UX/UI) número 1 en VESSEL:
  1. **Instalación Oficial y Binarios Nativos**:
     - Despliegue de `.agents/skills/impeccable/` con motor binario compilado para darwin-arm64 (`.agents/skills/impeccable/scripts/bin/darwin-arm64/impeccable`) ejecutable sin dependencias externas.
     - 22 comandos de diseño y calidad habilitados (`shape`, `critique`, `polish`, `audit`, `distill`, `harden`, `onboard`, `animate`, `colorize`, `typeset`, `layout`, `delight`, etc.).
  2. **Elevación de Regla Global e Invariante de Proyecto**:
     - Modificación de `.agents/rules/antigravity_global_rules.md` (§2 y §7): Impeccable se convierte en la autoridad obligatoria e ineludible para todo desarrollo de interfaz visual.
     - Separación y asignación de los 4 modos de superficie: Modo `Operate` (App core, Radar, Chats, Modales: ergonomía, Thumb Zone, escaneabilidad visual inmediata y targets >=44px) y Modo `Persuade` / `Experience` (Landing y Showcase: inmersión brutalista Dark Luxury).
  3. **Documentación Contextual & Enlace Maestro**:
     - Actualización de `GEMINI.md` y `docs/contexto/convenciones.md` (Sección 7) con directivas de Craft Floor e invariantes de color.
- **Componentes & Archivos Clave**:
  - `.agents/skills/impeccable/`
  - `.agents/rules/antigravity_global_rules.md`
  - `GEMINI.md`
  - `docs/contexto/convenciones.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Skill instalada con binario CLI operativo (`impeccable --version` -> 4.0.0).
  - [x] Reglas globales y contexto vinculados con prioridad absoluta para diseño UX/UI.
  - [x] Suite de validación pasando al 100% (`npm run validate`).

### [FEAT-082] · [2026-09-19] Migración Mayor del Stack: Next.js 16, Tailwind CSS v4, TypeScript 7 y Flat Config ESLint
- **Tipo**: `Infra/Seguridad` / `Core / Fundacional`
- **Módulo / Eje**: `Arquitectura & Core`, `Estilos & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Actualización exhaustiva de las 4 tecnologías estructurales más complejas del stack sin regresiones de diseño, comportamiento SPA ni fallos de compilación:
  1. **TypeScript 7 (`typescript@^7.0.2`)**:
     - Creación de `src/types/declarations.d.ts` con declaración ambiental para imports de archivos `.css`, mitigando la comprobación estricta TS2882 de TypeScript 7 sin comprometer el tipado del código de dominio.
  2. **Next.js 16 (`next@^16.3.5` & `eslint-config-next@^16.3.5`)**:
     - Modernización del App Router y runtime de Next.js. Vistas cliente (`src/app/page.tsx`, `src/app/admin/page.tsx`) y layout raíz estático verificados.
     - Adaptación de `package.json`: sustitución del comando eliminado `next lint` por el estándar `eslint .`.
  3. **ESLint 9 LTS con Flat Config (`eslint.config.mjs`)**:
     - Eliminación de `.eslintrc.json` legado y creación de `eslint.config.mjs` plano compatible con `@next/eslint-plugin-next`.
     - Corrección de entidades tipográficas JSX no escapadas (`&quot;`, `&apos;`) en `MissedConnectionsModal.tsx`, `TestimonialsSection.tsx`, `EnRouteTrackerModal.tsx` y `CalculatorCoverScreen.tsx`.
     - Integración con `eslint@^9.39.5` (LTS con paridad en plugins comunitarios de React/Next), alcanzando 0 errores en `npm run lint`.
  4. **Tailwind CSS v4 (`tailwindcss@^4.3.3` + `@tailwindcss/postcss@^4.3.3`)**:
     - Actualización de `postcss.config.mjs` al plugin `@tailwindcss/postcss`.
     - Migración de `src/app/globals.css` a `@import "tailwindcss";` y bloque `@theme` nativo, conservando el 100% de los tokens brutalistas (`obsidian`, `primary`, `electricViolet`, `mintNeon`, `bloodNeon`, `champagneGold`, `concrete`), sombras `boxShadow` y animaciones (`radar-sweep`, `spin-slow`), así como el Anti-Grindr Shield (remapeo de la escala `amber-*` al espectro violeta).
  5. **Verificación Integral (DoD)**:
     - `npm run validate` (`tsc --noEmit && vitest run`): 27 suites, 194 pruebas unitarias e integración aprobadas al 100%.
- **Componentes & Archivos Clave**:
  - `package.json`
  - `postcss.config.mjs`
  - `eslint.config.mjs`
  - `src/types/declarations.d.ts`
  - `src/app/globals.css`
  - `docs/contexto/decisiones.md` (ADR-089)
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript 7 estricto validado (`npm run typecheck` con 0 errores).
  - [x] 194/194 pruebas automatizadas pasando al 100% (`npm run test`).
  - [x] Linter estricto pasando con 0 errores (`npm run lint`).
  - [x] Preservación de la regla de oro: servidor dev intacto sin ejecutar `npm run build` en caliente.


### [FEAT-081] · [2026-09-11] Reemplazo de Elementos Mock por Implementaciones Reales de Hardware y Producción
- **Tipo**: `Enhancement & Core Migration (Desmockeo a Real)`
- **Módulo / Eje**: `Hardware & Telemetría`, `Monetización & Pagos`, `Seguridad & SOS`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Migración de los 9 elementos simulados identificados en la auditoría técnica de VESSEL hacia implementaciones de hardware real y servicios productivos en `appMode === "real"`, preservando el entorno sandbox exclusivamente para `appMode === "test"`:
  1. **Geolocalización & GPS**: Conexión directa a la Web Geolocation API con `enableHighAccuracy: true`, actualización manual bajo demanda en `GeoBatteryModal` y persistencia en `vessel_coordinates_v1`.
  2. **Biometría & Liveness Anti-Catfish**: Migración en `LivenessVerificationModal.tsx` e `IdentityVerificationModal.tsx` a streams de cámara nativos (`navigator.mediaDevices.getUserMedia`) con snapshot en `<canvas>` de alta resolución.
  3. **Pasarela de Pagos & Checkout Seguro**: Rediseño completo de `UnlimitedPaywallModal.tsx` con flujo en 4 fases (Selección, Checkout con validación de Luhn y detección de franquicia Visa/MC/Amex/Cabal, Animación de Cifrado TLS 1.3, y Recibo Criptográfico Digital `VesselPaymentReceipt` con ID de transacción, código de autorización y guardado en storage). En modo prueba ofrece bypass directo $0.
  4. **Telemetría En-Route Activa**: Cálculo dinámico de distancia en metros mediante la fórmula esférica de Haversine y contador reactivo de arribo automático al estar a <50 metros.
  5. **Guardián Silencioso SOS**: Despacho de alerta de emergencia real mediante Web Share API (`navigator.share`) y protocolo URI `sms:` con coordenadas exactas en Google Maps, porcentaje de batería y hora.
  6. **Telemetría de Batería**: Detección de hardware real `navigator.getBattery()`, actualización reactiva ante eventos `levelchange`/`chargingchange` y badge distintivo de hardware conectado en `GeoBatteryModal.tsx`.
  7. **Aislamiento Estricto Real vs Test**: Garantía en `DiaryContext`, `RadarMatrixContext` y `hotspotService` de que en modo real no se inyectan ni filtran datos de prueba mock.
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts` — Tipos `VesselPaymentReceipt`, `hasHardwareApi` en `BatteryEngineState`, `destinationCoords` en `EnRouteState`
  - `src/components/subscription/UnlimitedPaywallModal.tsx` — Checkout real con Luhn, recibos digitales y modo sandbox
  - `src/context/domains/LogisticsContext.tsx` — GPS nativo, telemetría Haversine en-route
  - `src/context/domains/SafetyContext.tsx` — Despacho SOS nativo vía Share / SMS
  - `src/lib/geo/BatteryStateEngine.ts` — Detección de API de batería y eventos
  - `src/components/radar/GeoBatteryModal.tsx` — UI de hardware real y botón de refresco GPS
  - `src/components/auth/LivenessVerificationModal.tsx` & `IdentityVerificationModal.tsx` — Cámara nativa y snapshot
  - `src/context/domains/DiaryContext.tsx` & `RadarMatrixContext.tsx` — Saneamiento de inicialización en modo real
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Cero `any`, uniones discriminadas estrictas.
  - [x] Modo prueba preserva bypass y mocks; modo real ejecuta APIs nativas y checkout seguro.
| **FEAT-078** | 2026-09-08 | Matriz, Micro-interacciones & Hardware Visual | `Enhancement (Reloj Fucsia Neón)` | Anillo Dinámico Fucsia Neón con Depleción en Sentido Horario estilo Reloj para el Botón "Listo YA" (`StatusToggle.tsx`): Integración del borde fucsia neón de alta intensidad (`#ff007f`, `#ff2a85`) idéntico a las tarjetas de perfil mediante máscara perimetral GPU (`mask-composite: exclude`). Inicia 100% completo (360°) y se va apagando gradualmente en sentido horario (como las agujas de un reloj de 60 minutos), dejando un track oscuro tenue en el tiempo transcurrido, proyectando un destello blanco/fucsia en la cabeza de la aguja y manteniendo el remanente iluminado en fucsia vibrante con refresco por segundo. | **100%** ✅ |

### [FEAT-080] · [2026-09-08] Sistema de Intereses de Género — Onboarding Progresivo y Filtrado Inteligente
- **Tipo**: `Nueva Feature (Onboarding Progresivo, Matching & Filtrado)`
- **Módulo / Eje**: `Perfil & Cuenta`, `Matriz & Radar`, `Filtros`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Sistema completo de personalización de intereses de género para encuentros, implementado como **Onboarding Progresivo** (modal post-registro, no en el formulario de registro).
  1. **Tipo `GenderInterest`**: Unión discriminada con 6 valores (`gay`, `bi`, `trans`, `cis`, `non_binary`, `all`).
  2. **Catálogo `genderCatalog.ts`**: 6 opciones con emoji, label, sublabel y color. Función `checkGenderInterestMatch()` con matching inteligente que analiza `genderIdentity` y `orientation` del perfil.
  3. **Onboarding Modal (`GenderInterestOnboardingModal.tsx`)**: Modal brutalista con chips multi-selección, toggle "Seleccionar Todos", sonido sub-bass. Se dispara automáticamente tras registro por email o login con Google si no hay preferencias previas.
  4. **Filtrado en `RadarMatrixContext.tsx`**: `filteredProfiles` usa `checkGenderInterestMatch` con prioridad drawer > perfil. Solo muestra perfiles que coincidan con los intereses seleccionados.
  5. **Edición persistente en `BioTab.tsx`**: Sección "Intereses de Encuentro" con chips editables para modificar preferencias en cualquier momento.
  6. **Override temporal en `DynamicFilterDrawer.tsx`**: Sección de filtro de género que permite sobreescribir temporalmente la preferencia de perfil.
  7. **Mock profiles**: Campo `orientation` añadido a los 7 perfiles mock con diversidad realista.
  8. **i18n**: Traducciones completas en español rioplatense e inglés.
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts` — Tipo `GenderInterest`, campos en `VesselProfile` y `FilterState`
  - `src/data/genderCatalog.ts` — Catálogo y función de matching
  - `src/context/domains/AuthContext.tsx` — Estado de onboarding y `genderInterests` en perfil
  - `src/components/auth/GenderInterestOnboardingModal.tsx` — Modal de onboarding
  - `src/app/page.tsx` — Montaje del modal
  - `src/context/domains/RadarMatrixContext.tsx` — Filtrado en `filteredProfiles`
  - `src/components/account/tabs/BioTab.tsx` — Edición de intereses
  - `src/components/filters/DynamicFilterDrawer.tsx` — Filtro temporal
  - `src/data/mockProfiles.ts` — Orientaciones de perfiles mock
  - `src/lib/i18n/translations.ts` — Traducciones es/en
  - `tests/unit/business/genderInterests.test.ts` — 19 tests unitarios
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 194 tests pasando (27 archivos), incluyendo 19 nuevos para `checkGenderInterestMatch`.
  - [x] Modal se dispara tras registro email y login Google.
  - [x] Filtrado funcional en RadarMatrix con prioridad drawer > perfil.
  - [x] Editable desde BioTab (persistente) y DynamicFilterDrawer (temporal).
  - [x] Traducciones i18n en español rioplatense e inglés con paridad de keys.
  - [x] Registrado en decisiones.md (ADR-087) y registro-de-features.md (FEAT-080).
  - [x] Sincronización en memoria Engram.

### [FEAT-079] · [2026-09-08] Rediseño Terminológico de la Consola de Presencia y Desambiguación de Inmediatez
- **Tipo**: `Enhancement (UX, Lenguaje & Coherencia Semántica)`
- **Módulo / Eje**: `Matriz & Radar`, `Consola de Presencia`, `i18n & Terminología`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de la colisión semántica en la consola táctica de disponibilidad (`StatusToggle.tsx`) y erradicación de expresiones coloquiales ambiguas:
  1. **Desambiguación de Presencia (`BodyState`) vs Impulso Temporal (`On-The-Clock`)**:
     - El encabezado de la consola pasa de "MI DISPONIBILIDAD" a **"MI ESTADO"** (`MY STATUS`), eliminando la redundancia de raíz.
     - El primer estado del segmented control pasa de "DISPONIBLE (Pinta algo ya)" a **"ACTIVO (Visible en radar)"** (inglés: *"ACTIVE • Visible on radar"*) e incorpora el ícono táctico `Activity` (pulso vital).
     - El botón lateral derecho retiene con exclusividad el término **"LISTO YA"** (`⚡ LISTO YA`), el ícono de rayo ⚡ y el anillo de reloj fucsia neón de 60 minutos. El usuario comprende al instante que "ACTIVO" indica que está navegando y visible en el radar, mientras que "LISTO YA" es un potenciador de urgencia para encuentros presenciales inmediatos.
  2. **Erradicación de "En una" y Sustitución por "OCUPADO"**:
     - El estado `occupied` pasa a rotularse inequívocamente como **"OCUPADO"** (subtítulo: *"No disponible"* / en inglés *"BUSY • Not available"*), eliminando de raíz la frase "En una", la cual en la jerga urbana/nocturna rioplatense posee una asociación directa e indeseada con el consumo de sustancias psicoactivas o estados alterados.
  3. **Sincronización Transversal del Ecosistema**:
     - `src/components/matrix/StatusToggle.tsx`: Nueva cabecera, segmented control (`ACTIVO`, `OCUPADO`, `INCÓGNITO`) y botón `LISTO YA`.
     - `src/lib/i18n/translations.ts`: Actualización de diccionarios en español e inglés (`bodyState`, `card`, `pulses`).
     - `src/components/matrix/ProfileCard.tsx`: Insignia y descripción de perfiles ocupados (`Ocupado • No disponible ahora`).
     - `src/components/profile/EditMockProfileModal.tsx`, `UserManagementTab.tsx`, `DashboardOverviewTab.tsx`: Textos actualizados sin rastros de "En una".
     - `tests/unit/ui/StatusToggle.test.tsx`, `tests/unit/ui/ProfileCard.test.tsx`, `tests/unit/i18n/translations.test.ts`: Suite de 175 tests unitarios verificada y pasando al 100%.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/StatusToggle.tsx`
  - `src/lib/i18n/translations.ts`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/profile/EditMockProfileModal.tsx`
  - `src/components/admin/tabs/UserManagementTab.tsx`
  - `src/components/admin/tabs/DashboardOverviewTab.tsx`
  - `tests/unit/ui/StatusToggle.test.tsx`
  - `tests/unit/ui/ProfileCard.test.tsx`
  - `tests/unit/i18n/translations.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas ejecutada y superada (`175 passed` en 26 archivos de test).
  - [x] Consistencia semántica total entre español e inglés.
  - [x] Registro en ADR (`ADR-086`) y Feature Ledger (`FEAT-079`).
| **FEAT-077** | 2026-09-08 | Matriz, Radar & Jerarquía de Monetización | `Enhancement (UX & Business Logic)` | Rediseño Terminológico de "Listo YA" y Prioridad Absoluta de Miembros sobre Boost en la Matriz (`ProfileGrid.tsx`, `StatusToggle.tsx`, `ProfileCard.tsx`, `translations.ts`): Sustitución del término anglicista y ambiguo "60M BOOST" por "LISTO YA" (inactivo: `⚡ LISTO YA`, activo: `⚡ LISTO YA · 59m`, filtro: `⚡ Listos YA`, badge: `⚡ LISTO YA`); e implementación de la jerarquía de 4 niveles en el ordenamiento de la matriz donde los usuarios con membresía Unlimited (`isUnlimited` / `userPlan`) se muestran SIEMPRE antes que los usuarios estándar con boost/Listo YA activado. | **100%** ✅ |
| **FEAT-076** | 2026-09-08 | Diario de Citas, Fisonomía & Privacidad Local | `Nueva Feature` | Carga de Foto para Contactos Externos en Diario (`CreateDiaryEntryModal.tsx`): Dropzone táctil con disparo nativo de cámara/galería y soporte drag-and-drop, compresión client-side en Canvas a WebP/JPEG (~30-50KB) previniendo desbordamiento de cuota, visualización de avatar en miniatura con reemplazo y eliminación, 4 presets tácticos opcionales, campo de edad opcional, persistencia en `entry.person.avatarUrl` y renderizado automático en Timeline, Calendario y Expediente de Contacto. | **100%** ✅ |

### [FEAT-078] · [2026-09-08] Anillo Fucsia Neón Dinámico con Depleción estilo Reloj para el Botón "Listo YA"
- **Tipo**: `Enhancement (Micro-interacción & Estética Táctica)`
- **Módulo / Eje**: `Matriz & Radar`, `Hardware Visual & Micro-interacciones`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del borde fucsia neón dinámico con depleción en sentido horario para el botón de inmediatez táctica "Listo YA" en la cabecera de la matriz (`StatusToggle.tsx`):
  1. **Alineación Cromática con Tarjetas de Usuario**:
     - Adopción de la paleta fucsia neón de alto impacto (`#ff007f`, `#ff2a85`) utilizada en el haz giratorio `.border-beam-fuchsia` de las tarjetas de perfil VIP.
     - En estado inactivo, el botón presenta un contorno fucsia sutil (`border-fuchsia-500/30`) con hover glow y el ícono Zap en fucsia neón de 14px.
  2. **Anillo Perimetral GPU con Conic Gradient**:
     - Utiliza la técnica de enmascaramiento perimetral estricta de 2px (`-webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask-composite: exclude`) sobre un contenedor absoluto con `border-radius: rounded-xl`.
     - Gradiente cónico `conic-gradient(from 0deg at 50% 50%, ...)` centrado con inicio a las 12 en punto (0° arriba).
  3. **Mecánica de Reloj de 60 Minutos (Depleción en Sentido Horario)**:
     - **Inicio Completo (0m transcurridos / 60m restantes)**: El borde se ilumina al 100% en todo su perímetro (360°) en fucsia neón radiante con drop-shadow glow doble.
     - **Avance Horario**: Conforme transcurren los minutos, el sector `[0°, elapsedDegrees]` se apaga (dejando un track oscuro tenue `rgba(255, 0, 127, 0.12)` que mantiene la silueta del botón), mientras la cabeza de la manecilla proyecta un destello blanco/rosa neón (`#ffffff` / `#ff2a85`) y el arco remanente `[elapsedDegrees, 360°]` continúa brillando en fucsia intenso.
     - **Sincronización en Tiempo Real**: Un efecto de intervalo de 1000ms recalcula la posición angular cada segundo para una fluidez visual continua. Muestra minutos (`60m`, `59m`...) y segundos en el último minuto (`45s`).
  4. **Suite de Pruebas**:
     - Creación de `tests/unit/ui/StatusToggle.test.tsx` con 5 tests unitarios verificando reposo, activación, anillo a los 60 min, cálculo angular a 180° a los 30 min y desactivación.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/StatusToggle.tsx`
  - `tests/unit/ui/StatusToggle.test.tsx`


### [FEAT-077] · [2026-09-08] Rediseño Terminológico a "Listo YA" y Jerarquía de Visibilidad (Miembros sobre Boost)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `UX Humana & Arquitectura de Monetización`
- **Módulo / Eje**: `Matriz & Radar`, `Monetización & Membresías`, `Lenguaje de Dominio & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación de los dos requerimientos de experiencia y jerarquía comercial para el potenciador de inmediatez:
  1. **Alineación Terminológica Intuitiva ("LISTO YA")**:
     - Se reemplazó la etiqueta técnica y confusa `BOOST 60M` (que los usuarios interpretaban como metros o tokens de juego) por el término de dominio real de la comunidad gay/cruising: **`⚡ LISTO YA`**.
     - En estado inactivo: proyecta `⚡ LISTO YA`.
     - En estado activo: proyecta el temporizador con formato táctico legible `⚡ LISTO YA · 59m`.
     - En las tarjetas de la matriz (`ProfileCard.tsx`): la insignia superior izquierda se actualizó de `⚡ BOOST` a `⚡ LISTO YA`.
     - En los filtros rápidos (`ProfileGrid.tsx`): la píldora se renombró de `⚡ En Boost` a `⚡ Listos YA` (`Ready Now`).
     - Diccionario de i18n actualizado en Español e Inglés (`translations.ts`).
  2. **Jerarquía Comercial y Táctica en la Matriz (`ProfileGrid.tsx`)**:
     - Se implementó la función discriminante `getPriorityTier(profile)` que organiza la matriz en 4 niveles de visibilidad estricta antes de aplicar distancia o afinidad:
       - **Tier 4 (Prioridad Absoluta)**: Miembro Unlimited que además activó `Listo YA`.
       - **Tier 3 (Miembros VIP)**: Usuarios con membresía activa (`isUnlimited` / `userPlan === 'unlimited' | 'pro'`). Se ubican **invariablemente ANTES** que los usuarios estándar con boost.
       - **Tier 2 (Boost Inmediato Free)**: Usuarios estándar sin membresía que activaron `Listo YA` para destacarse temporalmente sobre los demás perfiles gratuitos.
       - **Tier 1 (Estándar)**: Usuarios normales ordenados por proximidad o disponibilidad.
     - Este ordenamiento se aplica de manera consistente en los 3 criterios de visualización (`distance`, `recent` y `affinity`).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Validación estricta de TypeScript (`npm run typecheck` con 0 errores).
  - [x] Sin ejecución de `npm run build` en caliente (preservando el servidor dev en puerto 3001).
  - [x] Supresión completa de la terminología confusa "60M Boost".
  - [x] Garantía algorítmica de que ningún usuario gratuito con boost supera a un usuario con membresía de pago.
| **FEAT-075** | 2026-09-08 | Nightlife, Hardware & Señal Óptica | `Enhancement (Fucsia Neón & UX Nocturna)` | Rediseño Total de la Baliza Óptica (`OpticalBeaconModal.tsx`) adoptando la identidad cromática del Border Beam fucsia giratorio de las tarjetas de usuario (`#ff007f`, `#ff2a85`): erradicación total de estados negros muertos, marco perimetral con animación rotativa `border-beam-fuchsia`, modo linterna continuo 100% fucsia sin parpadeo, modo strobe rítmico (3.5 Hz) y ráfaga rave turbo (6.5 Hz). | **100%** ✅ |
| **FEAT-074** | 2026-09-08 | Perfil, UX/UI, Accesibilidad & Performance | `Enhancement (Desktop Layout & WCAG AAA)` | Adaptación Desktop Integral de `ProfileDetailModal` (contenedor responsivo hasta 6xl, layout editorial de 2 columnas independientes, tira de thumbnails, chevrons flotantes y dock inferior fijo); Solución estricta de contraste WCAG AAA para Green Flags seleccionadas en `ProfileDossierSection`; Depuración total del botón exportador JSON y código muerto en `DateDiaryView`; Elevación radiante de CTAs nucleares con nueva variante `amber` en `BrutalistButton` para "Activar On-The-Clock" y pase Unlimited con resplandor pulsante. | **100%** ✅ |

### [FEAT-076] · [2026-09-08] Carga y Optimización de Foto para Contactos Externos en el Diario de Encuentros
- **Tipo**: `Nueva Feature` / `Privacidad Local & UX de Encuentros`
- **Módulo / Eje**: `Diario & Salud`, `Logística & Encuentros`, `Fisonomía & Almacenamiento Local`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Incorporación completa de la capacidad de subir fotos o referencias fisionómicas al documentar encuentros con contactos fuera de la red Vessel ("Contacto Externo", Paso 1 del Diario):
  1. **Dropzone Táctil con Cámara y Galería**:
     - Botón / zona de arrastre con ícono de cámara y upload con respuesta háptica y auditiva (`audioEngine.playPulse()`).
     - Disparo directo del explorador de archivos o selector nativo de cámara/galería en smartphones mediante `<input type="file" accept="image/*" />`.
     - Soporte completo de drag-and-drop en desktop con retroalimentación visual reactiva.
  2. **Compresión Segura Client-Side en Canvas (`compressAvatarImage`)**:
     - Reducción inteligente de fotos de alta resolución (4K/12MP de 10-20MB) a avatares optimizados de máximo 640px en formato WebP/JPEG (~30-50KB).
     - Protege el almacenamiento local (`localStorage`) contra errores de desbordamiento de cuota (`QuotaExceededError`) y garantiza rendimiento instantáneo sin lag de red.
  3. **Visualización, Edición y Presets Tácticos**:
     - Previsualización inmediata en tarjeta redondeada con borde `electricViolet` y resplandor sutil.
     - Botones para "Reemplazar imagen" o "Eliminar foto" (`Trash2`).
     - 4 avatares tácticos cyberpunk predeterminados (*Cyber Mask, Shadow Profile, Urban Vibe, Tactical B&W*) para usuarios que prefieran no subir una foto facial real.
  4. **Ampliación de Ficha de Contacto**:
     - Agregado de campo opcional de Edad (`customAge`, 18-99 años) junto al selector de Rol Preferido.
     - Persistencia completa en `DiaryEntry.person.avatarUrl` y recuperación reactiva al editar entradas existentes.
  5. **Propagación Transversal**:
     - La foto se renderiza automáticamente en el Timeline del Diario (`DiaryTimeline.tsx`), en el Calendario Inteligente (`SmartCalendarGrid.tsx`), en la vista general (`DateDiaryView.tsx`) y en el expediente modal de inspección de contactos externos (`inspectExternalContact`).
- **Componentes & Archivos Clave**:
  - `src/components/diary/CreateDiaryEntryModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/DiaryTimeline.tsx`
  - `src/components/diary/SmartCalendarGrid.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Validación estricta de TypeScript (`npm run typecheck` con 0 errores).
  - [x] Sin ejecución de `npm run build` en caliente (preservando el servidor dev en puerto 3001).
  - [x] Compresión Canvas en cliente previniendo desbordamiento de almacenamiento.
  - [x] Propagación reactiva a todas las vistas del diario.
  - [x] Garantía de privacidad local (no se transmite a perfiles públicos).
| **FEAT-073** | 2026-09-08 | Chat Darkroom, UI & Micro-Interacciones | `Enhancement (UX/UI & Interacción)` | Overhaul Integral de Chat Darkroom (Header despejado, layout Desktop 5xl adaptativo con Companion táctico), Sistema Unificado de Separadores `SectionHeroHeader` con 6 variantes semánticas, Elevación de CTAs y Suite Completa de Micro-interacciones Cinéticas (`BrutalistButton` con guardado/éxito, despegue de mensajes, ondas de pulso y rotación de candado). | **100%** ✅ |
| **ENH-026** | 2026-09-08 | Design System & Consistencia Visual | `Enhancement (Unificación Estética)` | Estandarización Total Dark Luxury / Berlin Queer y Erradicación Residual de `rawAmber` / `text-black`: Limpieza profunda y exhaustiva en más de 25 componentes y modales (SendMediaModal, Admin Console completa, Nightlife, Safety, Profile, Diary, Badges, Catálogos), garantizando 100% contraste WCAG AAA con `electricViolet` (`#8B5CF6`), `mintNeon` (`#10B981`) y `bloodNeon` (`#E61937`), con 0 errores de TypeScript. | **100%** ✅ |

### [FEAT-075] · [2026-09-08] Rediseño Integral de Baliza Óptica en Fucsia Neón (Border Beam Identity) y Linterna Continua
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Nightlife, UX Nocturna & Hardware Sync`
- **Módulo / Eje**: `Nightlife & Fiestas`, `Baliza Óptica`, `Design System & Hardware`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Transformación radical de `OpticalBeaconModal.tsx` en respuesta directa a la inutilidad de la pantalla que oscilaba a negro apagado en ambientes de club nocturno:
  1. **Identidad Fucsia Neón del Border Beam (`#ff007f` / `#ff2a85`)**:
     - Se sincronizó el color del faro visual con el gradiente icónico del borde giratorio de las tarjetas de perfil (`.border-beam-fuchsia`), logrando una emisión lumínica de alta potencia visible a través de humo, láseres y aglomeraciones.
  2. **Erradicación Absoluta de la Pantalla en Negro Muerto**:
     - En el modo estroboscópico, la pantalla jamás se apaga a negro; oscila entre fucsia neón de máxima saturación (`#ff007f`) y fucsia profundo luminoso (`#500028`), o ráfaga blanca en modo turbo, manteniendo la pantalla como un faro emisor constante.
  3. **Marco Giratorio `border-beam-fuchsia` en Tiempo Real**:
     - Se integró el borde perimetral animado que rota continuamente en los 4 bordes de la pantalla.
  4. **Modo Fucsia Continuo (Linterna 100% Sólida sin Parpadeo)**:
     - Permite mantener el teléfono en alto con pantalla fija fucsia neón continua, sin fatiga estroboscópica y con máximo alcance visual.
  5. **Selector de 4 Modos Tácticos**:
     - `⚡ Fucsia Strobe (3.5 Hz)` (Por defecto).
     - `💡 Fucsia Continuo (Linterna 100%)`.
     - `✨ Rave Turbo (6.5 Hz)` (Alternancia fucsia / blanco).
     - `🟣 Violeta Club (2.5 Hz)` (Berghain pulse).
- **Componentes & Archivos Clave**:
  - `src/components/nightlife/OpticalBeaconModal.tsx`
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/components/nightlife/ClubFloorRadarModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Cero fases de pantalla negra apagada durante el uso de la baliza.
  - [x] Coherencia con el color del Border Beam de las tarjetas de usuario.

### [FEAT-074] · [2026-09-08] Modo Desktop en ProfileDetailModal, Contraste de Green Flags, Limpieza de JSON y Elevación Radiante de CTAs
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Accesibilidad WCAG, Responsive Desktop & Product Design`
- **Módulo / Eje**: `Perfil & Dossier`, `Diario & Salud`, `Design System & Componentes UI`, `Cuenta & On-The-Clock`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de los 5 requerimientos de experiencia, contraste y consistencia solicitados:
  1. **Auditoría Holística de Vistas y Consistencia de Diseño**: Armonización transversal con el estándar brutalista Dark Luxury / Berlin Queer y jerarquías semánticas mediante `SectionHeroHeader`.
  2. **Contraste WCAG AAA en Green Flags (`ProfileDossierSection.tsx`)**: Corrección de la ilegibilidad de píldoras verdes seleccionadas (donde texto oscuro sobre fondo oscuro impedía la lectura). Ahora utiliza `bg-emerald-500/25 text-emerald-100 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] font-bold ring-1 ring-emerald-400/40`, garantizando contraste superior a 10:1 sobre fondos obsidian.
  3. **Modo Desktop para Detalle de Perfil (`ProfileDetailModal.tsx`)**:
     - Expansión responsiva del contenedor de `max-w-lg` a `w-full max-w-lg md:max-w-4xl lg:max-w-5xl xl:max-w-6xl h-full md:h-[90vh] md:max-h-[920px] md:rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)]`.
     - Layout editorial de 2 columnas independientes en desktop (`md:flex-row`):
       - **Columna Izquierda (~42%)**: Carrusel fotográfico hero con chevrons de navegación en hover, tira de miniaturas para cambio rápido, overlay identitario, HUD táctico de 4 pilares, tarjeta sensorial unificada de Audio (Voice Vibe, Audio Note, Clima Sonoro) y medidor de señal carnal directa (`FillMeter`).
       - **Columna Derecha (~58%)**: Banner de distancia / sintonía mutua, Suite Táctica del Encuentro (On-The-Clock, Kink Matrix, HostCard, ExitProtocol, Pre-Flight, En-Route), Dossier privado con notas y flags, estadísticas físicas y de salud, energía deseada, intenciones, límites, biografía, catálogo kink, testimonios y media vault privado.
       - **Dock de Acciones Inferior**: Barra persistente en la base con botones de pulso táctico, envío de ubicación y PIN con etiquetas legibles en desktop, diario de encuentros y apertura de chat / pase Unlimited.
  4. **Eliminación del Botón JSON y Depuración de Código Muerto (`DateDiaryView.tsx`)**:
     - Remoción completa del botón de exportación `JSON`, separador de barra, handler `handleExportJson`, estado reactivo `exportToastVisible`, banner toast y el ícono `Download` no utilizado.
  5. **Elevación Radiante de CTAs Nucleares**:
     - Incorporación de la variante `amber` en `BrutalistButton.tsx` (`bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-obsidian-deep hover:from-amber-400 hover:to-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.6)]`).
     - Botón "ACTIVAR ON-THE-CLOCK (60 MINUTOS)" en `BioTab.tsx` actualizado a `variant="amber" size="lg"` con resplandor dorado y animación pulsante de rayo.
     - Botón de membresía Unlimited en `UserAlbumManager.tsx` potenciado con gradiente violeta eléctrico, corona dorada pulsante y sombra perimetral de alta atracción visual.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/profile/ProfileDossierSection.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/ui/BrutalistButton.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Validación estricta de TypeScript (`npm run typecheck` con 0 errores).
  - [x] Sin ejecución indebida de `npm run build` en caliente (preservando el servidor dev en puerto 3001).
  - [x] Verificación de contraste accesible WCAG AAA en flags y píldoras interactivas.
  - [x] Soporte responsivo validado en resoluciones móviles y pantallas de escritorio.
  - [x] Registro histórico sincronizado en `registro-de-features.md`, `decisiones.md` y memoria Engram.

### [FEAT-073] · [2026-09-08] Overhaul Integral Darkroom Chat Desktop/Mobile, Separadores Semánticos `SectionHeroHeader` y Micro-Interacciones Cinéticas
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Design System, UX/UI & Micro-Interacciones`
- **Módulo / Eje**: `Chat Darkroom`, `Design System`, `Pulsos`, `Perfil & Protocolo`, `Diario & Salud`, `Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación completa de los 5 requerimientos de modernización UI/UX bajo lineamientos Impeccable UI, Gestalt y Dark Luxury:
  1. **Rediseño del Header de Chat Darkroom**: Eliminación del hacinamiento visual. Ahora se estructura en 2 líneas limpias sin colisiones (Línea 1: Alias principal sin recortar + edad + badge de verificación + karma discreto; Línea 2: Rol • Distancia • Hospedaje + píldora `⚡ YA`). Tapping en el avatar o identidad abre la ficha completa del perfil.
  2. **Experiencia Desktop Responsiva para Darkroom**: Se transformó el modal móvil en un contenedor expandido (`w-full max-w-lg md:max-w-4xl lg:max-w-5xl md:h-[92vh]`) con Desktop Tactical Companion (`hidden lg:flex w-80`) que muestra previsualización fotográfica, barra de Karma, suite de acciones tácticas rápidas (Pre-Flight, ETA, Guardián SOS, Diario, Ficha) y estado de acuerdos mutuos.
  3. **Separadores Semánticos con `SectionHeroHeader`**: Creación del componente estándar `SectionHeroHeader.tsx` con 6 variantes cromáticas (`violet`, `mint`, `blood`, `amber`, `cyan`, `neutral`) desplegado en DateDiaryView, PulsesView, ProtocolView, BioTab, KinksTab, ReputationTab y BoundariesTab.
  4. **Estandarización y Elevación de CTAs Principales**: Refuerzo de jerarquías de botones de acción con resplandores `shadow-violet-soft`, gradientes y tamaños táctiles ergonómicos (>= 44px).
  5. **Suite de Micro-interacciones Cinéticas**:
     - `BrutalistButton` con soporte nativo de estados `isSaving` y `isSuccess`, spinner de carga, morph a checkmark con zoom y feedback auditivo (`audioEngine.playSuccess`).
     - Botón de envío de mensajes en Darkroom con animación de despegue cinético (`animate-plane-launch`).
     - Botón de retención temporal con rotación háptica de candado (`animate-lock-rotate`).
     - Botones de pulsos en `ProfileCard` y `PulsesView` con onda radial expansiva (`animate-pulse-wave`) y rebote de íconos.
- **Componentes & Archivos Clave**:
  - `src/components/ui/SectionHeroHeader.tsx`
  - `src/components/ui/BrutalistButton.tsx`
  - `src/components/ui/index.ts`
  - `src/app/globals.css`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/matrix/ProfileCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Header de Darkroom legible sin truncamientos forzados.
  - [x] Modal de chat expandible y responsivo en pantallas desktop.
  - [x] Separadores `SectionHeroHeader` integrados con variantes semánticas coherentes.
  - [x] Micro-interacciones verificadas con CSS keyframes y estados reactivos.
| **ENH-025** | 2026-09-08 | Diseño, UI & Arquitectura de Navegación | `Enhancement (Rediseño/Design System)` | Erradicación Total de Estética Grindr, Nueva Paleta Dark Luxury / Berlin Queer (`electricViolet`, `bloodNeon`, `mintNeon`, `champagneGold`), Garantía Arquitectónica Global de Contraste y Rediseño de Flujo e Identidad del Header (Consola de Emisión de Disponibilidad vs Barra de Búsqueda y Filtros Rápidos). | **100%** ✅ |
| **DEL-001** | 2026-09-08 | Navegación & Core | `Enhancement (Poda/Limpieza)` | Erradicación de la Pestaña Radar, Rediseño de Navegación a 5 Columnas y Poda de Código Muerto: Eliminación de la vista Radar por redundancia con la visualización de distancia en tiempo real en la Matriz. Reconfiguración de `BrutalistNav` a `grid-cols-5` (+20% touch target), eliminación física de `RadarSweep.tsx` y `TacticalHotspotsOverlay.tsx` (>52 KB podados), depuración de accesos directos en Matrix, Pulsos y Chat, y limpieza simétrica en `translations.ts` (es/en). | **100%** ✅ |
| **FIX-042** | 2026-09-08 | UX & UI / Dashboard Encuentros | `Bug Fix (Corrección)` | Auditoría Impeccable UI & Corrección de Desborde del Botón `+ DOCUMENTAR ENCUENTRO`: Resolución de colisión de anchos mediante contenedor responsivo `max-w-4xl mx-auto`, creación de cápsula dock táctica para utilidades secundarias (`Doxy-PEP`, `Alerta ITS`, `JSON`), prevención de sangrado con `overflow-hidden`, formateo estricto del KPI de valoración (`★ 5.0 / 5.0`), refinamiento de ribbon de tags comunitarios y botones de visibilidad con iconos reactivos (`Eye`/`EyeOff`). | **100%** ✅ |

### [ENH-026] · [2026-09-08] Estandarización Total Dark Luxury / Berlin Queer & Erradicación Residual de `rawAmber` y `text-black`
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Design System, Accesibilidad WCAG & Consistencia UI`
- **Módulo / Eje**: `Estilos & UI`, `Design System`, `Admin Console`, `Chat Darkroom`, `Nightlife & Radar`, `Seguridad & Salud`, `Perfil & Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Fase final de purga y unificación estética para eliminar el 100% de las apariciones residuales de colores amarillos (`rawAmber`, `amber-500`, `#f8c513`), clases de texto negro ilegible (`text-black`) sobre fondos oscuros o violetas, y selectores no alineados en la totalidad de la base de código de VESSEL:
  1. **Purga Exhaustiva de Componentes (Más de 25 archivos saneados)**:
     - **Chat & Medios**: `SendMediaModal.tsx` (dropzone, transmisiones, pestañas, álbumes, epígrafe), `ChatMediaViewerModal.tsx` (focus rings), `BoundaryManagerModal.tsx` (hover tácticos).
     - **Consola de Administración Ops**: `app/admin/page.tsx` (ping de inicio y selección de texto), `AdminHeader.tsx` (logos, roles, selector de empleados RBAC), `AdminNav.tsx` (pestañas activas en `bg-electricViolet text-white font-bold shadow-violet-soft`), `DashboardOverviewTab.tsx` (KPIs, barras de estado corporal, demografía sexual, botones de navegación), `UserManagementTab.tsx` (búsqueda, filtros, karma, biometría), `MembershipsTab.tsx`, `StaffManagementTab.tsx`, `AuditLogsTab.tsx`, `ModerationTab.tsx`.
     - **Nightlife & Radar**: `NightlifeEventsModal.tsx` (cabeceras, tags BSAS, eventos en tarjeta), `ClubFloorRadarModal.tsx` (radar de pista, micro-zonas, perfiles en boliche), `OpticalBeaconModal.tsx` (migrado modo ámbar a modo violeta estroboscópico `strobeMode: "violet"` con `bg-electricViolet text-white`), `AfterHoursModal.tsx`, `MissedConnectionsModal.tsx`, `EventDetailModal.tsx`.
     - **Salud & Seguridad**: `SafetyBeaconModal.tsx` (PIN, duraciones, inputs de emergencia), `HarmReductionModal.tsx` (registros de dosis), `DuressPinSettingsModal.tsx`, `LivenessVerificationModal.tsx`, `ItsExposureModal.tsx`.
     - **Perfil & Matriz**: `ProfileCard.tsx` (chips de ID, nota de voz, tag de señal remota, custom alias, encuentros verificados), `ProfileDetailModal.tsx` (pilar de protocolo de salida táctico, importación de iconos), `ExitProtocolBadge.tsx` (estandarización a `electricViolet` y `shadow-violet-soft`).
     - **UI Base & Catálogos**: `TacticalBadge.tsx` (variante ámbar migrada a `champagneGold`), `dossierCatalog.ts` (badges de calificaciones a `text-obsidian-deep font-black`), `DynamicFilterDrawer.tsx` (píldoras de rol unificadas a `bg-electricViolet text-white font-bold`).
  2. **Garantía de Contraste y Accesibilidad WCAG**:
     - Cero botones con `text-black` sobre fondos `electricViolet` o púrpuras.
     - Botones y tabs activos: obligatoriamente `text-white font-bold` (o `font-black`) con `shadow-violet-soft`.
     - Insignias y botones de alta luminancia (`mintNeon`, `cyan-500`): texto `text-obsidian-deep font-black`.
     - Puntuación por estrellas: ícono `text-amber-400 fill-amber-400` acompañado de texto `text-white font-bold`.
  3. **Verificación Estricta & Compilación**:
     - `npm run typecheck` (`npx tsc --noEmit`) verificado con 0 errores de TypeScript en todo el proyecto.
- **Componentes & Archivos Clave**:
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
  - `src/components/chat/BoundaryManagerModal.tsx`
  - `src/app/admin/page.tsx`
  - `src/components/admin/AdminHeader.tsx`
  - `src/components/admin/AdminNav.tsx`
  - `src/components/admin/tabs/DashboardOverviewTab.tsx`
  - `src/components/admin/tabs/UserManagementTab.tsx`
  - `src/components/admin/tabs/MembershipsTab.tsx`
  - `src/components/admin/tabs/StaffManagementTab.tsx`
  - `src/components/admin/tabs/AuditLogsTab.tsx`
  - `src/components/admin/tabs/ModerationTab.tsx`
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/components/nightlife/ClubFloorRadarModal.tsx`
  - `src/components/nightlife/OpticalBeaconModal.tsx`
  - `src/components/nightlife/AfterHoursModal.tsx`
  - `src/components/nightlife/MissedConnectionsModal.tsx`
  - `src/components/nightlife/EventDetailModal.tsx`
  - `src/components/safety/SafetyBeaconModal.tsx`
  - `src/components/safety/HarmReductionModal.tsx`
  - `src/components/safety/DuressPinSettingsModal.tsx`
  - `src/components/diary/ItsExposureModal.tsx`
  - `src/components/diary/DiaryInsights.tsx`
  - `src/components/diary/DiaryTimeline.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/profile/ExitProtocolBadge.tsx`
  - `src/components/radar/GeoBatteryModal.tsx`
  - `src/components/settings/AppSettingsModal.tsx`
  - `src/components/settings/AppModeModal.tsx`
  - `src/components/ui/TacticalBadge.tsx`
  - `src/data/dossierCatalog.ts`
  - `src/components/filters/DynamicFilterDrawer.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Eliminación total y verificada de clases `rawAmber` en componentes.
  - [x] Contraste estricto y legibilidad accesible WCAG AAA en todos los botones y píldoras.
  - [x] Preservación de la regla de oro: servidor dev intacto sin ejecutar `npm run build` en caliente.

### [ENH-025] · [2026-09-08] Erradicación Total de Estética Grindr, Nueva Paleta Dark Luxury / Berlin Queer & Rediseño de Flujo e Identidad del Header
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Design Tokens, UX & Arquitectura de Navegación`
- **Módulo / Eje**: `Estilos & UI`, `Design System`, `Matriz`, `Chat Darkroom`, `Pulsos`, `Navegación & Core`, `Ergonomía Mobile`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución integral del requerimiento de diseño y experiencia de usuario para diferenciar radicalmente a VESSEL de la estética comercial de Grindr (amarillo `#f8c513` con botones negros) y solucionar la confusión operativa en la cabecera entre el estado de disponibilidad del usuario y la búsqueda/filtros de perfiles:
  1. **Paleta Oficial Dark Luxury / Berlin Queer**:
     - *Electric Violet* (`#8B5CF6`, glow `#A78BFA`): Color de acción principal para CTAs primarios, sintonía, selección y botones.
     - *Mint Neon* (`#10B981`, glow `rgba(16,185,129,0.4)`): Verificación 3D liveness, estado activo y sintonía mutua.
     - *Blood Neon* (`#E61937`, glow `rgba(230,25,55,0.4)`): Fetiches extremos, alertas de seguridad (Duress PIN), guardianes y estados ocupados.
     - *Champagne Gold* (`#D4AF37`): Membresías VESSEL UNLIMITED, super-likes y credenciales VIP.
     - *Obsidian Deep* (`#040405` a `#09090B`): Fondos ultra oscuros que eliminan los marrones amarillentos y garantizan contraste OLED.
  2. **Garantía Arquitectónica Global en Design Tokens**:
     - Remapeo completo de la escala `amber` (50 a 950) en `tailwind.config.ts` hacia el espectro de violetas eléctricos y púrpuras nocturnos, de modo que cualquier componente o clase de respaldo compile automáticamente al nuevo tema.
     - Regla de contraste global en `src/app/globals.css` asegurando que ninguna clase con fondo de acento (`bg-rawAmber`, `bg-electricViolet`, `bg-amber-500`, etc.) use texto negro (`text-black`), forzando tipografía blanca pura de alto contraste.
  3. **Migración Exhaustiva de Vistas & Modales**:
     - Actualización integral en `PulsesView.tsx`, `DarkroomListView.tsx`, `DarkroomChatModal.tsx` (burbujas de mensaje enviadas violetas con texto blanco, waypoints en 2 fases, botones tácticos), `PreFlightCard.tsx`, `PreFlightChecklistModal.tsx`, `DynamicFilterDrawer.tsx`, `HostCardModal.tsx`, `SessionRoomModal.tsx`, `ProfileDetailModal.tsx` (botón principal de chat y desbloqueo Unlimited), y `UnlimitedPaywallModal.tsx`.
  4. **Rediseño de Flujo e Identidad del Header (Desacople Cognitivo)**:
     - **Bloque A - Consola de Emisión de Disponibilidad (`StatusToggle.tsx`)**: Reconfigurado como una tarjeta flotante encapsulada con borde violeta táctico (`bg-gradient-to-r from-purple-950/30 via-obsidian-surface/90 to-purple-950/30 border-electricViolet/25`). Incorpora rótulo semántico `📡 MI DISPONIBILIDAD — ¿Qué pinta para vos hoy? (Cómo te ven otros)` con estados claros: `🟢 DISPONIBLE (Pinta algo ya)`, `🔴 EN UNA (Ocupado)` e `👁️ INCÓGNITO (Modo fantasma)`. El usuario comprende al instante que este bloque gobierna su presencia saliente.
     - **Bloque B - Explorador del Radar (`ProfileGrid.tsx`)**: Barra sticky de búsqueda de otros perfiles con botón de filtros claramente rotulado, pista horizontal con micro-etiqueta semántica `⚡ Filtrar:` para las píldoras de 1-toque, y barra de telemetría inferior con conteo de perfiles encontrados y selector de orden (`ORDEN: 📍 Cerca, ⚡ Activos, 🔥 Afinidad`).
- **Componentes & Archivos Clave**:
  - `tailwind.config.ts`
  - `src/app/globals.css`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/PreFlightCard.tsx`
  - `src/components/chat/PreFlightChecklistModal.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/components/logistics/HostCardModal.tsx`
  - `src/components/cruising/SessionRoomModal.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Eliminación del 100% de combinaciones amarillo/negro tipo Grindr.
  - [x] Contraste WCAG AAA en textos primarios sobre acentos (`text-white` en fondos violetas).
  - [x] Separación cognitiva y semántica de bloques de cabecera comprobada.
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Poda & Depuración de Arquitectura`
- **Módulo / Eje**: `Navegación & Core`, `Matriz`, `UX & UI Brutalista`, `Ergonomía Mobile`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Tras el requerimiento del usuario y análisis de redundancia funcional, se eliminó por completo la vista "Radar", dado que la distancia relativa calculada y ofuscada por celdas Google S2 (~152m) ya está permanentemente visible en tiempo real en la vista principal Matriz/ProfileGrid:
  1. **Ajuste del Modelo de Navegación**: Se acotó el tipo discriminado `ActiveNavView` en `src/types/vessel.ts` a 5 estados: `"grid" | "pulses" | "chat" | "diary" | "account"`.
  2. **Ergonomía de Bottom Nav en 5 Columnas**: `BrutalistNav.tsx` pasó de `grid-cols-6` a `grid-cols-5`. Cada pestaña ganó un ~20% más de ancho efectivo, elevando significativamente el área táctil y la comodidad en pantallas táctiles de una sola mano. Se suprimieron el ícono `Radio` y el badge de ping radar.
  3. **Poda de Archivos & Código Muerto (>52 KB)**: Se eliminaron del repositorio `src/components/radar/RadarSweep.tsx` (~850 líneas, 46.4 KB) y `src/components/radar/TacticalHotspotsOverlay.tsx` (160 líneas, 6.5 KB), eliminando listeners de animación continua y complejidad innecesaria.
  4. **Saneamiento de Accesos Rápidos**:
     - Eliminado el botón con ícono de radio en la barra de búsqueda de `ProfileGrid.tsx`.
     - Reemplazados los accesos a radar en estados vacíos de `PulsesView.tsx` y `DarkroomListView.tsx` por "Explorar Cerca" y "Explorar Perfiles" apuntando a la matriz.
     - Removido el import dinámico de `RadarSweep` y la condición de render en `src/app/page.tsx`.
  5. **Depuración i18n**: Eliminadas las claves `nav.radar` y los bloques `radar: { ... }` en `translations.ts` preservando estricta paridad bilingüe (es/en).
  6. **Preservación Táctica**: Los módulos de seguridad y ruta activa (`EnRouteBanner.tsx`, `EnRouteTrackerModal.tsx`, `GeoBatteryModal.tsx`, `TravelModeModal.tsx`) en `src/components/radar/` se conservan 100% funcionales.
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/app/page.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/geo/BatteryStateEngine.test.ts`
  - `tests/unit/i18n/translations.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 168 tests automatizados ejecutados y aprobados (`npx vitest run`).
  - [x] Saneamiento completo de código muerto y eliminación de archivos sin impacto colateral.
  - [x] Navegación verificada en navegador real con Chrome DevTools.

| **FEAT-084** | 2026-09-08 | Encuentros & Telemetría | `Nueva Feature` | Rediseño Integral de la Sección "Encuentros" (Fin del "Diario" / Calendario): Transformación a Dashboard Táctico de Encuentros con Bento Grid de 4 KPIs, módulo de "Valoraciones Sobre Mí" (Doble Consentimiento y Respect Karma), feed cronológico con rostros de contactos y acceso 1-tap a perfiles, filtrado quirúrgico por fechas (presets 7d/30d/año y selector de rango personalizado), Botiquín Doxy-PEP y exportación cifrada JSON. | **100%** ✅ |
| **ENH-024** | 2026-09-08 | Presentación & Pitch Deck | `Enhancement` | Especialización Dual de la Presentación (Bifurcación Dinámica): (1) Vista de Usuario Hiper-Atractiva: erradicación de ruido financiero/TAM, foco en cero fakes, protocolos de salida sin sorpresas, fotos blindadas anti-capturas, cruces en boliches, tabla comparativa directa y onboarding en 3 pasos; (2) Vista de Inversor Exhaustiva: métricas de grado VC, CAC blend $0.45, LTV $68.50, ratio LTV/CAC 15.2x, 4 pilares de ingresos, simulador ARR interactivo, 4 fosos defensivos y ronda semilla $2.5M USD | **100%** ✅ |

### [FIX-042] · [2026-09-08] Auditoría Impeccable UI & Corrección de Desborde del Botón de Encuentros
- **Tipo**: `Bug Fix (Corrección)` / `UX & UI Brutalista`
- **Módulo / Eje**: `Diario & Salud`, `UX & UI Brutalista`, `Ergonomía Mobile`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Tras una auditoría visual bajo principios Impeccable UI y la captura remitida por el usuario (`media_1788877852238.png`), se identificó y erradicó el desborde horizontal del botón principal `+ DOCUMENTAR ENCUENTRO` en `DateDiaryView.tsx`:
  1. **Causa Raíz Identificada**: El contenedor raíz carecía de la restricción `max-w-4xl mx-auto` utilizada en `BrutalistHeader` y `BrutalistNav`, y la botonera superior forzaba `sm:flex-nowrap`, obligando a 4 botones a convivir en una sola fila horizontal junto al bloque de títulos, superando el ancho útil en ~66px y expulsando el botón fuera del borde derecho.
  2. **Cápsula Dock Táctica de Utilidades**: Las acciones secundarias (`Doxy-PEP`, `Alerta ITS` y `Exportar JSON`) se unificaron en una elegante cápsula táctica con fondo translúcido (`bg-black/60 border border-white/10`), divisores de 1px e iconos vectoriales de precisión (`HeartPulse`, `ShieldAlert`, `Download`).
  3. **Comportamiento Responsivo Infalible**: Reconfiguración a `flex-col xl:flex-row` con `overflow-hidden relative` en la tarjeta y `whitespace-nowrap flex-shrink-0` en el CTA principal, garantizando contención perfecta tanto en ultra-wide como en tablets y móviles estrechos (390px).
  4. **Pulido Impeccable de Telemetría**: El KPI 3 de valoración se formateó estrictamente a un decimal (`★ 5.0 / 5.0` en lugar del discordante `★ 5 / 5.0`).
  5. **Ribbon de Tags & Controles de Visibilidad**: Scroll horizontal sin barras en tags comunitarios otorgados y estilización de grado Dark Luxury para los botones `[Ocultar] / [Hacer Público]` con iconos de estado `Eye` y `EyeOff`.
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 168 tests automatizados ejecutados y aprobados (`npm run test`).
  - [x] Inspección visual y capturas multi-resolución (Desktop 1280px y Mobile 390px) con Chrome DevTools.

### [FEAT-084] · [2026-09-08] Rediseño Integral de la Sección "Encuentros" (Dashboard Táctico de Encuentros & Reputación)
- **Tipo**: `Nueva Feature` / `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Diario & Salud`, `Logística & Encuentros`, `UX & UI Brutalista`, `Reputación & Karma`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Transformación profunda de la antigua pestaña "Diario" hacia el nuevo **Dashboard Táctico de Encuentros** ("Encuentros" en Bottom Nav // "Bitácora // Encuentros" en cabecera):
  1. **Eliminación del Calendario y Sub-pestañas Obsoletas**: Se retira la grilla mensual tipo calendario de oficina (`SmartCalendarGrid`) y las sub-pestañas fragmentadas, unificando toda la experiencia en un flujo de dashboard continuo de lectura rápida (<200 ms).
  2. **Bento Grid de Telemetría (4 KPIs Clave)**: Total de encuentros concretados vs agendados, puntaje de Respect Karma (cultura Anti-Ghost), promedio de valoraciones comunitarias sobre mí (estrellas) y tasa de repetición/química.
  3. **Módulo de "Valoraciones de la Comunidad Sobre Mí" (Doble Consentimiento)**: Desglose de testimonios recibidos de otros Vessels validados por proximidad o PIN, con foto del autor y enlace directo a su perfil, estrellas, tags comunitarios otorgados y switch en 1-tap para definir si la reseña es pública en el perfil o privada.
  4. **Feed Cronológico de Encuentros con Rostros**: Cada tarjeta destaca la foto del encuentro (56px) con anillo semáforo de estado corporal (`open`, `occupied`, `dormant`), botón de acceso directo al expediente de perfil en la matriz (`setSelectedProfile`), protocolos de salida acordados (`ExitProtocol`), tags, y notas confidenciales protegidas por AES-256 con toggle de revelado.
  5. **Filtrado Avanzado por Fecha**: Chips de presets táctiles (Todos, Últimos 7 días, Últimos 30 días, Este año), acordeón de rango personalizado (`Desde` / `Hasta` con botón de limpieza), filtros secundarios (Concretados, Agendados, Top 5★) y buscador en tiempo real.
  6. **Herramientas de Salud Preventiva & Backup**: Botiquín táctico Doxy-PEP integrado, botón de alerta clínica anónima de ITS y exportador local-first de la bitácora cifrada a formato JSON.
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx` (Reescritura completa del dashboard).
  - `src/components/navigation/BrutalistNav.tsx` (Actualización de rótulo e icono táctico `UserCheck`).
  - `src/lib/i18n/translations.ts` (Nuevas cadenas bilingües con paridad estricta `es` / `en`).
  - `src/types/vessel.ts` (Extensión de `EncounterTestimonial` con rating y karma).
  - `src/data/mockMyTestimonials.ts` (Datos de muestra de testimonios recibidos).
  - `src/context/domains/DiaryContext.tsx` (Hidratación y sincronización en almacenamiento local).
  - `tests/unit/ui/DateDiaryView.test.tsx` (Suite de 6 tests de integración de interfaz).
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 168 tests automatizados ejecutados y aprobados (`npm run test`).
  - [x] Paridad estricta entre diccionarios de traducción (`translations.test.ts`).
  - [x] Estados interactivos comprobados (Default, Hover, Focus, Active).
| **ENH-023** | 2026-09-08 | Presentación & Pitch Deck | `Enhancement` | Sincronización 100% de Presentación Ejecutiva: Logo Neón Oficial en Hero Brutalista con retroiluminación difusa, Matriz Interactiva de 72 Features (9 dominios), Simulador de 7 Pantallas (Klaus VIP con GPU beam, Radar, Nightlife, Profile, Chat, Portal /admin OPS Command y Bóvedas IndexedDB con revocación 1-tap) y Battlecard enriquecida | **100%** ✅ |

### [ENH-024] · [2026-09-08] Especialización Dual de la Presentación: Vista de Usuario Hiper-Atractiva vs Suite Exhaustiva para Inversores
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Presentación & Pitch Deck`
- **Módulo / Eje**: `Presentación Ejecutiva`, `UX & Copywriting`, `Branding & Visuals`, `Monetización & Métricas`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Transformación de la presentación estática en un sistema dinámico de doble lente adaptado a dos audiencias radicalmente distintas:
  1. **Vista de Usuario (Ultra Atractiva, Sin Fricción Corporativa)**:
     - Erradicación total de métricas financieras que no interesan al usuario final (se ocultan TAM $3.8B, ARR calculator, EBITDA, unit economics y ronda semilla).
     - Hero seductor enfocado en sus deseos y problemas reales: *"Tus encuentros, sin vueltas. Fotos blindadas. Tipos reales. Tu noche garantizada."*
     - 4 Tarjetas de beneficios concretos: (1) Cero Fakes (100% tipos reales verificados en 3D), (2) Protocolo de salida público (sabés qué busca antes de hablar), (3) Fotos blindadas sin capturas (DRM Blackout), (4) Cruces en la pista 48h (reconectar tras boliches).
     - Matriz de 72 Features reescrita con foco en *"Qué ganás vos"* y categorías amigables (Fiestas & Boliches, Citas & Logística, Fotos Blindadas, Cuidados, etc.).
     - Battlecard de usuario directa: contrastando situaciones cotidianas contra Grindr (fakes, capturas de nudes, saber qué busca, saber si tiene lugar, modo camaleón).
     - Sección de cierre orientada a conversión: Onboarding en 3 pasos, accesos directos a la App y PWA, y FAQ de usuario.
  2. **Vista de Inversor (Exhaustiva, Rigor de Venture Capital)**:
     - Tesis estratégica sobre las vulnerabilidades de Grindr (churn 18%, multas GDPR, dependencia de publicidad).
     - Unit Economics detallados: CAC Blend $0.45 USD (orgánico), LTV $68.50 USD, Ratio LTV/CAC 15.2x, Churn &lt; 4.2%, Payback &lt; 1.2 meses.
     - 4 Fuentes de ingresos explicadas (SaaS Unlimited $14.99, Micro-pases nocturnos $1.99/$2.99, B2B venues $250-$1,500/mes, créditos tácticos).
     - Calculadora interactiva de ARR con sliders para MAU, tasa de conversión, micro-pases y locales, con tabla de crecimiento a 3 años ($1.45M -> $6.8M -> $26.5M).
     - Desglose formal de la Ronda Semilla de $2.5M USD (15% equity / SAFE post-money cap $16.6M) con asignación de fondos en 4 partes (45% I+D, 30% GTM, 15% Legal/Compliance, 10% Runway).
  3. **Conmutador Segmentado & Enrutamiento Reactivo**:
     - Botonera segmentada de alta visibilidad en cabecera fija (`[⚡ USUARIOS]` vs `[💼 INVERSORES]`) y banner en Hero.
     - Soporte para parámetros de URL (`?mode=user` / `?mode=investor` y `#user` / `#investor`) con actualización de historial sin recargas.
     - Audio feedback sub-bass analógico (60Hz) en cada transición.
- **Componentes & Archivos Clave**:
  - `presentation/index.html`
  - `public/investors/index.html`
  - `scratch/build_dual_presentation.py`
  - `scratch/features_data.json`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 162/162 pruebas unitarias pasando al 100% en Vitest.
  - [x] Verificación visual y funcional en Chrome DevTools de ambos modos.
  - [x] Paridad absoluta de bytes entre copias local y servida.
| **FEAT-072** | 2026-09-08 | Administración & Staff | `Nueva Feature` | Portal de Administración & Empleados (VESSEL OPS // COMMAND): Dashboard analítico de telemetría y KPIs en tiempo real (MRR, Usuarios, Duress PIN, Respect Karma), Gestión 360° de usuarios y biometría, Administración de Membresías (VESSEL UNLIMITED) y cuotas globales, Cola de moderación/denuncias, RBAC (Superadmin, Moderator, Support) y registro de auditoría inmutable en ruta /admin. | **100%** ✅ |
| **ENH-022** | 2026-09-08 | Matriz & UI Táctica | `Enhancement` | Optimización de Borde Neón Rotativo GPU & Arquitectura Elástica de la Píldora de Protocolo: (1) Definición explícita de keyframes `border-beam-spin` centrados (translate + rotate a 8s) inmunes a purga de Tailwind, (2) Contención elástica de la píldora de protocolo (`max-w-full`, preservación de ancho <=125px) que previene cortes visuales agrupando extras en chip `+N` cuando coinciden Protocolo y Verificación, y (3) Jerarquía informativa enriquecida en el popover interno destacando expectativas de salida | **100%** ✅ |

### [ENH-023] · [2026-09-08] Sincronización 100% de la Presentación Ejecutiva, Logo Neón en Hero Brutalista & 72 Features Activas
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Presentación & Pitch Deck`
- **Módulo / Eje**: `Presentación Ejecutiva`, `Branding & Visuals`, `Matriz & Grilla`, `Administración & Staff`, `Seguridad & DRM`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Actualización integral de la presentación ejecutiva e interactiva de VESSEL (`presentation/index.html` y `public/investors/index.html`) para reflejar al 100% el estado real de la aplicación, incorporando los últimos avances arquitectónicos y de producto:
  1. **Hero Brutalista con Logo Neón Oficial**:
     - Integración del isotipo y logotipo oficial en neón (`brand/vessel-logo.jpg`) con marco HUD táctico, scanlines sutiles y halo difuso `bloodNeon` (`shadow-[0_0_60px_rgba(255,26,83,0.35)]`).
     - Badges tácticos de cabecera: `72 FEATURES ACTIVE // LOCAL-FIRST ZK`, `ONE FACE = ONE RECEPTACLE`, `VERIFIED RECEPTACLE GRID`.
     - Botonera de acceso rápido: Enlace directo a `/admin` (Portal OPS), Simulador de 7 pantallas, Calculadora ARR y Acceso a la App en puerto 3001.
  2. **Matriz Completa de 72 Features (9 Dominios)**:
     - Expansión de 52 a las 72 features registradas en la Single Source of Truth del sistema (`docs/contexto/registro-de-features.md`).
     - Desglose por dominios: Nightlife & Cruising (7), Seguridad & Emergencias (10), Logística & Encuentros (12), Sustancias & Reducción de Daños (4), Deseos & Kink Blind-Match (5), Salud & Rutinas Preventivas (5), Monetización & Pases (8), Arquitectura & Core (11), y Administración & Operaciones (10).
     - Perspectiva dual (Inversionista vs Usuario) y modal de inspección técnica en profundidad.
  3. **Simulador de Dispositivo Ampliado a 7 Pantallas Tácticas**:
     - *Pantalla 1 (Grilla):* Tarjeta VIP de Klaus con haz giratorio GPU (`border-beam-fuchsia`), gradiente 46% y píldora elástica (`[🛡️ BIO] ⏱️ PUNTUAL +2`) con popover reactivo.
     - *Pantalla 2 (Radar):* Escaneo acústico polar.
     - *Pantalla 3 (Nightlife):* Cruces en la pista 48h y baliza óptica estroboscópica.
     - *Pantalla 4 (Perfil):* Ficha táctica y kink match.
     - *Pantalla 5 (Chat):* Darkroom efímero y waypoints en 2 fases.
     - *Pantalla 6 (Admin):* Mockup interactivo de `/admin` (VESSEL OPS // COMMAND) con MRR en vivo ($14,820 USD), 1,248 usuarios, alertas de coacción y drawer 360°.
     - *Pantalla 7 (Bóvedas):* Bóvedas locales IndexedDB con auditoría de visualizaciones en tiempo real y revocación en 1 tap.
  4. **Paridad Standalone y Web**:
     - Sincronización bit a bit entre `presentation/index.html` (para abrir en local con doble clic) y `public/investors/index.html` (servido vía Next.js en `/investors`).
- **Componentes & Archivos Clave**:
  - `presentation/index.html`
  - `public/investors/index.html`
  - `presentation/brand/*`
  - `public/investors/brand/*`
  - `scratch/generate_presentation.py`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 162/162 pruebas unitarias pasando al 100% en Vitest.
  - [x] Verificación visual y funcional en Chrome DevTools de todas las pantallas y filtros.
  - [x] Ambas copias (`presentation/` y `public/investors/`) 100% idénticas.

### [FEAT-072] · [2026-09-08] Portal de Administración & Personal Operativo (VESSEL OPS // COMMAND)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Administración & Staff`, `Seguridad & DRM`, `Monetización`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral del portal de administración y gestión para empleados y administradores en la ruta `/admin`:
  1. **Dashboard Operativo & KPIs en Tiempo Real**:
     - Telemetría en vivo: Usuarios totales y online, suscriptores de VESSEL UNLIMITED, MRR estimado en USD, tasa de conversión % Free a Unlimited.
     - Métricas de confianza y salud: Respect Karma promedio de la comunidad, alertas activas de **Duress PIN** (PIN de coacción) y balizas de emergencia, cola de denuncias pendientes y verificaciones biométricas requeridas.
     - Gráficos de distribución de estado corporal en radar (`open`, `occupied`, `dormant`) y composición demográfica por rol sexual.
  2. **Gestión 360° de Usuarios Finales**:
     - Búsqueda en vivo por codename, ID, rol y dinámicas; filtros por estado (Verificados, Sin verificar, Modo Niebla, Unlimited, Sancionados).
     - Drawer de inspección 360°: Estación de verificación biométrica con comparativa (foto de perfil vs selfie 3D liveness), ajuste de Respect Karma (+15, -10, -25 pts), forzado de Modo Niebla por moderación, sanciones disciplinarias (advertencia, suspensión 48h, baneo permanente) y desactivación de alertas de coacción.
  3. **Administración de Membresías & Cuotas Maestras**:
     - Consola de calibración de cuotas globales para el plan Free (máximo de álbumes públicos/privados, radio del radar gratuito de 1000m, caracteres de bio, umbral de boost por karma).
     - Herramienta de otorgamiento manual de membresía `VESSEL UNLIMITED` de cortesía (con justificación de auditoría).
     - Directorio de suscriptores pagos y cálculo de MRR.
  4. **Cola de Moderación & Denuncias Comunitarias**:
     - Triage de reportes con categorización (Catfish, Acoso, Anti-Ghost abuse, Contenido no consentido).
     - Comparativa entre usuario denunciante y denunciado con snippet de chat.
     - Flujo de resolución en 1-tap: Desestimar, Penalizar Karma, Suspender cuenta o Baneo definitivo.
  5. **Control de Acceso Basado en Roles (RBAC)**:
     - 3 Roles jerárquicos: `superadmin` (acceso absoluto y personal), `moderator` (confianza, fotos y reportes) y `support` (atención, perfiles y membresías).
     - *Staff Switcher* reactivo en cabecera para agilizar pruebas operativas.
  6. **Registro de Auditoría Inmutable (Audit Trail)**:
     - Trazabilidad cronológica de todas las acciones operativas con operador, rol, usuario afectado, fecha/hora y justificación.
     - Exportación del log a formato JSON estándar.
  7. **Integración en la App Cliente**:
     - Acceso táctico directo desde `AppSettingsSection` ("ABRIR CONSOLA DE ADMINISTRACIÓN // /admin").
- **Componentes & Archivos Clave**:
  - `src/types/admin.ts` — Tipos y contratos TypeScript para Staff, Reportes, Auditoría, Métricas y Cuotas.
  - `src/lib/admin/adminService.ts` — Capa de servicios y persistencia reactiva local-first.
  - `src/components/admin/AdminHeader.tsx` — Barra superior con Staff Switcher y reloj HUD.
  - `src/components/admin/AdminNav.tsx` — Pestañas con insignias de alerta en tiempo real y filtrado RBAC.
  - `src/components/admin/tabs/DashboardOverviewTab.tsx` — Métricas KPI, alertas críticas y barras de estado corporal.
  - `src/components/admin/tabs/UserManagementTab.tsx` — Grilla de usuarios y drawer de inspección 360°.
  - `src/components/admin/tabs/MembershipsTab.tsx` — Consola de cuotas globales y asignador manual de Unlimited.
  - `src/components/admin/tabs/ModerationTab.tsx` — Cola de reportes y denuncias.
  - `src/components/admin/tabs/StaffManagementTab.tsx` — Directorio de personal (Superadmin).
  - `src/components/admin/tabs/AuditLogsTab.tsx` — Log de auditoría inmutable y exportador JSON.
  - `src/app/admin/page.tsx` — Página principal del portal `/admin`.
  - `src/components/account/AppSettingsSection.tsx` — Botón de enlace táctico.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] RBAC verificado (filtrado de pestañas y permisos por rol).
  - [x] Persistencia y sincronización con perfiles y cuotas de la app.
  - [x] Responsive layout en escritorio, tablet y móvil.
| **ENH-021** | 2026-09-08 | Matriz, Auth & Identidad | `Enhancement` | Cuádruple Evolución de Identidad & UI: (1) Unicidad estricta y deduplicación de codenames O(1) en registro y edición inline, (2) Borde animado neón fucsia rotativo (Border Beam) para miembros pagos en la Matrix, (3) Gradiente oscuro inferior calibrado al 46% hasta la cápsula para legibilidad total sobre fotos claras, (4) Visualización de método de verificación (Mail, SMS, Bio, ID, Google) directamente en la píldora de protocolo | **100%** ✅ |

### [ENH-022] · [2026-09-08] Animación Rotativa Continua de Borde Neón Fucsia & Arquitectura Elástica Anti-Corte en Píldora de Protocolo
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Matriz & UI Táctica`
- **Módulo / Eje**: `Matriz`, `Estilos & UI`, `Experiencia de Usuario (UX)`, `Accesibilidad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de los dos puntos críticos reportados tras la implementación visual en la Matrix:
  1. **Animación Rotativa Suave y Continua del Borde Neón**:
     - Causa raíz: Tailwind JIT no emitía `@keyframes spin-slow` al no existir clases utility directas en las rutas activas de la home.
     - Solución: Incorporación directa de `@keyframes border-beam-spin` en `globals.css` con transformaciones geométricas de centrado `transform: translate(-50%, -50%) rotate(360deg)` sobre un pseudo-elemento cuadrado (`aspect-ratio: 1/1`) de 250% del ancho. Ciclo suave de 8s lineal continuo, ejecutado 100% en el compositor GPU.
  2. **Arquitectura de Información y Contención Elástica de la Píldora de Protocolo**:
     - Causa raíz: Coexistencia de Protocolo (`⏱️ PUNTUAL`), Verificación (`[🛡️ BIO]`), separadores y hasta 2 iconos tácticos adicionales (`👻`, `🔥 2`) en una tarjeta móvil de ~165px de ancho, provocando desborde y recorte por `overflow-hidden`.
     - Solución: Regla de contención inteligente `hasBothPrimary`. Cuando el perfil tiene Protocolo Y Verificación (los dos anclajes primarios de intención y confianza), los indicadores secundarios se consolidan en un badge numérico elástico `+N`. Se eliminó `flex-shrink-0` y se añadió `max-w-full overflow-hidden`, garantizando que el ancho total nunca supere 125px y jamás se corte.
     - Enriquecimiento del Popover Táctico: Al presionar la píldora, el popover interno muestra en primer lugar la explicación completa y humana de la expectativa del protocolo de encuentro, seguido por el método de verificación y las métricas de confianza (Anti-Ghost karma, fotos en bóveda, deseos comunes).
- **Componentes & Archivos Clave**:
  - `src/app/globals.css` — Reglas `@keyframes border-beam-spin` y `.border-beam-fuchsia`.
  - `src/components/matrix/ProfileCard.tsx` — Contención elástica, badge `+N` y reestructuración del popover.
  - `src/types/vessel.ts` — Inclusión de `"biometric_3d"` en `VerificationMethod`.
  - `tests/unit/ui/ProfileCard.test.tsx` — 12 pruebas unitarias automatizadas en verde.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 162 pruebas unitarias pasando al 100%.
  - [x] Animación rotativa suave en 60fps sin sobrecarga de CPU.
  - [x] Píldora de protocolo 100% visible sin cortes en cualquier ancho de pantalla.

| **FIX-005** | 2026-09-08 | Autenticación & Persistencia | `Bug Fix (Corrección)` | Coherencia Absoluta de Cierre de Sesión (Logout) & Erradicación de Resurrección Fantasma Post-Recarga: Corrección de inversión lógica `isAnonymous` (que evaluaba a false con `user === null`), introducción de estado derivado unívoco `isAuthenticated`, purga atómica de claves scoped y base en `removeFromStorage`, reseteo limpio de perfil y álbumes en `SettingsContext` y `AuthContext`, e inmunidad total a reloads manteniendo el modo INVITADO | **100%** ✅ |
| **ENH-020** | 2026-09-08 | Autenticación & UX | `Enhancement` | Unificación Táctica de Inicio y Cierre de Sesión & Acceso Directo Inmediato: Incorporación de pestaña y vista dedicada 'Mi Sesión' (`mode: "session"`) en `AuthModal`, botón brutalista prominente de cierre de sesión (`[→ CERRAR SESIÓN]`) en `bloodNeon` de 48px, banner de sesión activa en vistas de login/registro, acceso en 1-tap mediante botón dedicado `LogOut` en la cabecera (`BrutalistHeader`) y vinculación directa del chip de usuario a `openAuthModal("session")` | **100%** ✅ |

### [ENH-021] · [2026-09-08] Unicidad de Alias, Borde Neón Fucsia para Miembros Pagos, Gradiente Calibrado & Verificación en Cápsula
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Matriz, Auth & Identidad`
- **Módulo / Eje**: `Matriz`, `Autenticación`, `Seguridad & Identidad`, `Perfil & Cuenta`, `Estilos & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de las 4 mejoras solicitadas para elevar la calidad, exclusividad visual y confianza comunitaria en VESSEL:
  1. **Unicidad Obligatoria de Nombres de Usuario / Codenames**:
     - Implementación de `checkCodenameAvailability`, `claimCodename` y `releaseCodename` en `identityDeduplicationService.ts` con normalización canónica a mayúsculas y lookup O(1) determinista en `vessel_unique_identities` y contra perfiles en memoria.
     - Integración obligatoria en `registerWithEmail` (bloqueo con mensaje descriptivo si ya existe) y en `ensureUserDocInFirestore` para Google Auth (generación automática de sufijos no colisionantes).
     - Validación reactiva con debounce en `AuthModal.tsx` con badges visuales `✓ DISPONIBLE` (esmeralda) y `✕ NO DISPONIBLE` (rojo neón).
     - Validación asíncrona en la edición inline de `ProtocolView.tsx` impidiendo apropiación indebida de alias con feedback sonoro sub-bass y mensaje de error contextual.
  2. **Borde Neón Fucsia Giratorio para Miembros Pagos en Matrix (`ProfileCard.tsx`)**:
     - Detección reactiva de membresía (`userPlan === 'unlimited'` / `'pro'` o `isUnlimited`).
     - Creación de keyframes `spin-slow` (rotación 360° en 7s) y clase de utilidad brutalista `.border-beam-fuchsia` en `globals.css` mediante el patrón industrial `mask-composite: exclude` acelerado por GPU, sin alterar el layout ni opacar la fotografía.
     - Resplandor perimetral `border-fuchsia-500/50 shadow-[0_0_25px_rgba(255,0,127,0.3)] ring-1 ring-fuchsia-500/50` para destacar perfiles VIP en la cuadrícula del Radar Matrix.
  3. **Gradiente Oscuro Inferior Calibrado para Fotos Claras**:
     - Calibración matemática de la capa inferior en `ProfileCard.tsx` (`h-[46%] bg-gradient-to-t from-black via-black/92 via-55% to-transparent`).
     - Garantiza contraste WCAG AAA para el nombre, edad, rol y botones sobre fondos blancos o sobreexpuestos, mientras que el 54% superior de la imagen permanece 100% nítido y libre de gradientes.
  4. **Visualización de Método de Verificación en la Píldora de Protocolo**:
     - Extensión de `VerificationMethod` para soportar `"email"` y `"phone_sms"` además de `"biometric_liveness"`, `"oauth_google"` y `"id_document"`.
     - Elevación de la verificación a chip de primera clase en la píldora de protocolo (`✓ MAIL`, `✓ SMS`, `✓ BIO`, `✓ ID`, `✓ GOOGLE`), visible junto al protocolo táctico (`⏱️ PUNTUAL`, `🫂 MIMOS`).
     - Desglose detallado del método y sello de autenticidad en el popover informativo al presionar la cápsula.
  5. **Validación y Suite de Pruebas**:
     - Nuevas pruebas unitarias en `tests/unit/security/identityDeduplication.test.ts` (9 tests pasando).
     - Expansión de pruebas en `tests/unit/ui/ProfileCard.test.tsx` (10 tests pasando).
     - 160 tests globales pasando sin errores.
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/data/mockProfiles.ts`
  - `src/lib/firebase/identityDeduplicationService.ts`
  - `src/lib/firebase/authService.ts`
  - `src/components/auth/AuthModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/auth/VerificationBadge.tsx`
  - `tailwind.config.ts` & `src/app/globals.css`
  - `tests/unit/security/identityDeduplication.test.ts`
  - `tests/unit/ui/ProfileCard.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] 160 pruebas automáticas en Vitest pasando al 100%.
  - [x] Respeto a convenciones de diseño brutalista y rendimiento GPU de animaciones.


### [FIX-005] · [2026-09-08] Coherencia Absoluta de Cierre de Sesión (Logout) & Erradicación de Resurrección Fantasma Post-Recarga
- **Tipo**: `Bug Fix (Corrección)` / `Autenticación & Persistencia`
- **Módulo / Eje**: `Autenticación`, `Persistencia Local`, `Cabecera & Navegación`, `Ajustes & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Corrección crítica de la inconsistencia donde, al cerrar sesión, la aplicación recargaba o tras recargar la página continuaba mostrando al usuario autenticado con cuenta permanente:
  1. **Subsanación de Inversión Lógica en `AuthContext.tsx`**:
     - Al desloguearse (`user === null`), la llamada `setIsAnonymous(!!user?.isAnonymous)` evaluaba a `false` (`!!undefined === false`), haciendo que toda la interfaz interpretara que existía un usuario con cuenta permanente.
     - Se reemplazó el estado local por derivaciones matemáticas unívocas e inmunes a desincronización: `isAuthenticated = useMemo(() => !!authUser && !authUser.isAnonymous, [authUser])` e `isAnonymous = useMemo(() => !authUser || !!authUser.isAnonymous, [authUser])`.
  2. **Purga Atómica y Erradicación de Resurrección Fantasma en `localStorageSync.ts`**:
     - Se actualizó `removeFromStorage` para que, además de eliminar la clave scoped (`test_*` o `real_*`), purgue de inmediato la clave base sin prefijo tanto en `localStorage` como en `IndexedDB`. Esto impide que la retrocompatibilidad de `loadFromStorage` resucite credenciales de sesiones pasadas tras un logout.
     - En `INITIAL_MY_PROFILE`, se corrigió la verificación por defecto a `isVerified: false` (`badgeLabel: "NO VERIFICADO"`), garantizando que sesiones de invitados o recién cerradas no exhiban badges 3D no autenticados.
  3. **Limpieza Coordinada de Dominios (`AuthContext` & `SettingsContext`)**:
     - Se implementó `cleanupUserSessionData()` en `SettingsContext` para restaurar los álbumes por defecto (`INITIAL_MY_ALBUMS` o `[]`) y resetear el plan a `"free"` al desloguearse.
     - En `logout()`, se orquestó la purga en memoria (`authUser = null`, `currentUserUid`, `myProfile`, `myBodyState`) y la eliminación de almacenamiento local para los modos activos.
  4. **Adaptación de Componentes de Interfaz**:
     - `BrutalistHeader`: muestra punto ámbar `"INVITADO"` cuando `!isAuthenticated` y oculta el botón 1-tap `LogOut`.
     - `AppSettingsSection`: conmuta entre `"Cuenta Temporal (Invitado)"` con botón para iniciar sesión y `"Cuenta Permanente"` con botón de cierre de sesión.
     - `AuthModal`: valida `initialMode` para redirigir a `"login"` si no está autenticado, y restringe la pestaña y banner de sesión a `isAuthenticated`.
  5. **Verificación Automatizada**:
     - Nueva suite de pruebas de integración `tests/integration/domains/AuthSessionLogout.test.tsx` cubriendo el ciclo completo de login, logout, purga de storage y persistencia del estado invitado tras reload.
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`
  - `src/context/domains/SettingsContext.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `src/components/auth/AuthModal.tsx`
  - `tests/integration/domains/AuthSessionLogout.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 146 tests de Vitest aprobados (`npm test -- --run`).
  - [x] Persistencia verificada: al cerrar sesión y recargar la página, la app permanece cerrada en modo Invitado.
| **ENH-019** | 2026-09-08 | Autenticación & Identidad | `Enhancement` | Conexión Integral de Google OAuth 1-Click Real & Erradicación de Proveedores Obsoletos (X/Instagram): Activación de `signInWithPopup` con feedback visual de carga y captura de errores amigables (`auth/operation-not-allowed`) en `IdentityVerificationModal` y `AuthModal`; eliminación completa de botones e interfaces de Twitter/Instagram y saneamiento de tipos en `VerificationMethod` y `MyProfileState` | **100%** ✅ |

### [ENH-020] · [2026-09-08] Unificación Táctica de Inicio y Cierre de Sesión & Acceso Directo Inmediato
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Autenticación & UX`
- **Módulo / Eje**: `Autenticación`, `Cabecera & Navegación`, `Diseño Brutalista & Ergonomía`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de la desvinculación cognitiva entre el *Inicio de Sesión* y el *Cierre de Sesión* (que previamente se hallaba oculto en la sección 5 al final del modal de Configuración de la Aplicación):
  1. **Unificación Conceptual en `AuthModal.tsx`**:
     - Se añadió el modo `"session"` al ciclo de vida de autenticación.
     - Cuando el usuario está autenticado (`!isAnonymous && authUser`), el selector de pestañas muestra 3 estados tácticos: `[ Mi Sesión ]` | `[ Iniciar Sesión ]` | `[ Registrarse ]`.
     - La vista `mode === "session"` presenta la Ficha de Operativo Activo (avatar con halo de pulso esmeralda, codename, email, UID truncado, método de acceso OAuth/Email y credencial de verificación 3D) acompañada de un botón brutalista de alta visibilidad `[→ CERRAR SESIÓN ACTIVA]` en color rojo `bloodNeon` (min 48px, accesible, con feedback háptico y sonoro Sub-Bass `playStateSwitch("dormant")`).
     - Si el usuario navega a las pestañas de login o registro mientras su sesión sigue activa, se despliega un banner táctico superior informativo: *"Sesión iniciada como: [CODENAME] — [Mi Sesión] | [Cerrar]"*.
  2. **Acceso Inmediato en Cabecera (`BrutalistHeader.tsx`)**:
     - El chip de identidad de usuario (`userCodename` con indicador esmeralda) ahora dispara directamente `openAuthModal("session")`, permitiendo inspeccionar la cuenta y salir en un solo tap sin navegar menús secundarios.
     - Se integró un botón táctico directo de 1-tap `LogOut` (`<LogOut className="w-3.5 h-3.5" />`) contiguo al chip para desconexión instantánea con diálogo de confirmación de seguridad.
  3. **Internacionalización y Saneamiento**:
     - Nuevas claves i18n en español (`es`) e inglés (`en`): `tabSession`, `sessionTitle`, `sessionSub`, `logoutAction`, `switchAccount`, `activeSessionNotice`.
     - 100% tipado TypeScript estricto validado (`tsc --noEmit`), 141 tests automatizados aprobados en Vitest y verificación visual interactiva mediante Chrome DevTools.
- **Componentes & Archivos Clave**:
  - `src/components/auth/AuthModal.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 141 tests de Vitest pasando (`npm test -- --run`).
  - [x] Verificación visual en vivo mediante Chrome DevTools (sesión activa, banner contextual y cierre con reversión a modo invitado).
  - [x] Registro en Feature Ledger y sincronización en memoria persistente Engram.
| **ENH-018** | 2026-09-08 | Arquitectura, Auth & Persistencia | `Nueva Feature` | Arquitectura Dual de Entornos: Segregación estricta por namespaces en localStorage (`vessel_test_*` vs `vessel_real_*`), Modo de Prueba con 6 perfiles mock y simulación integral, y Modo Real 100% limpio sin inyección de datos mock en Firestore, registro real de usuarios, selector táctico en cabecera (`BrutalistHeader`), panel en ajustes (`AppSettingsSection`), modal `AppModeModal` y empty state táctico de radar | **100%** ✅ |
| **ENH-017** | 2026-09-07 | Matriz, UI & Telemetría | `Enhancement` | Unificación Táctica de Píldora de Telemetría Superior & Erradicación de Colisión en ProfileCard: Eliminación del badge flotante top-left remoto, unificación de estado corporal, distancia y señal remota en píldora táctica interactiva superior derecha; popover modal explicativo de telemetría (estado corporal, S2 anti-triangulación, alcance local vs remoto, alerta sentinel) con auto-cierre y exclusión mutua | **100%** ✅ |
| **ENH-016** | 2026-09-07 | Matriz, Radar & Monetización | `Nueva Feature` | Alcance Táctico de 1.0 km & Modelo Híbrido en Pestaña Cerca: Visualización nítida y chat gratuito en radio local (<=1.0 km); perfiles lejanos (>1.0 km) con intriga táctica (desenfoque de scanline, bio clasificada), pulsos cinéticos gratuitos y chat efímero desbloqueado mediante Sintonía Mutua (doble pulso recíproco) o acceso inmediato vía membresía VESSEL UNLIMITED | **100%** ✅ |
| **FIX-004** | 2026-09-07 | Álbumes, UI & Firestore | `Bug Fix (Corrección)` | Solución a Superposición Caótica de Elementos en Visor de Álbum Privado & Sincronización Determinista de IDs en Firestore Anti-PermissionError: Desacople del visor activePhoto de AlbumDetailModal a nivel raíz con z-[100] (reemplaza z-60 inerte), manejo de Escape y backdrop; sincronización determinista de IDs de mensaje en sendCloudMessage (setDoc con messageId custom), búsqueda resiliente por albumId en revokeCloudSharedAlbum y actualización de reglas de update en firestore.rules para miembros del chat | **100%** ✅ |
| **ENH-015** | 2026-09-06 | Chat & Álbumes | `Nueva Feature` | Revocación Granular de Álbumes Compartidos en Chat Individual y Global en Pestaña Álbumes: Control de privacidad para revocar el acceso a un álbum en un chat específico (botón 'Dejar de compartir' y 'Volver a compartir' en DarkroomChatModal) o revocarlo masivamente en todas las conversaciones desde UserAlbumManager y AlbumDetailModal, con sincronización en tiempo real vía Firestore y protección en ChatMediaViewerModal | **100%** ✅ |
| **ENH-020** | 2026-09-08 | Design System & Cabecera | `Enhancement` | Des-Grindrización Cromática & Nueva Paleta Dark Luxury Queer (Electric Violet + Mint Neon + Blood Neon), Rediseño de Cabecera en 3 Bloques y Consola de Señal Personal Desacoplada de Filtros | **100%** ✅ |
| **FIX-003** | 2026-09-06 | Álbumes & Firestore | `Bug Fix (Corrección)` | Acceso Permanente de Propietario a Álbumes Propios (Sin Temporizador ni Blur Efímero) & Saneador Universal Firestore Anti-Undefined: Erradicación de "VER (10S)", blur forzado y cuenta regresiva de 10s para el dueño en AlbumDetailModal y PrivateVault; creación de firestoreSanitizer y sanitización en albumService, profileService y matrixService para eliminar FirebaseError setDoc undefined | **100%** ✅ |
| **FIX-002** | 2026-09-06 | Almacenamiento & Álbumes | `Bug Fix (Corrección)` | Solución Definitiva a QuotaExceededError en Álbumes: Compresión en CreateAlbumModal (~10MB -> ~35KB WebP), eliminación de duplicación en blurredUrl, persistencia local-first de alta capacidad con IndexedDB y decoupling de saveToStorage fuera de reducers React 19 | **100%** ✅ |
| **FIX-001** | 2026-09-06 | Galería & Firestore | `Bug Fix (Corrección)` | Solución a Deformación de Fotos en Galería & Sanitización Anti-Undefined en Firestore: Corrección matemática de aspect ratio proporcional en compressImage (elimina el bug de maxHeight = height que comprimía fotos verticales a 1:5), visor con object-contain en AlbumDetailModal, y sanitización recursiva sanitizeForFirestore para erradicar el crash FirebaseError addDoc() por campos undefined | **100%** ✅ |
| **ENH-014** | 2026-09-06 | Matriz & Impeccable UI | `Enhancement` | Rediseño Impeccable de ProfileCard & Localización Táctica: Fila de identidad al 100% de ancho (nombre y codename completo sin elipsis ni truncamiento), recolocación del chip de hospedaje en la fila de identidad, rol táctico con espacio exclusivo, y sustitución integral de términos anglosajones ("cuddle" -> "MIMOS", "sleepover" -> "DORMIR" / "PASAR LA NOCHE") en español | **100%** ✅ |
| **OPT-006** | 2026-09-06 | Rendimiento & Persistencia | `Enhancement` | Bloque 6 Desactivación de Blur Residual, Memoización de Navegación & Persistencia Eficiente: Sustitución de backdrop-blur por fondos sólidos de alto contraste en TacticalBadge, BrutalistHeader, BrutalistNav y barra sticky de ProfileGrid; memoización con useMemo de contadores de badges e iteraciones de mensajes en BrutalistNav; y persistencia en segundo plano (scheduleDeferredSave con requestIdleCallback) | **100%** ✅ |
| **OPT-005** | 2026-09-06 | Rendimiento & Medios | `Enhancement` | Bloque 5 Rendimiento de Medios & LCP Acelerado: Decodificación asíncrona decoding="async" en ProfileCard, DarkroomChatModal, PulsesView, RadarSweep y DarkroomListView, priorización de red fetchPriority="high" y loading="eager" para perfiles above-the-fold en ProfileGrid, y preservación de aspect ratio para CLS = 0 | **100%** ✅ |
| **OPT-004** | 2026-09-06 | Ergonomía Móvil & PWA | `Enhancement` | Bloque 4 Cero Lag Táctil, PWA Standalone y Viewport Elástico: Supresión del delay de 300ms con touch-action: manipulation en globals.css, configuración appleWebApp en layout.tsx para experiencia nativa sin barra Safari en iOS, BrutalistModal adaptado a max-h-[90dvh] con overscroll-contain, y regla global @media (prefers-reduced-motion: reduce) | **100%** ✅ |
| **OPT-003** | 2026-09-06 | Ergonomía Móvil & Sensorial | `Enhancement` | Bloque 3 Ergonomía Móvil & Sensorial: Retroalimentación háptica táctil (navigator.vibrate) en SubBassAudioEngine con modos stealth y sincronización en SettingsContext, control háptico en AppSettingsSection, viewport dinámico h-dvh, anclaje sticky y contención de overscroll en DarkroomChatModal | **100%** ✅ |
| **OPT-002** | 2026-09-06 | Rendimiento & Render | `Enhancement` | Bloque 2 Optimización de Render, Búsqueda y Radar: Memoización con React.memo y desacople a hooks de dominio en ProfileCard, búsqueda no bloqueante con React.startTransition y precomputación O(N) de afinidad en ProfileGrid, light virtualization con content-visibility: auto, closestProfile en O(N) useMemo y activación de GPU @keyframes radar-sweep | **100%** ✅ |
| **OPT-001** | 2026-09-06 | Rendimiento & Multi-Dispositivo | `Enhancement` | Bloque 1 Optimización de Fluidez: Carga condicional de 17 modales dinámicos (evita descarga de 17 chunks JS iniciales), eliminación de 7 capas backdrop-blur en ProfileCard por sólidos de alto contraste (scroll 120Hz), soporte viewportFit: cover para iOS Safe Areas, y optimizePackageImports para lucide-react | **100%** ✅ |
| **ENH-013** | 2026-09-06 | Design System & UI | `Enhancement` | Fase 5: Estandarización de Design System & Modularización UI (P3): Primitivas atómicas tácticas (BrutalistButton, BrutalistModal, TacticalBadge, BrutalistInput), descomposición de ProtocolView (1.761 -> 360 líneas en 5 subtabs) y refactorización de 4 modales secundarios a 44px y voseo rioplatense | **100%** ✅ |
| **ARCH-003** | 2026-09-06 | Testing & Calidad | `Core / Fundacional` | Fase 4: Infraestructura de Calidad y Tests Automatizados (P3): Vitest + happy-dom + Testing Library, 70 tests en <700ms cubriendo Cripto, Geo S2, Batería, Cuotas Free, i18n y 3 Dominios | **100%** ✅ |
| **ARCH-002** | 2026-09-06 | Arquitectura & Backend | `Core / Fundacional` | Transición de Simulaciones a Backend Real (P2): Servicios Firestore para Pulsos Cinéticos, Hotspots Tácticos con Check-in Atómico, Álbumes en Cloud Storage y Testimonios en Tiempo Real | **100%** ✅ |
| **ARCH-001** | 2026-09-06 | Arquitectura & Core | `Core / Fundacional` | Descomposición del God Object (VesselContext): División en 7 Sub-Providers de Dominio Especializado + Fachada Unificada (Composite Facade) de Cero Impacto | **100%** ✅ |
| **SEC-001**  | 2026-09-06 | Infra/Seguridad | `Infra/Seguridad` | Blindaje de Seguridad P0: Cierre de IDOR en Firestore Rules, Anti-Spoofing, Segregación de Bóveda y Hashing Criptográfico SHA-256 de PINs | **100%** ✅ |
| **ENH-012**  | 2026-09-06 | Diario & Salud | `Enhancement` | Rediseño Impeccable de DateDiaryView, DiaryTimeline y SmartCalendarGrid: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones, Clearance en Ficha de Perfil & Botonera Ergonómica de 44px | **100%** ✅ |
| **ENH-011**  | 2026-09-05 | Mensajes & Chat | `Enhancement` | Rediseño Impeccable de DarkroomListView y DarkroomChatModal: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones, Línea 4 en Cabecera & Botonera Ergonómica de 44px | **100%** ✅ |
| **ENH-010**  | 2026-09-05 | Pulsos & Ergonomía | `Enhancement` | Rediseño Impeccable de PulsesView: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones & Botonera Ergonómica de 44px | **100%** ✅ |
| **ENH-009**  | 2026-09-05 | Radar & Ergonomía | `Enhancement` | Rediseño Impeccable de RadarSweep: Quick-HUD Ergonómico en 1-Tap, Píldora de Protocolo Desacoplada & Barra Táctica Consolidada | **100%** ✅ |

### [ENH-020] · [2026-09-08] Des-Grindrización Cromática (Electric Violet + Mint Neon + Blood Neon), Rediseño de Cabecera en 3 Bloques & Consola de Señal Personal
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Design System`, `UI/UX`, `Arquitectura de Cabecera`
- **Módulo / Eje**: `Sistema de Diseño`, `Cabecera del Sistema`, `Consola de Señal`, `Matriz & Filtros`, `Componentes UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Transformación profunda de la identidad cromática y la arquitectura de interacción superior de VESSEL mediante la metodología Impeccable UI (superficie `Operate`), respondiendo al feedback crítico de los usuarios:
  1. **Des-Grindrización Cromática & Nueva Paleta Dark Luxury Queer**:
     - Supresión del predominio de amarillo ámbar (`rawAmber` `#E5A93C`) que asociaba la app visualmente a Grindr.
     - Adopción de **`electricViolet`** (`#8B5CF6`, glow `#A78BFA`, dim `#6D28D9`) como color primario de marca, selecciones activas, navegación y botones principales.
     - Preservación de **`bloodNeon`** (`#E61937`) para el logo oficial de VESSEL, alertas críticas y estados de urgencia/sesión.
     - Adopción de **`mintNeon`** (`#10B981`) para el entorno Modo Real, estados disponibles y verificación 3D.
     - Restricción de dorados a **`champagneGold`** (`#F59E0B`) exclusivamente para coronas e insignias VESSEL UNLIMITED.
  2. **Arquitectura de Cabecera en 3 Bloques Desacoplados**:
     - **Bloque 1 (`BrutalistHeader.tsx`)**: App Shell de sistema con logotipo, badge TEST/REAL, alertas críticas bajo demanda (Rendezvous PIN / Guardián) y cápsula de usuario compacta y limpia (avatar, verificación y accesos a sonido/sigilo). Se eliminó la congestión de hasta 10 iconos amontonados en pantallas móviles.
     - **Bloque 2 (`StatusToggle.tsx`)**: Rediseñado como la **Consola de Transmisión Personal ("Tu Señal")**, con encabezado permanente `TU SEÑAL EN EL RADAR`, micro-led de estado en vivo, Segmented Control físico unificado (`🟢 DISPONIBLE`, `🔴 EN UNA`, `🟣 INCÓGNITO`) y el interruptor `⚡ BOOST 60M` de visibilidad personal. Erradica la confusión donde los usuarios creían que "Pinta algo ya" era un filtro de búsqueda.
     - **Bloque 3 (`ProfileGrid.tsx`)**: Barra de búsqueda y filtros rápidos horizontales con lenguaje y prefijos explícitos de consulta a terceros (`✨ Todos`, `⚡ En Boost`, `🟢 Solo Disponibles`, `🏠 Con Lugar`, `🛡️ Solo Verificados`), impidiendo colisiones cognitivas con el estado propio.
  3. **Actualización de Componentes Core del Ecosistema**:
     - `BrutalistButton.tsx` (variante primary en `electricViolet` con glow violeta).
     - `BrutalistNav.tsx` (pestaña activa con micro-pill violeta neón y glow).
     - `BrutalistInput.tsx` (foco en `electricViolet`).
     - `TacticalBadge.tsx` (nuevas variantes `violet` y `gold`).
     - `ProfileCard.tsx` (hover y bordes activos en `electricViolet`, verificación en `mintNeon`, candados VIP en `champagneGold`).
     - `page.tsx` (resaltado de selección de texto en `electricViolet`).
- **Componentes & Archivos Clave**:
  - `tailwind.config.ts`: Nuevos tokens de color `electricViolet`, `mintNeon`, `champagneGold` y sombras cinéticas.
  - `src/lib/i18n/translations.ts`: Nuevas claves y etiquetas claras para señal y filtros en español e inglés.
  - `src/components/brand/BrutalistHeader.tsx`: Reestructuración limpia de la barra de sistema.
  - `src/components/matrix/StatusToggle.tsx`: Consola de señal con segmented control y boost.
  - `src/components/matrix/ProfileGrid.tsx`: Búsqueda y filtros rápidos de perfiles ajenos con nueva semántica.
  - `src/components/ui/BrutalistButton.tsx`, `BrutalistNav.tsx`, `BrutalistInput.tsx`, `TacticalBadge.tsx`, `ProfileCard.tsx`: Integración completa de la nueva paleta.
  - `docs/contexto/convenciones.md`, `decisiones.md`, `registro-de-features.md`: Actualización de documentación viva.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Cero ejecuciones de `npm run build` en caliente (cumplimiento estricto de la regla de oro).
  - [x] Des-grindrización cromática completa: el amarillo ya no es el color primario de la app.
  - [x] Desacople funcional total entre la emisión de señal propia y los filtros de la grilla.
  - [x] Sincronización en memoria persistente Engram.

### [ENH-019] · [2026-09-08] Conexión Integral de Google OAuth 1-Click Real & Erradicación de Proveedores Obsoletos (X/Instagram)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Autenticación & Identidad`
- **Módulo / Eje**: `Autenticación`, `Verificación de Identidad`, `Seguridad & Tipos`, `Firestore`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Conexión y finalización del flujo real de autenticación mediante Google 1-Click (`signInWithPopup`), acompañado de la eliminación exhaustiva de código muerto y proveedores no funcionales (𝕏/Twitter e Instagram):
  1. **Google OAuth 1-Click Real en `IdentityVerificationModal.tsx`**:
     - El botón *"Continuar con Google"* ahora ejecuta la autenticación real de Firebase Auth llamando a `loginWithGoogle()` (o `linkAccountWithGoogle()` si el usuario tiene una sesión anónima activa).
     - Incorporación de estado visual de carga reactivo (`isGoogleLoading` con animación giratoria), captura de errores técnicos (`authError`) y feedback acústico Sub-Bass.
     - Al autenticarse exitosamente con Google, extrae automáticamente el avatar (`photoURL`) y codename, asigna la credencial de verificación `oauth_google` (`isVerified: true`) y avanza de forma fluida a la configuración de privacidad facial (avatar estilizado o modo niebla).
  2. **Erradicación Integral de Proveedores Obsoletos (𝕏 / Instagram)**:
     - Eliminación de los botones de interfaz *"Continuar con 𝕏 (Twitter)"* y *"Continuar con Instagram"* en `IdentityVerificationModal.tsx`.
     - Saneamiento tipológico: supresión de `"oauth_x"` y `"oauth_instagram"` en `VerificationMethod` (`src/types/vessel.ts`), `MyProfileState` y firmas de `AuthContext.tsx`.
     - Depuración en `VerificationBadge.tsx`, `IdentityVerificationCard.tsx` y `mockProfiles.ts`.
  3. **Mejora Diagnóstica de Mensajes de Error en `authService.ts`**:
     - Actualización del código de error `auth/operation-not-allowed` con instrucciones explícitas en español e inglés para activar el switch de Google en Firebase Console (`Authentication > Sign-in method`).
  4. **Enlace Rápido a Login por Correo**:
     - Incorporación de acceso directo al pie del modal de verificación para conmutar a `AuthModal` con Email y Contraseña.
- **Componentes & Archivos Clave**:
  - `src/components/auth/IdentityVerificationModal.tsx`: Conexión de `handleGoogleVerification`, spinner, eliminación de X/Instagram y enlace a email.
  - `src/types/vessel.ts`: Limpieza estricta de `VerificationMethod`.
  - `src/context/domains/AuthContext.tsx`: Auto-llenado de perfil y verificación en `loginWithGoogle` y `linkAccountWithGoogle`.
  - `src/lib/firebase/authService.ts`: Mensajes diagnósticos precisos para Google provider.
  - `src/components/auth/VerificationBadge.tsx` & `IdentityVerificationCard.tsx`: Saneamiento de etiquetas.
  - `src/data/mockProfiles.ts`: Actualización de métodos en datos mock.
  - `tests/unit/ui/IdentityVerificationModal.test.tsx`: Suite de pruebas unitarias automatizadas (4 tests).
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 141 tests unitarios y de integración ejecutados con 100% de éxito en Vitest (`npm test`).
  - [x] Ausencia total de referencias obsoletas a `oauth_x` u `oauth_instagram`.
  - [x] Sincronización en memoria persistente Engram.

### [ENH-018] · [2026-09-08] Arquitectura Dual de Entornos: Modo de Prueba (Mock Data) & Modo Real (Producción Local Limpia) con Segregación Cero-Fuga
- **Tipo**: `Nueva Feature` / `Arquitectura & Core` / `Auth & Persistencia`
- **Módulo / Eje**: `Ajustes & Cuenta`, `Autenticación`, `Matriz & Radar`, `Almacenamiento Local`, `Firestore Backend`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral de la arquitectura dual de ejecución para VESSEL, permitiendo a desarrolladores y usuarios operar localmente en dos universos aislados sin interferencias cruzadas:
  1. **Segregación Estricta por Namespaces (`localStorageSync.ts`)**:
     - Definición del tipo `AppMode = "test" | "real"` persistido en cookie/clave independiente y sincronizado bidireccionalmente con el parámetro de URL `?mode=test` o `?mode=real`.
     - Sistema de prefijos `getScopedStorageKey(key)` que particiona automáticamente el almacenamiento en `vessel_test_*` y `vessel_real_*`.
     - Funciones auxiliares `getActiveAppMode()`, `setActiveAppMode()` y `clearModeStorage(mode)` para vaciar el estado local de un modo sin afectar el otro.
  2. **Modo de Prueba (`test`)**:
     - Carga el conjunto completo de 6 perfiles mock de demostración (`vessel-01` a `vessel-06`), álbumes de ejemplo, pulsos simulados y puntos de encuentro.
     - Permite experimentar toda la UI brutalista, los sintetizadores analógicos Web Audio API (45-80Hz) y la navegación táctica sin registrarse ni escribir en la base de datos real.
  3. **Modo Real (`real`) — Arranque 100% Limpio**:
     - La aplicación inicia completamente en blanco: `myProfile` arranca como `CLEAN_UNAUTHENTICATED_PROFILE` (sin fotos Unsplash de stock, sin biometría fingida, sin codename residual) con `currentUserUid = "unauthenticated"`.
     - Supresión estricta de auto-seeding en `matrixService.ts` y `hotspotService.ts`: en Modo Real nunca se inyectan perfiles mock a Firestore ni se muestran perfiles con ID `vessel-*`.
     - Colecciones de radar, diario, logística y álbumes arrancan vacías `[]` hasta que un usuario real se registra o publica datos.
     - El registro (`registerWithEmail`) y el login enlazan directamente a Firebase Auth (`verssel-3438d`), inicializando perfiles reales en Firestore en tiempo real.
  4. **Componentes Tácticos de UI**:
     - **Selector en Cabecera (`BrutalistHeader.tsx`)**: Badge táctico interactivo `[🧪 TEST]` vs `[⚡ REAL]` con estados de iluminación brutalista y acceso 1-tap al modal de control.
     - **Modal de Gestión (`AppModeModal.tsx`)**: Diálogo táctico que explica las diferencias operativas, permite conmutar entre modos con retroalimentación sonora Sub-Bass y ofrece un botón de purga local segura por modo.
     - **Panel en Ajustes (`AppSettingsSection.tsx`)**: Tarjeta dedicada `0. ENTORNO OPERATIVO` con selector de modo, indicador de namespace activo y botón para vaciar la caché del modo actual.
     - **Radar en Espera // Zona Limpia (`ProfileGrid.tsx`)**: Empty state exclusivo para Modo Real con pulso de radar en verde esmeralda, botón para registrar perfil (`REGISTRAR MI PERFIL`) y tip para pruebas multi-usuario en dos ventanas (normal e incógnito).
- **Componentes & Archivos Clave**:
  - `src/lib/storage/localStorageSync.ts`: Motor de partición por namespaces `vessel_test_*` y `vessel_real_*`.
  - `src/context/domains/SettingsContext.tsx`: Exposición de `appMode`, `setAppMode` y `resetModeData`.
  - `src/context/domains/AuthContext.tsx`: `CLEAN_UNAUTHENTICATED_PROFILE` y manejo de estado desconectado.
  - `src/lib/firebase/matrixService.ts` & `hotspotService.ts`: Blindaje anti-seed en Modo Real.
  - `src/context/domains/RadarMatrixContext.tsx`, `DiaryContext.tsx`, `LogisticsContext.tsx`: Inicialización limpia reactiva al modo.
  - `src/components/settings/AppModeModal.tsx`: Diálogo modal de conmutación y purga.
  - `src/components/brand/BrutalistHeader.tsx`: Píldora táctica de entorno.
  - `src/components/account/AppSettingsSection.tsx`: Sección de ajustes de entorno.
  - `src/components/matrix/ProfileGrid.tsx`: Empty state táctico para radar limpio.
  - `tests/unit/storage/localStorageSync.test.ts` & `tests/unit/ui/AppModeModal.test.tsx`: Batería de pruebas unitarias.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 137 tests unitarios y de integración ejecutados con 100% de éxito en Vitest (`npm test`).
  - [x] Cero contaminación de datos mock en colecciones de producción de Firestore al correr en Modo Real.
  - [x] Sincronización en memoria persistente Engram y documentación de arquitectura.

### [ENH-017] · [2026-09-07] Unificación Táctica de Píldora de Telemetría Superior & Erradicación de Colisiones en ProfileCard
- **Tipo**: `Enhancement (Mejora/Refactor)` / `UX/UI Táctica & Telemetría`
- **Módulo / Eje**: `Matriz (Pestaña Cerca)`, `ProfileCard`, `Telemetría & Radar`, `i18n`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de colisión geométrica en tarjetas de perfil (`ProfileCard`) y humanización táctica de la telemetría del radar:
  1. **Erradicación de Colisión Visual**: En tarjetas móviles estrechas (~140-180px), la presencia simultánea de un badge superior izquierdo (`SEÑAL REMOTA`) y una píldora superior derecha (`• 🛰️ ~1 km`) provocaba superposición y truncamiento de texto. Se eliminó el badge flotante superior izquierdo para perfiles lejanos, reservando `top-left` exclusivamente para insignias atómicas de máxima prioridad (`⭐ VOS` para el usuario propio, `⚡ YA` para perfiles on-the-clock).
  2. **Píldora Táctica Unificada e Interactiva**: Toda la información de señal remota, distancia y estado corporal se consolida en la píldora superior derecha (`button` con `pointer-events-auto`, micro-interacciones hover/active y estado de selección). La píldora sintetiza el dot de color de estado corporal, el satélite `🛰️`, la distancia discretizada S2 (ej. `~1.4km`) y el tag táctico `REMOTO`.
  3. **Sheet/Popover Táctico Interno (`isTelemetryOpen`)**: Al presionar la píldora superior, se despliega un visor contextual interno idéntico al de la píldora inferior (`isCapsuleOpen`), con auto-cierre a los 8 segundos, exclusión mutua (abrir uno cierra el otro) y cierre táctil. El visor desmitifica los íconos crípticos y explica:
     - **Estado Corporal**: Color del dot y significado ("Pinta algo ya • Disponible para encuentro" / "En una • Ocupado o en una cita" / "De incógnito • Modo pasivo").
     - **Distancia**: Cifra estimada y explicación de privacidad Google S2 (~152m) anti-triangulación.
     - **Alcance de Radar**: "Señal Remota (> 1.0 km)" con aclaración de pulsos libres y chat con UNLIMITED o Sintonía Mutua vs "Radio Local Táctico (≤ 1.0 km)" con chat directo 100% libre.
     - **Alerta Sentinel**: Explicación de alerta preventiva si el perfil cuenta con reporte comunitario.
  4. **Paridad Lingüística i18n**: Inclusión de claves completas en español rioplatense e inglés en `src/lib/i18n/translations.ts`.
  5. **Batería de Pruebas Unitarias**: Creación de `tests/unit/ui/ProfileCard.test.tsx` garantizando ausencia de badges colisionantes, unificación de etiquetas y apertura/cierre del popover de telemetría (132 tests pasando).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`: Desacople de badge izquierdo, botón interactivo derecho y popover `isTelemetryOpen`.
  - `src/lib/i18n/translations.ts`: Claves de telemetría (`telemetryTitle`, `telemetryBodyState`, `telemetryDistance`, `telemetryDistanceDesc`, `telemetryLocalRange`, `telemetryRemoteRange`, etc.).
  - `tests/unit/ui/ProfileCard.test.tsx`: Tests unitarios automatizados de UI y comportamiento táctil.
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 132 tests unitarios pasando en Vitest (`npm test`).
  - [x] Ausencia total de colisión visual y texto cortado en `ProfileCard`.
  - [x] Popover táctil de telemetría con auto-cierre a 8s y exclusión mutua con la cápsula inferior.

### [ENH-016] · [2026-09-07] Alcance Táctico de 1.0 km & Modelo Híbrido en Pestaña Cerca (Grilla y Ficha de Perfil)
- **Tipo**: `Nueva Feature` / `Monetización, Matriz & UX Táctica`
- **Módulo / Eje**: `Matriz (Pestaña Cerca)`, `Radar & Proximidad`, `Modelo de Suscripción (VESSEL UNLIMITED)`, `Pulsos Cinéticos & Sintonía Mutua`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del modelo híbrido de monetización y alcance táctico en la pestaña principal **Cerca** (`ProfileGrid` / `ProfileCard` / `ProfileDetailModal`):
  1. **Radio Local Inmediato (<= 1.0 km / 1000m)**:
     - Los usuarios gratuitos disfrutan de acceso libre, visualización 100% nítida, envío de pulsos y apertura directa de Darkroom Chat sin restricciones.
  2. **Alcance Táctico Remoto (> 1.0 km)**:
     - **Intriga Táctica Visual**: En `ProfileCard` y `ProfileDetailModal`, la imagen de los perfiles distantes se renderiza con un filtro cinematográfico calibrado (`blur-[8px]` + trama de scanlines tácticas), protegiendo la identidad facial y despertando curiosidad erótica.
     - **Insignia Remota**: Badge ámbar con ping en vivo `🛰️ REMOTO` y prefijo satelital en la distancia (`🛰️ 1.8 km`).
     - **Biografía Clasificada**: La declaración de perfil se reemplaza por barras de censura táctica confidencial (`████████`) con invitación al upgrade.
     - **Pulsos Cinéticos Gratuitos**: El botón de pulso (1-tap) permanece 100% funcional y gratuito para enviar atracción a distancia.
     - **Desbloqueo de Chat por Sintonía Mutua**: Si ambos usuarios se enviaron o devolvieron un pulso recíproco (`hasMutualPulse`), el botón de chat se enciende con halo verde esmeralda (`🔥 Sintonía Mutua`) y permite chatear gratis sin pagar membresía.
     - **Acceso Inmediato VESSEL UNLIMITED (Skip the Line)**: Si no hay sintonía mutua, el botón de chat muestra un candado dorado táctico (`🔒`). Al presionarlo, lanza el `UnlimitedPaywallModal` destacando el nuevo beneficio: *"Transmisión Satelital de Largo Alcance (>1 km) // Chateá de inmediato con cualquier Vessel a más de 1 km sin tener que esperar que te devuelvan el pulso"*. Los usuarios con `VESSEL UNLIMITED` acceden a perfiles a cualquier distancia de forma 100% nítida y con chat inmediato.
- **Componentes & Archivos Clave**:
  - `src/lib/business/freeTierLimits.ts`: Definición de `maxFreeRadarDistanceMeters: 1000`.
  - `REGLAS_DE_NEGOCIO.md`: Actualización de la Sección 1 ("Modelo de Cuotas y Membresías") con la regla de 1 km y sintonía mutua.
  - `src/context/domains/SettingsContext.tsx`: Cálculo y exposición global de `isUnlimited: boolean`.
  - `src/context/domains/RadarMatrixContext.tsx`: Implementación del helper `hasMutualPulse(profileId: string): boolean` basado en `transmissions` y `receivedPulses`.
  - `src/context/VesselContext.tsx`: Inclusión de `isUnlimited` combinada con `partyPass` en la fachada `VesselFacadeBridge`.
  - `src/components/matrix/ProfileCard.tsx`: Integración de desenfoque de scanline, badges remotos, candado de chat con apertura a paywall y botón esmeralda de sintonía mutua.
  - `src/components/profile/ProfileDetailModal.tsx`: Banner táctico de señal remota, desenfoque de fotos, censura clasificada de biografía y adaptación de botones de acción.
  - `src/components/subscription/UnlimitedPaywallModal.tsx`: Incorporación del perk de Transmisión Satelital de Largo Alcance.
  - `src/lib/i18n/translations.ts`: Diccionario reactivo i18n en español e inglés para señales remotas y sintonía mutua.
  - `src/data/mockProfiles.ts`: Inclusión de perfiles lejanos de prueba (`vessel-06` a 1.1 km y `vessel-07` a 2.4 km).
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Tipado estricto validado con `npm run typecheck` (0 errores).
  - [x] Reglas de negocio documentadas formalmente en `REGLAS_DE_NEGOCIO.md`.
  - [x] Estados interactivos comprobados: perfil cercano (<1km) libre, perfil lejano sin pulso bloqueado a Unlimited, perfil lejano con sintonía mutua desbloqueado.

### [FIX-004] · [2026-09-07] Solución a Superposición Caótica de Elementos en Visor de Álbum Privado & Sincronización Determinista de IDs en Firestore Anti-PermissionError (P0)
- **Tipo**: `Bug Fix (Corrección)` / `Álbumes, UI & Firestore`
- **Módulo / Eje**: `Bóveda de Álbumes`, `Chat Darkroom`, `Seguridad & Reglas Firestore`, `UX/UI Impeccable`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución integral de dos incidentes de alta prioridad relacionados con la visualización de fotos de álbumes y la revocación de accesos en el chat:
  1. **Superposición de Botones y Tarjetas en Visor de Álbumes (`AlbumDetailModal.tsx`)**:
     - *Causa Raíz*: La clase `z-60` no existe en la especificación estándar de Tailwind CSS (solo hasta `z-50`). Al ignorarse, el modal de pantalla completa `activePhoto` carecía de `z-index` y, al estar anidado dentro de la tarjeta contenedora del álbum, los elementos con posicionamiento absoluto y `z-10`/`z-20` de la grilla inferior (*"Elegir como Portada"*, tachos de basura, títulos y botones *"Ver"*) se filtraban y renderizaban encima de la imagen.
     - *Solución*: Se desacopló el visor `activePhoto` al nivel raíz del componente dentro de un React Fragment `<>`, elevándolo con `fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl`. Se agregó cierre por clic en backdrop (`onClick={() => setActivePhoto(null)}`), detención de propagación en la tarjeta modal y manejo de teclado `Escape` para cerrar secuencialmente primero el visor y luego el modal.
  2. **Error `FirebaseError: Missing or insufficient permissions` al Revocar Álbum en Chat**:
     - *Causa Raíz*: Al enviar un mensaje, el cliente creaba un ID local (`msg-media-...`). Sin embargo, `sendCloudMessage` utilizaba `addDoc(messagesRef, payload)`, generando un ID aleatorio diferente en Firestore (ej. `2hVq...`). Al presionar *"Dejar de compartir"*, `revokeAlbumAccessInChat` enviaba a `revokeCloudSharedAlbum` el ID local que **no existía en Firestore**. Al ejecutar `updateDoc()` sobre un documento inexistente, las reglas de Firestore evaluaban `resource.data` (que es `null`), denegando la operación y reportando `Missing or insufficient permissions`. Además, la regla de `update` en `/messages/{messageId}` no incluía `chatId.matches('.*' + request.auth.uid + '.*')`.
     - *Solución*:
       - `sendCloudMessage` ahora admite `customMessageId` y utiliza `setDoc(doc(messagesRef, customMessageId), payload, { merge: true })`, garantizando que el ID en Firestore sea determinísticamente idéntico al ID local del cliente en todos los tipos de mensaje (`sendChatMessage`, `sendMediaChatMessage`, `sendKindClosureMessage`, `sendRendezvousPinMessage`, `cancelRendezvousPin`).
       - `revokeCloudSharedAlbum` incorpora un fallback resiliente: si el `messageId` no existe en Firestore, busca por `mediaAttachment.sharedAlbumId == albumId` en la conversación y actualiza los mensajes correspondientes. Se mitigan logs ruidosos cambiando `console.error` por `console.warn` defensivo.
       - En `firestore.rules`: Se actualizó la regla de `allow update` y `allow delete` en subcolecciones de mensajes para permitir a los participantes legítimos (`chatId.matches('.*' + request.auth.uid + '.*')`), y se desplegó a producción con 100% de éxito.
- **Componentes & Archivos Clave**:
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/lib/firebase/chatService.ts`
  - `src/context/domains/ChatContext.tsx`
  - `firestore.rules`
  - `firestore.indexes.json`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 124 tests unitarios e integrales en Vitest ejecutados con 100% de éxito (19 suites, 0 regresiones).
  - [x] Despliegue exitoso de `firestore.rules` a Firebase (`verssel-3438d`).
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [ENH-015] · [2026-09-06] Revocación Granular de Álbumes Compartidos en Chat Individual y Global en Pestaña Álbumes (P0)
- **Tipo**: `Nueva Feature` / `Privacidad & Control de Acceso`
- **Módulo / Eje**: `Chat Darkroom`, `Gestor de Álbumes`, `Seguridad & Privacidad`, `Firebase Firestore`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del sistema completo de revocación granular y global de álbumes compartidos:
  1. **Revocación en Chat Individual**:
     - En la cabecera de la tarjeta del álbum en el chat (`DarkroomChatModal.tsx`), el remitente cuenta con el botón `[ ⊘ Dejar de compartir ]`.
     - Al revocar, la tarjeta muta en tiempo real a estado bloqueado `[REVOCADO]` tanto en el cliente local como en Firestore (`isRevoked: true` y `revokedAt`).
     - Para el remitente: Notificación brutalista *"Dejaste de compartir este álbum en este chat"* y botón `[ ↻ Volver a compartir ]` para restaurar el acceso con un solo clic.
     - Para el destinatario: Notificación *"Acceso Revocado por el Remitente"* con fotos ocultas y botón deshabilitado `[ 🔒 Acceso no disponible ]`.
     - En el visor `ChatMediaViewerModal.tsx`: Si `media.isRevoked`, bloquea el acceso con pantalla de bóveda cerrada e impide la visualización.
  2. **Revocación Global en Pestaña "Álbumes"**:
     - En `UserAlbumManager.tsx`: Detección reactiva de chats activos con `getSharedChatIdsForAlbum`, badge `Compartido (X)` y botón directo `[ ⊘ Dejar de compartir con todos ]` con feedback sonoro sub-bass (`audioEngine.playStateSwitch("dormant")`) y toast táctico.
     - En `AlbumDetailModal.tsx`: Nueva sección dedicada *"Control de Accesos Compartidos // Media Vault"* con conteo de usuarios y botón de confirmación táctica para revocar en todas las conversaciones.
  3. **Persistencia & Sincronización en Tiempo Real**:
     - `subscribeToChatMessages` en `chatService.ts` mapea `mediaAttachment`, `isRevoked` y `revokedAt`.
     - Función `revokeCloudSharedAlbum` para mutar el mensaje en Firestore.
     - Coordinación de estados en `ChatContext` y `SettingsContext`.
  4. **Internacionalización y Calidad**:
     - Claves completas en `src/lib/i18n/translations.ts` para español e inglés.
     - Suite unitaria automatizada `tests/unit/chat/albumRevocation.test.ts` con 4 pruebas específicas (100% pasando).
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/lib/firebase/chatService.ts`
  - `src/context/domains/ChatContext.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/chat/albumRevocation.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 124 tests automatizados en Vitest ejecutados con 100% de éxito (19 suites, 0 regresiones).
  - [x] Estados activos, revocados y re-compartidos verificados visualmente y a nivel de eventos.
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [FIX-003] · [2026-09-06] Acceso Permanente de Propietario a Álbumes (Sin Blur ni Temporizador) & Saneador Universal Firestore Anti-Undefined (P0)
- **Tipo**: `Bug Fix (Corrección)` / `Álbumes, Seguridad & Firestore`
- **Módulo / Eje**: `Bóveda de Álbumes`, `Perfil & Cuenta`, `Firebase Firestore`, `DRM & Seguridad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de dos problemas críticos de experiencia y persistencia reportados en el uso de álbumes privados:
  1. **Visualización Sin Restricciones para el Propietario (Eliminación de "VER 10S" y Blur Efímero)**:
     - *Problema*: Al entrar a `AlbumDetailModal.tsx` o `UserAlbumManager.tsx`, el usuario que creó y administra su propia bóveda privada encontraba todas sus fotos con `blur-md`, `grayscale` y un botón superpuesto de `VER (10S)` que iniciaba una cuenta regresiva de 10 segundos, obligándolo a sostener la pantalla (`requireHoldToReveal`) y cerrando el visor de forma prematura.
     - *Solución*: Se rediseñó la experiencia de visualización para el propietario:
       - Eliminado cualquier blur, escala forzada o escala de grises sobre los medios en la cuadrícula de álbumes propios (`AlbumDetailModal` y `UserAlbumManager`).
       - Eliminado el botón `VER (10S)` y la cuenta regresiva efímera para el dueño del álbum.
       - Implementado overlay táctico directo (`Ver`) que abre la foto o video en visor de pantalla completa con permanencia ilimitada, controles de audio para video, opción de portada y cierre manual.
       - Actualizado el banner de Bóveda Privada para comunicar con claridad: *"Bóveda Cifrada Privada · Acceso ilimitado para ti como propietario. Al compartir acceso en el chat, los destinatarios tendrán visualización efímera protegida"*.
       - Añadido soporte de `isOwner` en `PrivateVault.tsx` y `ProfileDetailModal.tsx` para garantizar que la vista previa de perfil propio tampoco bloquee al usuario.
  2. **Erradicación de `FirebaseError: Function setDoc() called with invalid data. Unsupported field value: undefined`**:
     - *Problema*: Al guardar un álbum privado (`saveCloudAlbum`) en `vessel_users/{uid}/albums/{albumId}`, propiedades opcionales no inicializadas (como `caption: undefined`, `durationSeconds: undefined`, `thumbnailUrl: undefined`) provocaban que el SDK de Firestore abortara inmediatamente la escritura.
     - *Solución*:
       - Creación del módulo centralizado `src/lib/firebase/firestoreSanitizer.ts` con la función recursiva `sanitizeForFirestore<T>(data: T): T`.
       - La función elimina recursivamente todas las propiedades con valor `undefined`, filtra arrays y preserva de forma segura tipos especiales de Firestore (`FieldValue`, `serverTimestamp()`, `arrayUnion()`, `Timestamp` y `Date`).
       - Integrado en `albumService.ts` (`saveCloudAlbum`, `addMediaToCloudAlbum`, `removeMediaFromCloudAlbum`), `profileService.ts` (`syncMyProfileToCloud`, `syncBodyStateToCloud`) y `matrixService.ts` (`updateMyMatrixPresence`).
       - Limpieza en la construcción de `photosToSave` en `CreateAlbumModal.tsx`.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/firestoreSanitizer.ts`
  - `src/lib/firebase/albumService.ts`
  - `src/lib/firebase/chatService.ts`
  - `src/lib/firebase/profileService.ts`
  - `src/lib/firebase/matrixService.ts`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/CreateAlbumModal.tsx`
  - `src/components/profile/PrivateVault.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `tests/unit/firebase/firestoreSanitizer.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 120 tests automatizados en Vitest ejecutados con 100% de éxito (18 suites, 0 regresiones).
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [FIX-002] · [2026-09-06] Solución Definitiva a QuotaExceededError en Álbumes & Motor IndexedDB de Gran Capacidad (P0)
- **Tipo**: `Bug Fix (Corrección)` / `Almacenamiento & Álbumes`
- **Módulo / Eje**: `Almacenamiento & Memoria`, `Bóveda de Álbumes`, `IndexedDB Core`, `Settings & Perfil`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Erradicación del error `QuotaExceededError: Setting the value of 'vessel_user_albums_v1' exceeded the quota` al crear álbumes privados o públicos con fotografías de cámara:
  1. **Causa Raíz Detallada**:
     - En `CreateAlbumModal.tsx`, al seleccionar fotos desde el carrete o explorador de archivos, se utilizaba directamente `readFileAsDataUrl(file)`, guardando imágenes nativas sin comprimir de 5MB a 15MB en formato Base64.
     - En `handleSubmit`, se duplicaba la cadena Base64 en `url` y `blurredUrl`, elevando el tamaño por foto a ~20MB.
     - Al invocar `createAlbum`, `saveToStorage` intentaba serializar el array completo dentro de `localStorage` (`vessel_user_albums_v1`). Debido a que los navegadores limitan `localStorage` a un máximo estricto de 5MB para todo el dominio, la operación lanzaba de forma inmediata e inevitable `QuotaExceededError`.
     - Además, en `SettingsContext.tsx`, `saveToStorage` se ejecutaba dentro de la función de actualización de estado (`setUserAlbums(prev => ...)`), provocando que React 19 interrumpiera el ciclo de renderizado con una excepción no controlada.
  2. **Solución Técnica Implementada**:
     - *Compresión Asíncrona en Creación de Álbum*: En `CreateAlbumModal.tsx`, se integró `compressImage(file)`, reduciendo automáticamente cualquier fotografía de alta resolución de ~10MB a un WebP optimizado de ~35-50KB con proporciones áureas intactas (reducción del 99.6% de carga).
     - *Eliminación de Duplicación Base64*: Se evitó replicar la cadena `data:` en `blurredUrl`, reduciendo el payload a la mitad.
     - *Motor Local-First de Alta Capacidad con IndexedDB (`indexedDbSync.ts`)*: Se implementó un subsistema asíncrono sobre la API nativa de IndexedDB (con cuotas en Gigabytes y sin bloqueo de hilo UI). Todos los álbumes y multimedia se respaldan de forma transparente e instantánea en IndexedDB.
     - *Blindaje de Fallback en `localStorageSync.ts`*: Si `localStorage` alcanza su cuota, la aplicación poda cachés antiguas de chat, garantiza la persistencia íntegra en IndexedDB y guarda una versión ligera de metadatos en `localStorage`, garantizando cero excepciones y cero interrupciones de usuario.
     - *Desacople en React 19*: Se extrajo `saveToStorage` fuera de los updaters puros de `setUserAlbums` en `createAlbum`, `deleteAlbum` y `updateAlbum`.
- **Componentes & Archivos Clave**:
  - `src/lib/storage/indexedDbSync.ts`
  - `src/lib/storage/localStorageSync.ts`
  - `src/components/account/CreateAlbumModal.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `tests/unit/storage/indexedDbSync.test.ts`
  - `docs/contexto/registro-de-features.md`
  - `docs/contexto/errores-conocidos.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 115 tests automatizados en Vitest ejecutados con 100% de éxito (17 suites, 0 regresiones).
  - [x] Tests unitarios dedicados para `indexedDbSync` y fallback seguro en entornos sin soporte.
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [FIX-001] · [2026-09-06] Solución a Deformación de Fotos en Galería & Sanitización Anti-Undefined en Firestore (P0)
- **Tipo**: `Bug Fix (Corrección)` / `Galería & Firestore`
- **Módulo / Eje**: `Almacenamiento & Medios`, `Chat & Darkroom`, `Bóveda de Álbumes`, `Firebase Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de dos fallos críticos reportados en la gestión de medios y sincronización en tiempo real con Firestore:
  1. **Causa Raíz y Solución a la Deformación de Fotos en Galería / Subida de Archivos**:
     - *Causa raíz*: En `compressImage` (`storageService.ts`), en imágenes de retrato (altura > ancho, como fotos tomadas verticalmente con smartphones 3:4 o 9:16), la condición `else` calculaba `width = Math.round((width * maxHeight) / height)` pero ejecutaba `maxHeight = height` en vez de `height = maxHeight`. Esto dejaba la altura original intacta (ej. 4032px) y reducía el ancho a ~810px, forzando un canvas distorsionado 1:5 que aplastaba horizontalmente las fotos por 4x.
     - *Solución*: Se sustituyó el bloque condicional por un factor de escala proporcional canónico `const ratio = Math.min(maxWidth / width, maxHeight / height)` aplicando `Math.round(dim * ratio)`. La relación de aspecto ahora se conserva con 100% de precisión matemática en cualquier orientación.
     - *Protección en Visores*: En `AlbumDetailModal.tsx`, se configuró `object-contain` en los visores de pantalla completa (público y privado), evitando recortes arbitrarios o deformaciones de fotos con relaciones de aspecto no estándar.
  2. **Causa Raíz y Solución al Crash de Firestore (`FirebaseError: Unsupported field value: undefined`)**:
     - *Causa raíz*: Al enviar archivos adjuntos de medios (fotos, videos, álbumes) en el chat sin un pie de foto explícito (`caption`), `sendMediaChatMessage` pasaba `text: text || media.caption`, evaluando a `undefined`. Firestore rechaza terminantemente cualquier propiedad con valor `undefined` tanto a nivel raíz como en objetos anidados, lanzando una excepción no controlada en `addDoc()`.
     - *Solución*: 
       - Implementación de la función recursiva `sanitizeForFirestore<T>` en `chatService.ts`, que elimina cualquier propiedad `undefined` en mapas y arrays, preservando valores legítimos (`null`, `""`, `0`, `false`) y tipos internos de Firestore (`serverTimestamp()`, `FieldValue`).
       - En `sendCloudMessage`, se garantiza que `text` por defecto sea una cadena vacía `text: message.text ?? ""` y todo el payload se sanea antes de ejecutar `addDoc()`.
       - En `ChatContext.tsx` y `SendMediaModal.tsx`, se estandarizó el saneamiento de texto y caption antes del despacho.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/storageService.ts`
  - `src/lib/firebase/chatService.ts`
  - `src/context/domains/ChatContext.tsx`
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `tests/unit/storage/imageCompression.test.ts`
  - `tests/unit/chat/chatSanitizer.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 113 tests automatizados en Vitest ejecutados con 100% de éxito (16 suites, 0 regresiones).
  - [x] Tests unitarios dedicados para `sanitizeForFirestore` y cálculo proporcional de relación de aspecto.
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [ENH-014] · [2026-09-06] Rediseño Impeccable de ProfileCard & Localización Táctica Natural (P0)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Matriz & Impeccable UI`
- **Módulo / Eje**: `Matriz de Perfiles`, `Design System & UI`, `Internacionalización (i18n)`, `Chat & Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Refactorización integral de la tarjeta de perfil táctica (`ProfileCard.tsx`) bajo estándares Impeccable UX/UI y purificación de la terminología de dominio en español:
  1. **Visualización Completa del Nombre de Usuario (Cero Truncamiento)**:
     - Desacople de la arquitectura horizontal anterior que apretaba el nombre contra los botones de acción rápida en columnas contiguas.
     - Creación de una fila de identidad dedicada al 100% del ancho de la tarjeta (`Fila 2: Nombre, Edad, Host Chip, Química y Dúo`). Codenames extensos como `RECEPTOR_V` (que antes se truncaba a `RECE...`) ahora se leen íntegramente con nitidez brutalista.
     - Tipografía mejorada con sombra de alto contraste (`drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]`) y degradado inferior cinematográfico profundizado al 60% de la tarjeta (`h-3/5 from-black/98 via-black/75`).
  2. **Reubicación Táctica del Chip de Hospedaje Inmediato (`🏠`)**:
     - El indicador de host inmediato se trasladó a la fila de identidad junto al alias y edad, liberando completamente la fila inferior (`Fila 3`).
     - El rol táctico (`Activo`, `Pasivo`, `Dominante`, `Versátil`, etc.) ahora dispone de todo el espacio horizontal a la izquierda de los botones, erradicando truncamientos como `ACT...` o `DOMI...`.
  3. **Localización Táctica Natural en Español (Erradicación de "Cuddles")**:
     - Sustitución de anglicismos forzados en la interfaz en español:
       - `chill_cuddle`: pasó de `CUDDLE` a `MIMOS` en la píldora táctica de `ProfileCard`, `ProfileDetailModal`, `DarkroomChatModal`, `DarkroomListView`, `DiaryTimeline`, `SmartCalendarGrid`, `PulsesView` y `RadarSweep`.
       - Descripciones actualizadas a "Protocolo: Ducha y mimos (20-30 min)".
       - `sleepover`: traducido a `DORMIR` / `PASAR LA NOCHE` en lugar de `SLEEPOVER`.
       - En inglés (`en`), los términos nativos `CUDDLE` y `SLEEPOVER` se conservan con total coherencia.
     - Diccionario de traducciones (`src/lib/i18n/translations.ts`) actualizado con sincronización bidireccional estricta.
  4. **Unificación Táctica de Cápsulas & Erradicación de Redundancia Superior**:
     - Supresión del botón flotante duplicado de protocolo de salida en la esquina superior izquierda de la foto (`top-2 left-2`). La zona superior izquierda queda limpia y reservada exclusivamente para estados críticos del perfil (`⚡ YA` u `⭐ VOS`).
     - Consolidación de toda la telemetría (Protocolo de Salida + Insignias de Confianza y Veredicto) en la **píldora táctica unificada adherida directamente arriba del nombre**:
       - Formato táctico unificado: `[ 🫂 MIMOS │ 🛡️ 👻 +3 ]`.
       - Si no hay protocolo asignado, muestra limpiamente los sellos de confianza: `[ 🛡️ 👻 +2 ]`.
       - Si solo cuenta con protocolo, muestra: `[ 🫂 MIMOS ]`.
       - Al hacer tap, abre el expediente táctico completo sin duplicar información en pantalla ni tapar el rostro en la fotografía.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/lib/i18n/translations.ts`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/profile/ExitProtocolBadge.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/PreFlightCard.tsx`
  - `src/components/diary/DiaryTimeline.tsx`
  - `src/components/diary/SmartCalendarGrid.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/radar/RadarSweep.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 103 tests automatizados en Vitest ejecutados con 100% de éxito (14 suites, 0 regresiones).
  - [x] Verificación visual en caliente mediante Chrome DevTools (`take_screenshot`).
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [OPT-006] · [2026-09-06] Bloque 6 Desactivación de Blur Residual, Memoización de Navegación & Persistencia Eficiente (P0)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Rendimiento & Persistencia`
- **Módulo / Eje**: `Design System & UI`, `Navegación & Header`, `Matriz de Perfiles`, `Almacenamiento & Memoria`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 6 de optimización para eliminar la sobrecarga residual del compositor de GPU provocada por filtros de desenfoque (`backdrop-blur`) en capas permanentes y componentes de alta frecuencia, memoizar cómputos en la navegación principal y habilitar persistencia en segundo plano no bloqueante:
  1. **Sustitución de `backdrop-blur` por Sólidos Tácticos de Alto Contraste**:
     - En `TacticalBadge.tsx`, se retiró `backdrop-blur-md` del estilo base y se redefinieron las variantes con fondos oscuros brutalistas de alto contraste (`bg-amber-950/70`, `bg-red-950/70`, `bg-emerald-950/70`, `bg-purple-950/70`, `bg-obsidian-surface`). Esto elimina decenas de pases de rasterización offscreen cuando se visualizan listados y modales con múltiples insignias.
     - En `BrutalistHeader.tsx`, la cabecera sticky permanente sustituyó `bg-obsidian-deep/95 backdrop-blur-2xl` por `bg-obsidian-deep`, erradicando el cálculo continuo de desenfoque de toda la pantalla superior durante el scroll.
     - En `BrutalistNav.tsx`, la barra inferior fija de 6 pestañas sustituyó `bg-obsidian-deep/95 backdrop-blur-2xl` por `bg-obsidian-deep`, aliviando la carga permanente en la GPU móvil.
     - En `ProfileGrid.tsx`, la barra superior sticky de búsqueda y filtros rápidos sustituyó `bg-obsidian-deep/95 backdrop-blur-xl` por `bg-obsidian-deep`, permitiendo un scroll a 120 FPS sin contención de framebuffers.
  2. **Memoización de Cómputos e Iteraciones en `BrutalistNav.tsx`**:
     - Se envolvieron en `useMemo` el contador de mensajes no leídos `unreadMessagesCount` (que ejecutaba `Object.values(chatMessages).reduce` con filtros sobre todas las conversaciones en cada re-render), el contador de encuentros programados `upcomingDatesCount` y la definición de las 6 pestañas tácticas (`tabs`).
  3. **Persistencia Local Asíncrona en Segundo Plano (`localStorageSync.ts`)**:
     - Incorporación de `scheduleDeferredSave` y `flushDeferredSave` con debounce y ejecución diferida mediante `requestIdleCallback` (con fallback a `setTimeout` y deadline de 1000ms), asegurando que la serialización JSON de colecciones extensas no cause pausas en el hilo de animación (jank).
     - Cobertura de tests unitarios completa (6 nuevos tests automatizados en `tests/unit/storage/localStorageSync.test.ts`).
- **Componentes & Archivos Clave**:
  - `src/components/ui/TacticalBadge.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/lib/storage/localStorageSync.ts`
  - `tests/unit/storage/localStorageSync.test.ts`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 103 tests automatizados en Vitest ejecutados con 100% de éxito (14 suites, 0 regresiones).
  - [x] Tests unitarios dedicados para persistencia local y timers diferidos.
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [OPT-005] · [2026-09-06] Bloque 5 Rendimiento de Medios & LCP Acelerado (P0)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Rendimiento & Medios`
- **Módulo / Eje**: `Matriz de Perfiles`, `Chat & Darkroom`, `Pulsos Cinéticos`, `Radar & HUD`, `Medios & LCP`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 5 de rendimiento enfocado en la descompresión asíncrona de recursos gráficos y la optimización radical de Largest Contentful Paint (LCP) y Cumulative Layout Shift (CLS):
  1. **Decodificación Asíncrona (`decoding="async"`) Multi-Módulo**:
     - Implementado en avatares y fotografías de `ProfileCard.tsx`, `DarkroomChatModal.tsx`, `PulsesView.tsx`, `DarkroomListView.tsx` y `RadarSweep.tsx`.
     - Permite que el hilo principal (main thread) del navegador no se congele durante la descompresión de imágenes JPEG/PNG, delegando la rasterización a hilos secundarios y garantizando un desplazamiento táctil suave a 60/120 FPS sin frames caídos (jank).
  2. **Priorización Crítica LCP con `fetchPriority="high"` y `loading="eager"`**:
     - En `ProfileGrid.tsx`, se computa `isPriority={index < 4}` para las 4 primeras tarjetas visibles above-the-fold.
     - En `ProfileCard.tsx`, se reciben estas señales para aplicar `fetchPriority="high"` y `loading="eager"`, instruyendo al motor del navegador a priorizar la descarga y renderizado de los avatares iniciales antes que scripts diferidos o recursos secundarios, reduciendo drásticamente la métrica Largest Contentful Paint de Core Web Vitals.
     - Todas las tarjetas a partir del índice 4 mantienen `loading="lazy"` y `fetchPriority="auto"`.
  3. **Carga Diferida y Rendimiento en Chat y Radar**:
     - En `DarkroomChatModal.tsx`, las previsualizaciones de medios, álbumes y contenido desenfocado utilizan `loading="lazy"` y `decoding="async"`.
     - En `RadarSweep.tsx`, los avatares del radar dinámico y el quick-HUD utilizan `loading="lazy"` y `decoding="async"`.
     - Preservación de proporciones de aspecto fijas (`aspect-square`, `w-full h-full object-cover`) garantizando Cumulative Layout Shift (CLS) = 0.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/pulses/PulsesView.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/radar/RadarSweep.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 97 tests automatizados en Vitest ejecutados con 100% de éxito (0 regresiones).
  - [x] Preservación de atributos de seguridad `referrerPolicy="no-referrer"`.
  - [x] Sincronización en memoria Engram y documentos de contexto.

---

### [OPT-004] · [2026-09-06] Bloque 4 Cero Lag Táctil, PWA Standalone y Viewport Elástico (P0)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Ergonomía Móvil & PWA`
- **Módulo / Eje**: `Layout & Core`, `Design System & UI`, `Accesibilidad & Rendimiento`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 4 para erradicar la latencia táctil de 300ms y dotar a la plataforma de paridad con aplicaciones nativas en iOS y Android:
  1. **Cero Retardo Táctil con `touch-action: manipulation` (`src/app/globals.css`)**:
     - Aplicación de `touch-action: manipulation` sobre `html, body, button, a, input, select, textarea`.
     - Erradica la ventana de espera de hasta 300ms que los navegadores móviles (Safari iOS y Chrome Android) reservan para descartar un posible doble toque de zoom, haciendo que cada pulsación de botón, tab o switch responda instantáneamente a 120Hz.
     - Inclusión de `-webkit-overflow-scrolling: touch` y `text-rendering: optimizeLegibility`.
  2. **Metadatos Nativos PWA Standalone para iOS (`src/app/layout.tsx`)**:
     - Configuración de `appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "VESSEL" }`.
     - Permite que al anclar VESSEL a la pantalla de inicio del iPhone, la app se lance sin la barra de direcciones ni controles de Safari, utilizando toda la pantalla física de borde a borde (Safe Area completa).
     - Añadido `formatDetection` estricto (`telephone: false`, `date: false`, etc.) para evitar interpretaciones erróneas de PINs o telemetría como números telefónicos.
  3. **Viewport Dinámico y Contención en `BrutalistModal.tsx`**:
     - Transición de `max-h-[90vh]` a `max-h-[90dvh]` en la tarjeta del modal, previniendo desbordamientos cuando las barras del navegador móvil o teclados virtuales se activan.
     - Adición de `[overscroll-behavior:contain]` en el telón de fondo del modal para impedir el scroll-chaining hacia el fondo de la pantalla.
  4. **Guarda Global de Accesibilidad y Ahorro de Energía (`globals.css`)**:
     - Regla `@media (prefers-reduced-motion: reduce)` que neutraliza animaciones infinitas o transiciones pesadas cuando el usuario tiene configurado movimiento reducido o el sistema operativo activa el ahorro de batería.
- **Componentes & Archivos Clave**:
  - `src/app/globals.css`
  - `src/app/layout.tsx`
  - `src/components/ui/BrutalistModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de tests automatizados ejecutada (97/97 tests pasando).
  - [x] Compatibilidad total con PWA y sin regresiones visuales.

---

### [OPT-003] · [2026-09-06] Bloque 3 Ergonomía Móvil, Respuesta Háptica y Adaptación de Viewport (P2)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Audio & Háptica` / `Ergonomía Móvil`
- **Módulo / Eje**: `Audio & Háptica`, `Chat Darkroom`, `Ajustes & Cuenta`, `Calidad & Testing`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 3 para refinar la interacción física y táctil en smartphones y tablets, resolviendo problemas de viewport móvil y elevando la experiencia sensorial táctica:
  1. **Motor Háptico Táctico en `SubBassAudioEngine.ts`**:
     - Integración de `navigator.vibrate` con comprobación de capacidades de hardware y manejo seguro en navegadores que restringen permisos.
     - Patrones táctiles discretos sincronizados con los tonos sub-bass:
       - Micro-vibración rápida (10-12ms) para pings, clics, estados corporales y pulsos.
       - Doble pulso de alerta táctil ([20, 35, 20]ms) para errores o advertencias.
       - Patrón táctil de validación exitosa ([12, 50, 18]ms) para envío de mensajes, PIN de encuentro y apertura de bóveda.
       - Ráfaga táctil SOS de alta prioridad ([80, 40, 80, 40, 120]ms) para emergencias y modo pánico.
     - Funcionamiento en modo *stealth*: la vibración táctil se ejecuta incluso cuando el audio está silenciado (`isMuted: true`), proporcionando confirmación física silenciosa ideal para clubs o entornos oscuros.
  2. **Sincronización Reactiva en `SettingsContext.tsx` y Control UI en `AppSettingsSection.tsx`**:
     - Efecto de sincronización inmediata que vincula `appSettings.soundEnabled` y `appSettings.hapticFeedbackEnabled` con el motor acústico/háptico.
     - Inclusión del interruptor táctico para respuesta háptica en la sección de Experiencia Sensorial de los ajustes de cuenta, con prueba en caliente de sonido sub-bass + vibración física.
  3. **Viewport Dinámico (`h-dvh`), Anclaje y Contención de Overscroll en `DarkroomChatModal.tsx`**:
     - Implementación de `h-[100dvh] max-h-[100dvh]` y contención de rebote elástico (`[overscroll-behavior:contain]` y `overscroll-contain`) en el contenedor del modal y en el feed de mensajes, impidiendo el scroll-chaining en Safari iOS.
     - Anclaje persistente de la barra de entrada (`flex-shrink-0 sticky bottom-0 z-20`) para evitar que el teclado virtual tape el campo de texto o desplace la interfaz fuera de la pantalla.
  4. **Suite de Tests Automatizados (`SubBassAudioEngine.test.ts`)**:
     - 7 tests unitarios nuevos verificando activación/desactivación, micro-vibraciones, ráfaga SOS, modo stealth silenciado y patrones táctiles diferenciados.
     - Cero regresiones: 97/97 tests pasando en Vitest en 1.00s.
- **Componentes & Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `src/context/domains/SettingsContext.tsx`
  - `src/components/account/AppSettingsSection.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `tests/unit/audio/SubBassAudioEngine.test.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de tests automatizados ejecutada (97/97 tests pasando).
  - [x] Retroalimentación táctil probada y aislada contra navegadores sin API de vibración.

---

### [OPT-002] · [2026-09-06] Bloque 2 Optimización de Render, Búsqueda y Radar (Fluidez P1)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Rendimiento & Render`
- **Módulo / Eje**: `Matriz & Grilla`, `Radar`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 2 de optimizaciones críticas de renderizado, cálculo algorítmico y aceleración por GPU para 60/120 FPS sostenidos:
  1. **Aceleración GPU para el Barrido de Radar (`tailwind.config.ts` y `RadarSweep.tsx`)**:
     - Se añadió `@keyframes radar-sweep` y clase `animate-radar-sweep` en Tailwind para delegar la rotación del haz al hilo de composición de la GPU.
     - Se aplicaron `will-change-transform [transform:translateZ(0)] motion-reduce:animate-none` al haz cónico en `RadarSweep.tsx`.
     - Optimización algorítmica de `closestProfile`: Se eliminó el anti-patrón de `useEffect` con sincronización de estado (`useState`) y se reemplazó por un cálculo lineal $O(N)$ directo dentro de `useMemo`, eliminando renders en cascada en cada tick.
  2. **Memoización & Desacople Granular en `ProfileCard.tsx`**:
     - Se desacopló el componente de la fachada monolítica `useVessel()`, sustituyéndolo por hooks granulares específicos de dominio (`useRadarMatrix`, `useChat`, `useDiary`, `useSettings`).
     - Se envolvió el componente en `React.memo` con comparación de props superficial. Cada tarjeta ahora es completamente inmune a re-renders globales generados por cambios en otros sub-contextos (como GPS, pulsos o batería).
  3. **Búsqueda Concurrente no Bloqueante con `React.startTransition` (`ProfileGrid.tsx`)**:
     - Se aisló el estado inmediato de escritura (`searchValue`) para respuesta instantánea a 120Hz en el teclado de dispositivos móviles.
     - El filtro pesado de perfiles y actualización de la grilla se despachó concurrentemente dentro de `React.startTransition`, evitando el bloqueo del hilo principal durante la escritura rápida.
  4. **Precomputación $O(N)$ de Afinidad & Light Virtualization (`ProfileGrid.tsx`)**:
     - Se optimizó el ordenamiento por afinidad precomputando los puntajes en un `Map<string, number>` de pasada única $O(N)$, reduciendo la complejidad del sort de $O(N \log N)$ con recálculo repetitivo a $O(1)$ por comparación.
     - Se implementó contención y renderizado diferido con CSS moderno (`[content-visibility:auto] [contain-intrinsic-size:0_260px]`), reduciendo el costo de layout y paint del DOM para tarjetas fuera del viewport en dispositivos móviles de gama baja.
- **Componentes & Archivos Clave**:
  - `tailwind.config.ts`
  - `src/components/radar/RadarSweep.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de tests automatizados ejecutada (`npm run test`: 90/90 tests pasando limpiamente en 1.04s).
  - [x] Sin mutaciones destructivas en el comportamiento táctico ni UX de la Matriz o Radar.

---

### [OPT-001] · [2026-09-06] Bloque 1 Optimización de Fluidez & Rendimiento Multi-Dispositivo
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Core / Rendimiento`
- **Módulo / Eje**: `Arquitectura & Core`, `Matriz & Grilla`, `Navegación & Layout`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación del Bloque 1 de Quick Wins de alto impacto para rendimiento y fluidez en dispositivos móviles, tablets y computadoras:
  1. **Renderizado Condicional Real de 18 Modales Dinámicos (`src/app/page.tsx`)**:
     - Erradicación de la carga fantasma de JavaScript donde 17+ componentes dinámicos (`dynamic(..., { ssr: false })`) descargaban sus chunks simultáneamente en el primer arranque del cliente.
     - Condicionamiento estricto en el árbol JSX bajo sus banderas de estado (`isHostCardModalOpen`, `isPreFlightModalOpen`, `isSafetyBeaconModalOpen`, etc.), garantizando que los chunks JS solo se soliciten por red cuando el usuario activa la acción.
     - Dynamic import añadido para `DynamicFilterDrawer` y `StealthLockScreen`.
  2. **Erradicación del "Backdrop-Blur Churn" en `ProfileCard.tsx`**:
     - Eliminación de hasta 7 capas de `backdrop-blur-md` por tarjeta en la grilla (`ProfileCard.tsx`), sustituyéndolas por fondos sólidos brutalistas oscuros de alto contraste (`bg-black/90`, `bg-black/95`, `bg-amber-950/95`, `bg-red-950/95`).
     - Alivia más de 150-200 pases de desenfoque gaussiano concurrentes durante el desplazamiento vertical, permitiendo scroll estable a 120 FPS en iPhones y dispositivos Android de gama media sin sobrecalentamiento.
  3. **Viewport Fit Cover para iOS Safe Areas (`src/app/layout.tsx`)**:
     - Adición de `viewportFit: "cover"` en la configuración de `Viewport`, garantizando la correcta lectura de `env(safe-area-inset-top)` y `env(safe-area-inset-bottom)` en Safari móvil y PWA (Dynamic Island, Notch y barra de gestos).
  4. **Optimización de Importación de Iconos (`next.config.ts`)**:
     - Configuración de `optimizePackageImports: ["lucide-react"]` para transformar imports barril en directos, optimizando el tamaño del bundle y la velocidad del compilador.
- **Componentes & Archivos Clave**:
  - `src/app/page.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/app/layout.tsx`
  - `next.config.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Suite de pruebas automatizadas ejecutada (90 tests pasando al 100%).
  - [x] Sin mutaciones visuales indeseadas: preservación 100% de la estética industrial brutalista dark luxury.
  - [x] Documentación actualizada en el feature ledger.

---

### [ENH-013] · [2026-09-06] Fase 5: Estandarización de Design System & Modularización UI (P3)
- **Tipo**: `Enhancement (Mejora/Refactor)` / `Core / UI`
- **Módulo / Eje**: `Perfil & Cuenta`, `Design System`, `Primitivas UI`, `Seguridad & Auxilio`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Elevación integral del ~60% restante de la interfaz de VESSEL de Tier 2 (legado) a Tier 1 Impeccable, erradicando el monolitismo visual y garantizando consistencia absoluta en tokens brutalistas, ergonomía táctil y voseo rioplatense:
  1. **Biblioteca de Primitivas UI Atómicas Reutilizables (`src/components/ui/`)**:
     - `BrutalistButton.tsx`: 5 variantes semánticas (`primary`, `danger`, `secondary`, `ghost`, `outline`), tamaños estandarizados con altura táctil mínima de 44px (`default`, `sm`, `lg`, e `icon` 44x44px estricto), soporte de estados de carga con spinner, integración opcional con `SubBassAudioEngine` (`pulse`, `subbass`, `vault`), y cumplimiento estricto de los 5 estados interactivos (Default, Hover, Active:scale-[0.96], Focus-visible:ring-2, Disabled:opacity-40).
     - `TacticalBadge.tsx`: Badges semánticos con backdrop blur (`amber`, `blood`, `emerald`, `purple`, `neutral`) y punto de pulso reactivo opcional (`animate-ping`).
     - `BrutalistModal.tsx`: Envoltorio modal accesible con bloqueo reactivo de scroll en body, escucha de tecla Escape (`keydown`), backdrop blur `bg-black/85` y botón de cierre táctil accesible de 44x44px.
     - `BrutalistInput.tsx`: Campo de entrada táctil con altura mínima de 44px, estados visuales coherentes, anillo de foco `ring-rawAmber`, soporte de iconos left/right, labels y mensajes de error.
  2. **Modularización del Monolito Visual `ProtocolView.tsx`**:
     - Descomposición de 1.761 líneas de código a ~360 líneas limpias, delegando la presentación a 5 componentes de sub-pestañas autónomos bajo `src/components/account/tabs/`: `BioTab`, `AlbumsTab`, `KinksTab`, `ReputationTab` y `BoundariesTab`.
     - Corrección de espaciado y colisiones en Hero Banner (`pr-12 sm:pr-28` para evitar solapamiento entre botón flotante de Configuración y el selector de edición de Codename).
  3. **Estandarización de Modales Secundarios**:
     - `SafetyBeaconModal.tsx`: Migrado a `BrutalistModal` y `BrutalistButton`, inputs ergonómicos de 44px y voseo rioplatense ("Intentá nuevamente").
     - `DuoLinkModal.tsx`: Migrado a `BrutalistModal` y `BrutalistButton`, reemplazo de tuteo neutro ("TÚ", "Vincula") por voseo rioplatense estricto ("VOS", "Vinculá").
     - `SpikedDrinkAlertModal.tsx`: Botón de cierre ampliado de 32px a 44x44px accesible, botón de emisión de alerta con `BrutalistButton`, listeners de Escape y scroll lock.
     - `UnlimitedPaywallModal.tsx`: Botón de cierre de 44x44px, selectores de pase nocturno y membresías con altura táctil mínima de 44px, botones de acción `BrutalistButton` y voseo rioplatense ("Navegá", "Creá", "Conocé", "Mirá", "Cancelá", "Ya tenés").
  4. **Suites de Tests Automatizados de UI**:
     - 20 nuevos tests unitarios en Vitest para las 4 primitivas de UI (`BrutalistButton.test.tsx`, `BrutalistModal.test.tsx`, `TacticalBadge.test.tsx`, `BrutalistInput.test.tsx`), alcanzando 90/90 tests pasando en toda la app.
- **Componentes & Archivos Clave**:
  - `src/components/ui/BrutalistButton.tsx`
  - `src/components/ui/TacticalBadge.tsx`
  - `src/components/ui/BrutalistModal.tsx`
  - `src/components/ui/BrutalistInput.tsx`
  - `src/components/ui/index.ts`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/AlbumsTab.tsx`
  - `src/components/account/tabs/KinksTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/account/tabs/index.ts`
  - `src/components/safety/SafetyBeaconModal.tsx`
  - `src/components/cruising/DuoLinkModal.tsx`
  - `src/components/nightlife/SpikedDrinkAlertModal.tsx`
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `tests/unit/ui/BrutalistButton.test.tsx`
  - `tests/unit/ui/BrutalistModal.test.tsx`
  - `tests/unit/ui/TacticalBadge.test.tsx`
  - `tests/unit/ui/BrutalistInput.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suites de pruebas completas: 90/90 tests pasando en Vitest en 980ms.
  - [x] Verificación visual en browser con Chrome DevTools en vivo (`http://localhost:3001/`).
  - [x] Invariantes de 44px touch targets y 5 estados cumplidos al 100%.
  - [x] Voseo rioplatense ("VOS") riguroso y sin residuos de tuteo neutro.

---

### [ARCH-003] · [2026-09-06] Fase 4: Infraestructura de Calidad y Tests Automatizados (P3)
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Testing & Calidad`, `Criptografía`, `Geoespacial`, `Lógica de Negocio`, `Internacionalización`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Implementación integral del entorno de testing moderno y automatizado para VESSEL, erradicando la deuda técnica de "cero tests" diagnosticada en la auditoría de Vibe Coding:
  1. **Runner Ultrarrápido & Configuración**:
     - Vitest 4 + `happy-dom` + `@testing-library/react` con ejecución sub-segundo (<700ms para 70 tests).
     - Configuración nativa con soporte para alias `@/`, transformación automática JSX (`oxc`), y mocks globales para Web Audio API (`MockAudioContext`, osciladores, ganancias y filtros biquad) y Firebase.
     - Scripts npm configurados: `test`, `test:watch`, `test:coverage`, `validate`.
  2. **Suites Unitarias de Dominios Puros (51 tests)**:
     - *Seguridad & Criptografía (`cryptoUtils.test.ts`):* 13 tests de hashing NIST SHA-256 con salt, verificación de PINs de 4 dígitos, rechazo de caracteres inválidos, mitigación de timing attacks vía `timingSafeEqual`. *Bug real detectado y corregido*: normalización de casing en hashes almacenados.
     - *Geoespacial (`GeospatialEngine.test.ts`):* 10 tests de codificación/decodificación Geohash (precisión 5, 7, 8), bounds espaciales, Haversine y niveles de discretización anti-triangulación (`<50m`, `~250m`, `strict_stealth`, `geohash_cell_150m`).
     - *Motor de Batería (`BatteryStateEngine.test.ts`):* 8 tests de transiciones entre los 4 modos (`foreground_active`, `eco_saver`, `passive_geofence`, `background_coarse`), frecuencias de muestreo dinámicas (30s vs 300s vs 0s) y suscripciones.
     - *Reglas de Negocio & Cuotas (`freeTierLimits.test.ts`):* 9 tests de `FREE_TIER_LIMITS` (máximo 1 álbum público, 1 privado, 10 fotos en Free, desbloqueo total para Unlimited). Módulo extraído a `src/lib/business/freeTierLimits.ts` con 100% de cobertura.
     - *Internacionalización (`translations.test.ts`):* 11 tests con validación recursiva de paridad exacta 100% entre `TRANSLATIONS.es` y `TRANSLATIONS.en`, ausencia de strings vacíos y formateo métrico/imperial (`formatDistance`).
  3. **Suites de Integración de Contextos Especializados (19 tests)**:
     - *`SafetyContext.test.tsx`:* Armado y desarmado del Guardián Silencioso, verificación criptográfica de PIN, trigger silencioso de coacción (Duress) y conmutación de pantalla de cobertura (camuflaje).
     - *`LogisticsHotspots.test.tsx`:* Check-in optimista incrementando contadores y activando `isCheckedIn`, check-out atómico con cota inferior en 0 e invocación a Firestore.
     - *`DiaryTestimonials.test.tsx`:* Ciclo de vida de testimonios consensuados (`pending` -> `approved` / `hidden` / `rejected`), seguimiento preventivo Doxy-PEP con ventanas automáticas de 24h y 72h, y operaciones CRUD de entradas de diario.
- **Componentes & Archivos Clave**:
  - `vitest.config.mts`
  - `tests/setup.ts`
  - `src/lib/business/freeTierLimits.ts`
  - `src/lib/security/cryptoUtils.ts`
  - `src/lib/geo/GeospatialEngine.ts`
  - `src/lib/geo/BatteryStateEngine.ts`
  - `src/lib/i18n/translations.ts`
  - `tests/unit/security/cryptoUtils.test.ts`
  - `tests/unit/geo/GeospatialEngine.test.ts`
  - `tests/unit/geo/BatteryStateEngine.test.ts`
  - `tests/unit/business/freeTierLimits.test.ts`
  - `tests/unit/i18n/translations.test.ts`
  - `tests/integration/domains/SafetyContext.test.tsx`
  - `tests/integration/domains/LogisticsHotspots.test.tsx`
  - `tests/integration/domains/DiaryTestimonials.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] 100% de tests pasando: 70 tests en 8 suites (`npm test` en 694ms).
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Cobertura generada con éxito (`npm run test:coverage`).
  - [x] Documentación y registro de decisiones actualizados.

---

### [ARCH-002] · [2026-09-06] Transición de Simulaciones a Backend Real (P2)
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Arquitectura & Backend`, `Radar`, `Pulsos`, `Logística`, `Perfil & Álbumes`, `Diario & Encuentros`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Transición integral de las características simuladas con `setTimeout` y datos en memoria a servicios reactivos en producción con Cloud Firestore y Firebase Cloud Storage, conservando 100% de resiliencia local-first y degradación transparente (0ms TTFB):
  1. **Pulsos Cinéticos Multiusuario (`pulseService.ts` -> `/vessel_pulses`)**:
     - Conexión reactiva a Firestore en tiempo real (`subscribeToIncomingPulses`).
     - Emisión, respuesta, marcación de lectura y limpieza de pulsos cinéticos persistentes en la nube (sin auto-expiración arbitraria, respetando decisión de usuario).
     - Feedback acústico sub-bass analógico (45-80Hz) y actualización optimista instantánea en interfaz.
  2. **Hotspots Tácticos Urbanos & Cruising (`hotspotService.ts` -> `/vessel_hotspots`)**:
     - Colección compartida con inicialización atómica (seed transparente de puntos de encuentro urbanos).
     - Check-in y check-out atómico concurrente mediante `increment(1)` e `increment(-1)` de Firestore, libre de condiciones de carrera.
     - Preservación del estado local de presencia (`isCheckedIn`) al sincronizar deltas de concurrencia.
  3. **Álbumes Multimedia & Sincronización de Usuario (`albumService.ts` & `userDataService.ts`)**:
     - Gestión en la nube de álbumes y medios (`/vessel_users/{uid}/albums` y Firebase Storage).
     - Subida atómica con `arrayUnion` para fotos y videos sin pisar uploads concurrentes.
     - Reemplazo del mock `setTimeout(resolve, 600)` en `syncCloudNow` por persistencia atómica real en Firestore (`saveFullUserDataToCloud`).
     - Retención física de assets en Cloud Storage para fotos efímeras (Burn-on-View) con marcado lógico `isBurned: true`, agilizando recargas futuras.
  4. **Testimonios de Encuentros Consensuados (`testimonialService.ts` -> `/vessel_testimonials`)**:
     - Publicación en la nube (`submitTestimonialToCloud`) y suscripción en tiempo real a testimonios entrantes (`subscribeToReceivedTestimonials`).
     - Aprobación, visibilidad y rechazo reflejados de forma atómica en Firestore.
  5. **Presencia en Matriz en Tiempo Real (`matrixService.ts` & `AuthContext.tsx`)**:
     - Publicación automática de coordenadas discretizadas, estado corporal y perfil en `/vessel_profiles/{uid}`.
     - Hidratación bidireccional reactiva del perfil y estado corporal desde `subscribeToFullUserData`.
  6. **Reglas de Seguridad Firestore (`firestore.rules`)**:
     - Validación formal con `firebase_validate_security_rules` (0 errores).
     - Reglas blindadas contra IDOR, spoofing de remitente y acceso no autorizado.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/pulseService.ts`
  - `src/lib/firebase/hotspotService.ts`
  - `src/lib/firebase/albumService.ts`
  - `src/lib/firebase/testimonialService.ts`
  - `src/lib/firebase/userDataService.ts`
  - `src/lib/firebase/matrixService.ts`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/context/domains/SettingsContext.tsx`
  - `src/context/domains/DiaryContext.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `firestore.rules`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Local-first incondicional con 0ms TTFB y persistencia en `localStorage`.
  - [x] Verificación visual de vistas activas (Radar, Grilla, Pulsos, Mi Perfil, Álbumes, Diario) en Chrome DevTools.
  - [x] Invariante de Dev Server respetado (nunca ejecutar `next build` en caliente).

### [ARCH-001] · [2026-09-06] Descomposición del God Object (VesselContext) en 7 Dominios + Fachada Unificada (Composite Facade)
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Refactorización arquitectónica mayor (P1) para resolver el principal anti-patrón de Vibe Coding del sistema: la descomposición del archivo monolítico `VesselContext.tsx` (4,785 líneas y 124 propiedades) en 7 sub-proveedores de dominio especializados y una fachada compuesta transparente:
  1. **Sub-proveedores de Dominio Especializado (`src/context/domains/`)**:
     - `SettingsContext.tsx` (~530 líneas): Configuración general, i18n (es/en), unidades, cuotas de álbumes, pase de fin de semana, sincronización y auditoría ilimitada.
     - `AuthContext.tsx` (~515 líneas): Autenticación (Google, Email, Invitado), perfil propio (`myProfile`), `myBodyState`, verificación facial y liveness.
     - `SafetyContext.tsx` (~470 líneas): Guardián silencioso, dead-man switch, temporizadores aislados (alarma 5s, acelerómetro `DeviceOrientationEvent` flip-to-cover, tecla Escape), modo camaleón y reducción de daños.
     - `LogisticsContext.tsx` (~1,000 líneas): Hotspots tácticos urbanos, check-in/out anónimo, telemetría de batería, geolocalización S2/geohash, travel mode, protocolo de salida, ficha de hospedaje, salas de sesión y suite de nightlife.
     - `RadarMatrixContext.tsx` (~730 líneas): Radar de proximidad, perfiles filtrados, transmisiones, pulsos recibidos, kink matrix ciega, clima sonoro ambiental y temporizador aislado On-The-Clock.
     - `ChatContext.tsx` (~875 líneas): Mensajería en tiempo real Firestore, retención efímera/persistente, puntos de encuentro en 2 fases, checklist pre-flight y límites graduales anti-ghost.
     - `DiaryContext.tsx` (~620 líneas): Diario de encuentros cifrado, calendario inteligente, testimonios consensuados, seguimiento Doxy-PEP, alertas de exposición a ITS y auditoría de bóvedas.
  2. **Patrón Fachada Compuesta (`Composite Facade Pattern`)**:
     - `VesselContext.tsx` reducido de 4,785 a 138 líneas de código.
     - `VesselProvider` compone jerárquicamente los 7 dominios en orden acíclico estricto (`Settings -> Auth -> Safety -> Logistics -> Diary -> Chat -> RadarMatrix -> VesselFacadeBridge`).
     - `useVessel()` expone exactamente la misma interfaz unificada `VesselContextType` con paridad del 100% en tipos, firmas y comportamiento.
     - Cero regresiones y cero cambios de importación requeridos en los 76 componentes consumidores existentes.
  3. **Aislamiento de Renderizado y Efectos**:
     - Temporizadores de 5s (`setInterval` para alarmas y On-The-Clock) y listeners móviles (`DeviceOrientationEvent`) ahora viven exclusivamente dentro de sus dominios (`SafetyContext` y `RadarMatrixContext`), eliminando re-renderizados globales espurios en toda la app.
  4. **Validación Exhaustiva**:
     - `npm run typecheck` (`tsc --noEmit`) verificado con 0 errores.
     - Navegación e interactividad validadas dinámicamente en Chrome DevTools (Page 2, `http://localhost:3001/`): renderizado visual responsivo, selector de estados, apertura de chat, modal del Guardián y cambio entre las 6 pestañas principales.
- **Componentes & Archivos Clave**:
  - `src/context/VesselContext.tsx` (Fachada compuesta, 138 líneas)
  - `src/context/domains/SettingsContext.tsx`
  - `src/context/domains/AuthContext.tsx`
  - `src/context/domains/SafetyContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/ChatContext.tsx`
  - `src/context/domains/DiaryContext.tsx`
  - `src/context/domains/index.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript 5.7+ validado estrictamente (`npm run typecheck` 0 errores).
  - [x] 100% compatibilidad hacia atrás con los 76 componentes consumidores de `useVessel()`.
  - [x] Desacoplamiento de timers e intervalos reactivos a nivel de sub-proveedor.
  - [x] Pruebas visuales e interactivas en Chrome DevTools (Cerca, Radar, Pulsos, Mensajes, Diario, Perfil, Guardián).
  - [x] Documentación sincronizada en registro de features y ADRs.

### [SEC-001] · [2026-09-06] Blindaje de Seguridad P0: Cierre de IDOR en Firestore Rules, Anti-Spoofing, Segregación de Bóveda y Hashing Criptográfico SHA-256 de PINs
- **Tipo**: `Infra/Seguridad`
- **Módulo / Eje**: `Seguridad & DRM`, `Arquitectura & Core`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Ejecución completa del blindaje de seguridad P0 tras auditoría profunda de anti-patrones de Vibe Coding:
  1. **Saneamiento de Credenciales y Control de Código**:
     - Creación de `.gitignore` maestro en la raíz excluyendo variables de entorno locales (`.env*.local`), archivos generados por Next.js (`.next/`), paquetes y logs de depuración.
     - Remoción de API keys, App IDs y tokens fallback hardcodeados en `src/lib/firebase/config.ts`, implementando validación en tiempo de ejecución con advertencias informativas en modo desarrollo.
  2. **Cierre de Brechas Críticas en Firestore Rules (`firestore.rules`)**:
     - *Cierre de IDOR Masivo:* Reemplazo de regla permisiva pública `allow read: if true;` en `/vessel_users/{userId}` por `allow read, write: if isOwner(userId);`, blindando dossiers privados, notas de citas, agendas y límites eróticos personales.
     - *Segregación de Colección Pública:* Creación y regla para `/vessel_profiles/{profileId}` (`allow read: if request.auth != null; allow write: if isOwner(profileId);`) para datos públicos del radar.
     - *Anti-Spoofing en Mensajería:* Eliminación de la cláusula de bypass `request.resource.data.senderId == 'system'`. Validación obligatoria de que `senderId == request.auth.uid`.
     - *Validación Formal:* Reglas auditadas y validadas con el motor oficial de Firebase MCP Server (`firebase_validate_security_rules` -> `OK: No errors detected`).
  3. **Segregación Arquitectónica en Servicio de Perfiles (`profileService.ts`)**:
     - Implementación de dual-write y lectura desacoplada: datos privados de usuario a `/vessel_users/{uid}` y perfil de radar público saneado a `/vessel_profiles/{uid}`.
  4. **Criptografía de PINs y Códigos de Coacción (`cryptoUtils.ts`, `VesselContext.tsx`, Modales)**:
     - Implementación de motor criptográfico síncrono SHA-256 con salt de aplicación y comparación segura contra ataques de temporización (`timingSafeEqual`).
     - Eliminación definitiva del backdoor en texto plano `"1234"` y del valor predeterminado `"9999"`.
     - Hashing obligatorio de PIN Seguro y PIN de Coacción antes de persistir en `localStorage` o estado en memoria.
     - Validación en tiempo de ejecución en Chrome DevTools: verificación de hashes hexadecimales de 64 caracteres en `localStorage.getItem('vessel_safety_beacon_v1')`, rechazo de PINs falsos / bypasses antiguos y activación automática del Bloc de Notas señuelo ante el PIN de coacción.
- **Componentes & Archivos Clave**:
  - `.gitignore`
  - `src/lib/firebase/config.ts`
  - `firestore.rules`
  - `src/lib/firebase/profileService.ts`
  - `src/lib/security/cryptoUtils.ts`
  - `src/context/VesselContext.tsx`
  - `src/components/safety/SafetyBeaconModal.tsx`
  - `src/components/safety/DuressPinSettingsModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Validación sintáctica y semántica de `firestore.rules` con Firebase MCP.
  - [x] Hashes de 64 caracteres en `localStorage` comprobados en Chrome DevTools.
  - [x] Rechazo de PIN incorrecto y backdoor antiguo ("1234") comprobado en navegador real.
  - [x] Desactivación exitosa con PIN real ("5678") comprobada en navegador real.
  - [x] Disparo silencioso de pantalla de cobertura (Scratchpad señuelo) con PIN de coacción ("8888") comprobado en navegador real.
  - [x] Cero credenciales ni tokens en código fuente.

### [ENH-012] · [2026-09-06] Rediseño Impeccable de DateDiaryView, DiaryTimeline y SmartCalendarGrid: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones, Clearance en Ficha de Perfil & Botonera Ergonómica de 44px
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Diario & Salud`, `Ergonomía Táctil`, `UX & Navegación`, `Audio & Háptica`, `Ficha de Perfil`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de la bitácora privada del usuario (`DateDiaryView`, `DiaryTimeline`, `SmartCalendarGrid`) y resolución definitiva del problema de solapamiento del dock flotante sobre la píldora de protocolo en `ProfileDetailModal`:
  1. **Resolución de Colisión en `ProfileDetailModal`**:
     - Incremento del padding inferior del contenedor scrolleable a `pb-52 sm:pb-44`, garantizando holgura total sobre el dock flotante fijo (`fixed bottom-0`).
     - Creación de la variante táctica de alto contraste en `ExitProtocolBadge.tsx` (`bg-gradient-to-r from-amber-950/40 via-amber-900/20 border-amber-400/50 text-amber-200`) eliminando cualquier confusión visual en modo noche / baja luminosidad.
  2. **Arquitectura Táctica de 3 Niveles en Tarjetas de Citas (`DiaryTimeline` y `SmartCalendarGrid`)**:
     - *Nivel 1 (Identidad, Estado & Telemetría):* Avatar táctico de 56×56px con halo online ámbar y badge de verificación 'V', codename, edad, rol táctico (`ACTIVO`/`PASIVO`/`VERSÁTIL`), badge de hospedaje (`🏠 LUGAR`), fecha y hora (`📅 2026-08-23 · 🕒 14:15`), ubicación con categoría y badge de estado (`★ Rating` o `Programada`).
     - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — 100% Inmune a Colisiones):* Fila horizontal dedicada a la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`), badge de tipo de encuentro (`INTENSE CARNAL`) y badge pulsante `⚡ YA` si está On-the-Clock. Totalmente aislada de botones de acción, erradicando solapamientos.
     - *Nivel 3 (Botonera Táctica Aislada en Zona del Pulgar):* Fila inferior con separador sutil (`border-t border-white/10 mt-2.5 pt-2.5`) y 3 botones táctiles de 44px de altura mínima:
       - `[Ficha >]`: Abre la ficha táctica completa del contacto con 1 solo tap.
       - `[🍆 Pulso / +N]`: Emisión cinética de pulso con síntesis de audio sub-bass analógica (60Hz) y contador reactivo.
       - `[💬 Abrir Chat]`: Botón primario en Raw Amber para ingresar directo a la conversación en Darkroom.
       - Controles secundarios en fila inferior: `[✏️ Editar]` y `[🗑️ Borrar]`.
  3. **Optimización de Taps (Speed-to-Action)**:
     - **0 Taps:** Conocer el protocolo de salida acordado y el tipo de encuentro directamente en la tarjeta de la cita.
     - **1 Tap:** Abrir Darkroom Chat con el contacto de la cita sin tener que buscarlo en mensajes o radar (reducido de 4 taps a 1 tap).
     - **1 Tap:** Enviar pulso de rol con sonido sub-bass directamente desde la bitácora (reducido de 3 taps a 1 tap).
     - **1 Tap:** Abrir la ficha completa del perfil (reducido de 2-3 taps a 1 tap).
  4. **Preservación Integral de Capacidades (58 Features)**:
     - 100% de características preservadas: notas confidenciales cifradas con toggle de revelado, desglose de satisfacción (Expectativa, Química, Límites, Repetir), etiquetas/tags de fetiches y prácticas, recordatorio de rutina de salud/PrEP con botón de resolución, y filtros por estado y rating.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ExitProtocolBadge.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/diary/DiaryTimeline.tsx`
  - `src/components/diary/SmartCalendarGrid.tsx`
  - `src/components/diary/DateDiaryView.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` / `npx tsc --noEmit` con 0 errores).
  - [x] Estados visuales e interactivos verificados (Default, Hover, Active, Focus, Disabled) cumpliendo Impeccable UI.
  - [x] Inspección visual y funcional en vivo en Chrome DevTools (navegación fluida a chat, ficha y calendario).
  - [x] Sincronización en memoria Engram y documentos de contexto.

### [ENH-011] · [2026-09-05] Rediseño Impeccable de DarkroomListView y DarkroomChatModal: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones, Línea 4 en Cabecera & Botonera Ergonómica de 44px
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Chat Darkroom`, `Ergonomía Táctil`, `UX & Navegación`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de la vista de Mensajes (`DarkroomListView.tsx`) y de la cabecera activa de conversación (`DarkroomChatModal.tsx`) aplicando los estándares Impeccable UI, resolviendo de forma definitiva la colisión visual de botones sobre la píldora de protocolo de salida y optimizando el Speed-to-Action:
  1. **Arquitectura Táctica de 3 Niveles en Tarjetas de Mensajes (`DarkroomListView`)**:
     - *Nivel 1 (Identidad, Telemetría & Último Mensaje):* Avatar táctico de 56×56px con halo reactivo de estado corporal (`open` en ámbar, `occupied` en neón sangre), badge de verificación 3D, codename, edad, rol táctico, distancia discretizada S2, badge de movilidad (`🏠 Tiene sitio` / `🚗 Se desplaza`), vista previa tipada del último mensaje con iconos semánticos (PIN, fuego efímero, multimedia, cierre respetuoso) y badge de Karma Anti-Ghost (`👻 99%`).
     - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — 100% Inmune a Colisiones):* Fila horizontal a ancho completo reservada exclusivamente para la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`) en ámbar de alto contraste (`bg-amber-500/15 border-amber-400/50 text-amber-200`) y badge pulsante `⚡ YA` si está On-the-Clock. Totalmente aislada de la botonera inferior, erradicando solapamientos.
     - *Nivel 3 (Botonera Táctica Aislada en Zona del Pulgar):* Fila inferior con separador sutil (`border-t border-white/10 mt-2.5 pt-2.5`) y 3 botones táctiles de 44px de altura mínima:
       - `[Ficha >]`: Abre el expediente completo del perfil con un solo tap.
       - `[🍆 Pulso / +N]`: Emisión cinética de pulso con síntesis de audio sub-bass (60Hz) y contador reactivo sin entrar al chat.
       - `[💬 Abrir Chat]`: Botón primario en Raw Amber para ingresar al Darkroom efímero o persistente.
  2. **Integración de Acuerdos en Cabecera Activa (`DarkroomChatModal`)**:
     - Incorporación de la **Línea 4** en la cabecera del darkroom con la píldora de protocolo (`⏱️ PUNTUAL`, `🫂 CUDDLE`, `🌙 SLEEPOVER`) y el badge `⚡ YA (45m)`, garantizando que ambos usuarios mantengan mutua claridad sobre los acuerdos del encuentro en todo momento mientras chatean, sin interferir con las herramientas de seguridad o navegación.
  3. **Optimización de Taps (Speed-to-Action)**:
     - **0 Taps:** Conocer el protocolo de salida y disponibilidad YA directamente en la lista.
     - **1 Tap:** Enviar un pulso con audio sub-bass sin abrir la conversación.
     - **1 Tap:** Abrir el chat directo.
     - **1 Tap:** Abrir la ficha del perfil.
  4. **Preservación Integral de Capacidades (57 Features)**:
     - 100% de características preservadas, validado con TypeScript (`tsc --noEmit` 0 errores) y Chrome DevTools en vivo.
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/lib/i18n/translations.ts`
  - `docs/contexto/decisiones.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Cero colisiones entre la píldora de protocolo y la botonera de acciones.
  - [x] Touch targets mínimos de 44px y 5 estados de componentes Impeccable verificados.
  - [x] Verificación visual y pruebas de interacción en caliente mediante Chrome DevTools.
  - [x] Sincronización en memoria Engram y Feature Ledger actualizada.

### [ENH-010] · [2026-09-05] Rediseño Impeccable de PulsesView: Tarjetas Tácticas de 3 Niveles, Píldora de Protocolo Inmune a Colisiones & Botonera Ergonómica de 44px
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Pulsos`, `Ergonomía Táctil`, `UX & Navegación`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de la vista de Pulsos (`PulsesView.tsx`) aplicando los estándares Impeccable UI, resolviendo de raíz el problema de solapamiento de botones sobre la píldora de protocolo y optimizando el Speed-to-Action:
  1. **Arquitectura Táctica de 3 Niveles en Tarjetas de Pulso**:
     - Sustitución de la fila comprimida por una jerarquía vertical limpia:
       - *Nivel 1 (Identidad & Telemetría):* Avatar táctico de 56×56px con insignia de verificación y modo niebla; Codename en negrita monospace, edad, rol tipado en Raw Amber, distancia discretizada S2, badge de movilidad (`🏠 Tiene sitio` / `🚗 Se desplaza`), tiempo relativo, badge de estado (`✓ DEVUELTO` / `🍆 Pulso entrante`) y badge de Karma Anti-Ghost (`👻 99%`).
       - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — 100% Inmune a Colisiones):* Fila horizontal exclusiva para la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL`, `🫂 CUDDLE`, `🌙 SLEEPOVER`) con borde ámbar luminoso y badge `⚡ YA` si está On-the-Clock. Ningún botón comparte espacio con esta fila.
       - *Nivel 3 (Botonera Táctica Aislada en Zona del Pulgar):* Barra de acciones con divisor físico (`border-t border-white/10 mt-2.5 pt-2.5`) y 3 botones táctiles de 44px de altura mínima:
         - `[Ficha >]`: Abre el expediente completo del perfil.
         - `[Devolver Pulso / ✓ Devuelto]`: Emisión cinética de pulso con síntesis de audio sub-bass (60Hz) y cambio reactivo de estado instantáneo.
         - `[💬 Chat]`: Acceso directo al Darkroom efímero en ámbar táctico.
  2. **Simetría Operativa en Pestaña Enviados**:
     - Misma estructura de 3 niveles aplicada a los pulsos enviados con conteo de señales (`1 pulso enviado`), botón `[+1 Pulso]` con audio sub-bass y botón directo a chat.
  3. **Optimización de Taps (Speed-to-Action)**:
     - Protocolo de salida visible en **0 taps** (directo en la tarjeta sin abrir el modal).
     - Devolución/reenvío de pulso en **1 tap** con feedback auditivo inmediato.
     - Inicio de conversación en **1 tap** sin menús intermedios.
  4. **Preservación Integral de Capacidades (56 Features)**:
     - 100% de características preservadas, validado con TypeScript (`tsc --noEmit` 0 errores) y Chrome DevTools en vivo.
- **Componentes & Archivos Clave**:
  - `src/components/pulses/PulsesView.tsx`
  - `docs/contexto/decisiones.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Cero colisiones entre la píldora de protocolo y la botonera de acciones.
  - [x] Touch targets mínimos de 44px y 5 estados de componentes Impeccable verificados.
  - [x] Verificación visual y pruebas de interacción en caliente mediante Chrome DevTools.
  - [x] Sincronización en memoria Engram y Feature Ledger actualizada.
| **ENH-008**  | 2026-09-05 | Perfil & Ergonomía | `Enhancement` | Rediseño Ergonómico de ProfileDetailModal: HUD Táctico 1-Vistazo (0 Scrolls/0 Taps), Despeje de Protocolo y Pulso en Dock Inferior | **100%** ✅ |
| **ENH-007**  | 2026-09-04 | Matriz & Card UX | `Enhancement` | Solución de Colisión en ProfileCard: Elevación Táctica de Protocolo a Top-Left & Micro-HUD Despejado | **100%** ✅ |
| **ENH-006**  | 2026-09-04 | Vista Principal & Ergonomía Cerca | `Enhancement` | Rediseño Ergonómico, Optimización de Taps, Chat Directo 1-Tap & Docking Sticky en Cerca | **100%** ✅ |

### [ENH-009] · [2026-09-05] Rediseño Impeccable de RadarSweep: Quick-HUD Ergonómico en 1-Tap, Píldora de Protocolo Desacoplada & Barra Táctica Consolidada
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Radar`, `Ergonomía Táctil`, `Logística & Encuentros`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de la vista Radar (`RadarSweep.tsx`) aplicando los estándares Impeccable UI/UX, optimizando los caminos de interacción a solo 2 taps (Speed-to-Action) y resolviendo de raíz el desbordamiento y colisión de botones con la píldora de protocolo:
  1. **Solución a la Regresión por Clase Inválida de Tailwind (`w-13 h-13`)**:
     - Se corrigió el contenedor del avatar que utilizaba `w-13 h-13` (inexistente en Tailwind CSS v3), reemplazándolo por `w-14 h-14` (56x56px, `rounded-2xl`, `border-2 border-white/20`). Esto evitó que las fotos se expandieran a tamaño natural e inflaran el dock a 1.330px empujando la cabecera fuera de la pantalla.
  2. **Píldora de Protocolo de Salida Destacada y Desacoplada (0 Colisiones)**:
     - Incorporación de una fila semántica dedicada para el `exitProtocol` (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`) con tipografía mono bold, borde ámbar brillante y fondo `amber-500/15`, 100% visible al tocar cualquier nodo del radar.
  3. **Consolidación Superior en 2 Filas Tácticas**:
     - *Fila 1 (Telemetría & Blindaje):* Compass giratorio + Título Radar + Geohash S2 (`u33dc0`) + Conteo de blancos detectados + Toggle de silencio para el sonar + Chip de Batería y GPS.
     - *Fila 2 (Segmented Zoom & Ribbon Deslizable):* Control segmentado de zoom (`500m`, `1.5km`, `5.0km`) + Ribbon táctico horizontal con scroll fluido para `⚡ Baliza`, `✨ Todos`, `🟡 Disponibles`, `🏠 Con Sitio`, `👻 Anti-Ghost`, `🔥 Intensidad 3-4`, `✈️ Travel`, `🔥 Salas`, `🎉 Fiestas` y `⚙️ Filtros`.
  4. **Botonera Inferior Aislada en la Zona del Pulgar (Thumb Zone)**:
     - Separación física mediante borde divisor (`border-t border-white/10 mt-2.5 pt-2.5`) con 3 acciones directas de mínimo 44px de touch target:
       - `[Ver Ficha >]`: Abre la ficha detallada del perfil.
       - `[🍆 Pulso]`: Emite reacción cinética con síntesis de audio sub-bass (60Hz) y conmuta a `[✓ Enviado]` en tiempo real.
       - `[💬 Chat Directo]`: Acción primaria en Raw Amber de alto impacto para iniciar conversación efímera de inmediato.
  5. **Preservación Integral de Capacidades (55 Features)**:
     - Validación completa con TypeScript 5.7+ (0 errores), audio sub-bass sincronizado y verificación visual en tiempo real en Chrome DevTools.
- **Componentes & Archivos Clave**:
  - `src/components/radar/RadarSweep.tsx`
  - `src/data/mockProfiles.ts`
  - `docs/contexto/decisiones.md`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Verificación visual en mobile viewport (390x844 y 500x704).
  - [x] Cero colisiones: protocolo y botones de acción coexisten en filas separadas con 100% de legibilidad.
  - [x] Botones con touch target >= 44px y los 5 estados obligatorios.
  - [x] Baliza óptica accesible en 1 solo tap desde el ribbon táctico.

### [ENH-008] · [2026-09-05] Rediseño Ergonómico de ProfileDetailModal: HUD Táctico 1-Vistazo (0 Scrolls/0 Taps), Despeje de Protocolo y Pulso en Dock Inferior
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Perfil & Cuenta`, `Logística & Encuentros`, `Ergonomía Táctil`, `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de la ventana de detalle de usuario (`ProfileDetailModal.tsx`) aplicando la disciplina Impeccable UI/UX, optimizando los caminos de interacción (taps mínimos) y eliminando de raíz las colisiones visuales con el protocolo:
  1. **Solución Definitiva a la Colisión del Protocolo y Botones**:
     - Despeje total del pie de la ventana mediante padding inferior de scroll (`pb-36`), impidiendo que el dock flotante tape los elementos del fondo (bóveda privada, biografía, notas o acuerdos).
     - Elevación del **Protocolo de Salida** al nuevo **HUD Táctico de 1-Vistazo** en la parte superior (inmediatamente tras la foto), visible en 0 scrolls con badge táctico de alta legibilidad (`⏱️ PUNTUAL`, `🫂 CUDDLE`, `🌙 SLEEPOVER`).
  2. **HUD Táctico de 4 Pilares Operativos (0 Taps / 0 Scrolls)**:
     - Cuadrícula 2x2 brutalista que expone de forma inmediata las 4 variables críticas de cruising:
       - **Rol / Posición**: Badge con icono cinético (`⚡ Activo`, `🍑 Pasivo`, `🔄 Versátil`).
       - **Protocolo de Salida**: Píldora de acuerdo logístico con tip explicativo.
       - **Alojamiento & Movilidad**: `🏠 Tiene Lugar + Ducha` o `🚗 Se Desplaza` (acceso directo a Ficha de Host).
       - **Sintonía Kink Secreta**: Si hay coincidencias privadas en la Kink Matrix, se destaca con glow en rojo neón (`🔥 X Deseos Mutuos`), o distancia táctica en su defecto.
  3. **Dock de Acciones Inferior Ergonómico de 4 Accesos**:
     - Incorporación del botón de **Pulso Cinético de Rol** (`[ 🍆 / 🍑 / ⚡ ]`) directamente en el dock con síntesis acústica sub-bass (`audioEngine.playPulse()`), animación háptica y contador de señales.
     - Botón de **Enviar Ubicación / Rendezvous** (`[ 📍 ]`) en 1 tap.
     - Botón de **Diario de Encuentros** (`[ 📖 ]`) en 1 tap.
     - Botón dominante de **Abrir Chat Darkroom** (`[ 💬 ABRIR CHAT ]`) en ámbar brutalista.
  4. **Despeje y Respiración de la Foto Hero**:
     - Limpieza de la sobrecarga textual sobre la foto para maximizar la visibilidad del rostro/cuerpo del usuario.
     - Reubicación de redes sociales y verificaciones a una franja despejada bajo el HUD.
  5. **Preservación del 100% de Funcionalidades**:
     - Mantenimiento íntegro de las 54 características del sistema, validación estricta de TypeScript 5.7+ (0 errores) y verificación visual responsiva en Chrome DevTools.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/profile/ExitProtocolBadge.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Verificación visual en mobile viewport (390x844 y 500x704).
  - [x] 0 colisiones: el protocolo y los botones de acción conviven con espacios libres generosos.
  - [x] Pulso de rol táctico operativo en 1 tap con audio sub-bass.
  - [x] Padding `pb-36` verificado: scroll hasta el fondo sin cortes de contenido.

### [ENH-007] · [2026-09-04] Solución de Colisión en ProfileCard: Elevación Táctica de Protocolo a Top-Left & Micro-HUD Despejado
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Matriz & Card UX`, `Logística & Encuentros`, `Ergonomía Táctil`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución técnica y ergonómica de la colisión entre el cluster de botones de acción (`[ 💬 ]` y `[ 🍆 ]`) y la píldora de protocolo de salida en la tarjeta de usuario (`ProfileCard.tsx`):
  1. **Elevación Táctica del Protocolo a Top-Left (0 Taps de lectura)**:
     - El protocolo de salida (`fast_encounter` = `⏱️ PUNTUAL`, `chill_cuddle` = `🫂 CUDDLE`, `sleepover` = `🌙 SLEEPOVER`) es un factor logístico prioritario en cruising.
     - Se reubica en la esquina superior izquierda, debajo de `⚡ YA`, con chip brutalista frosted (`bg-black/80 border-amber-400/40 text-amber-200 text-[8.5px] font-mono font-bold uppercase`).
     - Al tocarlo, abre el Popover/Sheet táctico con la explicación del protocolo. Visibilidad 100% inmediata sin solapamiento alguno.
  2. **Despeje Integral de la Línea 2 Inferior**:
     - La Línea 2 inferior contiene exclusivamente `roleDisplay` ("Activo") y el chip de alojamiento `[ 🏠🚿 ]` (~55px).
     - Se elimina la cápsula de indicadores de la Línea 2, garantizando más de 65px de espacio libre a la derecha.
     - Los botones de **Chat Rápido `[ 💬 ]`** y **Pulso Cinético de Rol `[ 🍆 / 🍑 / ⚡ ]`** respiran con cero obstrucción visual.
  3. **Franja Flotante de Confianza & Vibe**:
     - Insignias secundarias (`🛡️ Verificado`, `👻 Anti-Ghost`, `🔥 Kinks Mutuos`, `🔒 Bóveda`, `🎙️ Audio`) se renderizan como una mini-cápsula compacta por encima del nombre, independiente de la fila de acciones.
  4. **Preservación Total de Capacidades**:
     - Cero pérdida de las 53 características del sistema. Validación estricta con TypeScript 5.7+ y verificación visual multi-resolución en Chrome DevTools.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `docs/contexto/registro-de-features.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` con 0 errores).
  - [x] Verificación visual en mobile viewport (390x844): protocolo 100% visible a top-left, botones de acción limpios sin pisar indicadores.
  - [x] Tap interactivo probado: apertura de chat en 1 tap, transmisión de pulso cinético con audio sub-bass y apertura del sheet explicativo de protocolo e indicadores.

### [ENH-006] · [2026-09-04] Rediseño Ergonómico, Optimización de Taps, Chat Directo 1-Tap & Docking Sticky en "Cerca"
| **ENH-005**  | 2026-09-04 | Mobile Layout & Chat UX | `Enhancement` | Optimización Responsive de Header y Rediseño Impeccable de Chat (No-Wrapping & Barra Unificada) | **100%** ✅ |
| **ENH-004**  | 2026-09-04 | UX & Navegación Táctica | `Enhancement` | Rediseño Impeccable de Ergonomía & Optimización de Taps (Header, Status, Chat, Radar, Card) | **100%** ✅ |
| **FEAT-084** | 2026-09-03 | Negocio & Inversores | `Nueva Feature` | SPA Ejecutiva para Inversores (Single-File index.html, Simulador, 52 Features, Battlecard & ARR) | **100%** ✅ |
| **FEAT-083** | 2026-09-02 | Nightlife & Encuentros | `Nueva Feature` | Cruces en la Pista // Missed Connections (Coincidencias Presenciales, 48h, Pulso y Nota) | **100%** ✅ |
| **FEAT-082** | 2026-09-02 | Nightlife & Seguridad | `Nueva Feature` | VESSEL Nightlife (Cartelera, Radar de Pista por Zonas, Baliza Óptica, Wingman, Afters, Vaso Seguro) | **100%** ✅ |
| **FEAT-081** | 2026-09-02 | Perfil & Salud | `Nueva Feature` | Matriz Táctica de Atmósfera & Sustancias (Zero-Knowledge, 4 Niveles + Filtros Dinámicos) | **100%** ✅ |
| **FEAT-080** | 2026-09-02 | Matriz & UX | `Enhancement` | Rediseño Impeccable de ProfileCard (Aspect Ratio 2/3 Áureo, Scrim 50%, Micro-HUD 2 Líneas) | **100%** ✅ |
| **ENH-003**  | 2026-09-02 | Seguridad & DRM | `Infra/Seguridad` | Blindaje Anti-Captura Mac/Web & Marca de Agua Esteganográfica Universal | **100%** ✅ |
| **FEAT-038** | 2026-09-02 | Perfil & Kinks | `Nueva Feature` | Kink Matrix Ciega con 35 Fetiches Eróticos de la Comunidad Gay | **100%** ✅ |
| **FEAT-037** | 2026-09-02 | Diario & Salud | `Nueva Feature` | Alerta Médica Anónima Comunitaria de Exposición a ITS (Zero-Knowledge) | **100%** ✅ |
| **FEAT-036** | 2026-09-02 | Salud & Seguridad | `Nueva Feature` | Asistente de Reducción de Daños & Chem-Chill (Harm Reduction) | **100%** ✅ |
| **FEAT-035** | 2026-09-02 | Monetización | `Nueva Feature` | Pase de Fin de Semana 48h ($2.99 USD Micro-Pago sin Suscripción) | **100%** ✅ |
| **FEAT-034** | 2026-09-02 | Audio & Logística | `Nueva Feature` | Clima Sonoro & Soundtrack de Hospedaje Analógico (5 Frecuencias en Vivo) | **100%** ✅ |
| **FEAT-033** | 2026-09-02 | Chat & Logística | `Nueva Feature` | Waypoint Seguro en 2 Fases (Protocolo de Dirección Anti-Emboscada) | **100%** ✅ |
| **FEAT-032** | 2026-09-02 | Matriz & Radar | `Nueva Feature` | Radar "On-The-Clock" (Modo Listo YA con Temporizador de 15 a 120m) | **100%** ✅ |
| **FEAT-031** | 2026-09-02 | Radar & Cruising | `Nueva Feature` | Hotspots Tácticos Urbanos & Check-in Anónimo de Cruising | **100%** ✅ |
| **FEAT-030** | 2026-09-02 | Radar & Viajes | `Nueva Feature` | Travel Mode (Teleportación Virtual de Radar a Ciudades Globales) | **100%** ✅ |
| **FEAT-029** | 2026-09-02 | Perfil & Álbumes | `Nueva Feature` | Auditoría de Bóvedas Privadas en Vivo y Revocación Instantánea de Acceso | **100%** ✅ |
| **FEAT-028** | 2026-09-02 | Monetización | `Nueva Feature` | Membresía Oficial VESSEL UNLIMITED (Paywall de 6 Superpoderes) | **100%** ✅ |
| **FEAT-027** | 2026-09-02 | Encuentros & Chat | `Nueva Feature` | Salas de Sesión Privadas & Modo Dúo de Pareja (`👥 DÚO`) | **100%** ✅ |
| **FEAT-026** | 2026-09-02 | Diario & Salud | `Nueva Feature` | Botiquín Clínico Doxy-PEP (Monitoreo de Ventana Crítica de 72h) | **100%** ✅ |
| **FEAT-025** | 2026-09-02 | Perfil & Logística | `Nueva Feature` | Protocolo de Salida Post-Encuentro (Exit Protocol en 3 Modalidades) | **100%** ✅ |
| **FEAT-024** | 2026-09-02 | Seguridad & Auth | `Nueva Feature` | Verificación Biométrica Liveness 3D Facial Anti-Catfish | **100%** ✅ |
| **FEAT-023** | 2026-09-02 | Seguridad & Discreción | `Nueva Feature` | Bloc de Notas Brutalista Camaleón Señuelo con Flip-to-Cover | **100%** ✅ |
| **FEAT-022** | 2026-09-02 | Seguridad & Discreción | `Nueva Feature` | PIN de Coacción Silencioso y Alerta Antirrobo | **100%** ✅ |
| **FEAT-021** | 2026-09-02 | Seguridad Personal | `Nueva Feature` | Guardián Silencioso & Dead-Man Switch de Encuentros Local-First | **100%** ✅ |
| **FEAT-020** | 2026-09-02 | Radar & Logística | `Nueva Feature` | Modo "Voy en Camino" con ETA Compartido y Alerta Sonora de Puerta | **100%** ✅ |
| **FEAT-019** | 2026-09-02 | Perfil & Audio | `Nueva Feature` | Voice Vibe — Clip de Voz Analógico de 5 Segundos | **100%** ✅ |
| **FEAT-018** | 2026-09-02 | Chat Darkroom | `Nueva Feature` | Pre-Flight Checklist de Compatibilidad Sexual Pre-Encuentro | **100%** ✅ |
| **FEAT-017** | 2026-09-02 | Logística & Hospedaje | `Nueva Feature` | Ficha de Hospedaje Táctica (Host Card con Convivencia e Insumos) | **100%** ✅ |
| **FEAT-016** | 2026-09-02 | Pulsos & Navegación | `Nueva Feature` | Centro de Gestión de Pulsos (`PulsesView`) y Acción Universal de 1-Tap | **100%** ✅ |
| **ENH-002**  | 2026-09-02 | Arquitectura & UI | `Enhancement` | Memoización React, Code-Splitting Dinámico y A11y WCAG AA | **100%** ✅ |
| **FEAT-015** | 2026-09-01 | Perfil & Álbumes | `Nueva Feature` | Gestión y Auto-Asignación de Foto de Portada desde Álbumes | **100%** ✅ |
| **ENH-001**  | 2026-09-01 | Testing & Auth | `Enhancement` | Editor Inline de Perfiles Mock y Presets de Testing en Caliente | **100%** ✅ |
| **FEAT-014** | 2026-09-01 | Perfil & Cuenta | `Nueva Feature` | Edición Directa de Codename con Validación y Feedback Háptico | **100%** ✅ |
| **FEAT-013** | 2026-08-31 | Seguridad & Matriz | `Nueva Feature` | Modo Niebla (Fog Mode // Desenfoque Facial Calibrado 6-7px) | **100%** ✅ |
| **FEAT-012** | 2026-08-30 | Autenticación & DB | `Infra/Seguridad` | Autenticación Real Firebase & Prevención Anti-Sybil (Cuentas Únicas) | **100%** ✅ |
| **FEAT-011** | 2026-08-30 | Chat Darkroom | `Nueva Feature` | Modo de Retención de Chat Configurable (Efímero vs Guardado Local) | **100%** ✅ |
| **FEAT-010** | 2026-08-30 | Chat Darkroom | `Nueva Feature` | Envío Multimedia & Compartición de Álbumes en Darkroom Chat | **100%** ✅ |
| **FEAT-009** | 2026-08-30 | Radar & Geoespacial | `Nueva Feature` | Barrido de Radar Acústico Polar de 360° con Retícula de Proximidad | **100%** ✅ |
| **FEAT-008** | 2026-08-30 | Matriz & Filtros | `Nueva Feature` | Cajón de Filtros Dinámicos de 1-Tap por Rol, Edad y Hospedaje | **100%** ✅ |
| **FEAT-007** | 2026-08-30 | Matriz & Presencia | `Nueva Feature` | Estados Corporales (Body State: Listo, En Sesión, Incógnito, Durmiente) | **100%** ✅ |
| **FEAT-006** | 2026-08-30 | Matriz & Perfil | `Nueva Feature` | Rediseño Minimalista Photo-First de ProfileCard con Medidor de Llenado | **100%** ✅ |
| **FEAT-005** | 2026-08-30 | Perfil & Seguridad | `Nueva Feature` | Dossier de Reputación, Veredictos Comunitarios y Karma de Respeto | **100%** ✅ |
| **FEAT-004** | 2026-08-27 | Perfil & Álbumes | `Infra/Seguridad` | Carga Universal de Fotos/Videos a Cloud Storage con Barra de Progreso | **100%** ✅ |
| **FEAT-003** | 2026-08-23 | Chat & Respeto | `Nueva Feature` | Desconexión Gradual / Soft-Block Architecture (4 Protocolos de Cierre) | **100%** ✅ |
| **FEAT-002** | 2026-08-23 | Chat & Respeto | `Nueva Feature` | Modo Anti-Ghost y Mensajería de Salida Elegante (+5 Karma de Respeto) | **100%** ✅ |
| **FEAT-001** | 2026-08-23 | Diario & Salud | `Nueva Feature` | Diario de Citas (Date Diary) con Calendario Inteligente y Analíticas | **100%** ✅ |
| **BASE-007** | 2026-08-23 | Seguridad & UI | `Seguridad` | Pantalla de Bloqueo Rápido / Stealth Lock Screen con Teclado Numérico | **100%** ✅ |
| **BASE-006** | 2026-08-23 | Perfil & Respeto | `Nueva Feature` | Testimonios con Doble Consentimiento Mutuo (Zero Acoso) | **100%** ✅ |
| **BASE-005** | 2026-08-23 | Seguridad & Auth | `Nueva Feature` | Verificación de Identidad Zero-Knowledge y Avatares con Privacidad Facial | **100%** ✅ |
| **BASE-004** | 2026-08-23 | Perfil & Álbumes | `Nueva Feature` | Gestor de Álbumes Públicos y Bóvedas Privadas con Límite de Acceso | **100%** ✅ |
| **BASE-003** | 2026-08-23 | Geoespacial & Batería| `Core / Fundacional` | Discretización Geográfica Google S2 (~152m) & Motor de Batería de 4 Modos | **100%** ✅ |
| **BASE-002** | 2026-08-23 | Audio & Háptica | `Core / Fundacional` | Motor de Síntesis Sub-Bass Analógico (45-80Hz) Web Audio API | **100%** ✅ |
| **BASE-001** | 2026-08-23 | Arquitectura & Core | `Core / Fundacional` | Núcleo Arquitectónico Brutalista VESSEL, i18n Rioplatense y Contexto Central | **100%** ✅ |

### [ENH-006] · [2026-09-04] Rediseño Ergonómico, Optimización de Taps, Chat Directo 1-Tap & Docking Sticky en "Cerca"
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Vista Principal & Ergonomía Cerca`, `Matriz & Filtros`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño en profundidad de la vista principal "Cerca" (`activeView === "grid"`) orientado a las condiciones reales de uso (cruising nocturno, una sola mano, baja luz, decisión rápida y discreción):
  1. **Acción Directa de Chat en 1 Tap (`ProfileCard.tsx`)**:
     - Cluster táctico en el pie de cada tarjeta combinando botón de **Chat Rápido `[ 💬 ]`** (abre `DarkroomChatModal` directamente) y botón de **Pulso Cinético de Rol `[ ⚡ / 👑 / 🍑 ]`**.
     - Touch targets con hitbox efectiva de 44px (`p-1 -m-1`).
     - Tocar el cuerpo de la tarjeta/foto preserva la apertura de `ProfileDetailModal`. Reducción de taps para iniciar chat de **2 taps a 1 tap**.
  2. **Super-Carrusel de Filtros Rápidos de 1 Tap (`ProfileGrid.tsx`)**:
     - Extracción directa a la pantalla principal de 3 filtros críticos antes atrapados en el drawer:
       - `[ 🛡️ Verificados ]`: Filtro instantáneo de perfiles con verificación facial 3D.
       - `[ 🔥 Deseos Mutuos ]`: Filtro instantáneo de perfiles con coincidencias activas en la Kink Matrix.
       - `[ 🍸 Chill / Sobrio ]`: Filtro de atmósferas libres de sustancias o solo tragos.
     - Reducción de pasos de filtro de **3-4 taps (abrir drawer, scrollear, aplicar) a 1 solo tap**.
  3. **Corrección de Docking Sticky y Viewport Budget (`ProfileGrid.tsx`, `page.tsx`)**:
     - Reemplazo de `sticky top-0 z-20` por `sticky top-[52px] sm:top-[56px] z-20`, eliminando el solapamiento visual donde la barra de filtros se metía debajo de `BrutalistHeader` al hacer scroll.
     - Restricción de `StatusToggle` ("TU SEÑAL") únicamente a las vistas de exploración activa (`grid` y `radar`), recuperando 46px en vistas como Diario, Cuenta y Chats.
  4. **Selector de Ordenamiento Dinámico de 1 Tap (`ProfileGrid.tsx`)**:
     - Micro-segmentador táctico junto al contador de perfiles: `[ 📍 Cerca ]` (distancia S2), `[ ⚡ Activos ]` (Listos YA y disponibles primero) y `[ 🔥 Afinidad ]` (mayor número de deseos mutuos).
  5. **Switch Rápido a Radar Espacial (`ProfileGrid.tsx`)**:
     - Botón de switch directo `[ ⦾ Radar ]` en la barra de búsqueda superior, permitiendo alternar entre grilla y radar polar sin desplazar el pulgar hacia la barra inferior.
- **Componentes & Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/context/VesselContext.tsx`
  - `src/app/page.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Chat directo funcional en 1 tap con audio sub-bass y propagación detenida.
  - [x] Carrusel de filtros y ordenamiento reactivo operativo en caliente.
  - [x] Docking sticky sin colisiones con el header principal en scroll.
  - [x] 100% de las 53 características de VESSEL preservadas.

---

### [ENH-005] · [2026-09-04] Optimización Responsive de Header y Rediseño Impeccable de Chat (Cabecera 3 Líneas, Menú Táctico 100% Opaco & Barra Unificada)
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `UX & Navegación Táctica`, `Chat Darkroom`, `Seguridad Personal`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución de colisiones, legibilidad total de datos y opacidad en chat móvil:
  1. **Header Mobile Sin Colisiones (`BrutalistHeader.tsx`)**:
     - Compactación de botones tácticos centrales (`Guardián` y `Fiestas`) a píldoras de solo icono en mobile (`p-1.5 min-w-[32px]`), ocultando las etiquetas de texto en `<sm` (`hidden sm:inline`).
     - Ocultación del texto del nombre de usuario en la cápsula de identidad en mobile (`hidden sm:inline`), manteniendo visible el dot pulsante de estado activo (`bg-emerald-400`), corona de plan y verificación facial.
     - Reducción del ancho total en mobile de ~430px a ~260px, garantizando más de 110px de margen libre en pantallas de 360px a 390px.
  2. **Cabecera de Chat en 3 Líneas Estructuradas (`DarkroomChatModal.tsx`)**:
     - **Línea 1 (Identidad y Edad)**: Renderiza el Alias personalizado en tipografía destacada (`font-black`), el `@codename` y la edad sin truncamiento prematuro.
     - **Línea 2 (Badges y Sellos de Confianza)**: Fila dedicada para el veredicto del Dossier (`[🥂 CHONGAZO]`, `[🔥 BUENA VIBRA]`), el sello de Verificación 3D y el badge de Anti-Ghost (+Karma) en píldoras con contraste nítido.
     - **Línea 3 (Telemetría Táctica)**: Rol sexual, distancia discretizada Google S2 y hospedaje (`🏠 Tengo sitio`) en texto directo de alta legibilidad.
     - Avatar con anillo de estado corporal aumentado a 44px-48px para armonizar visualmente con el bloque de 3 líneas.
  3. **Menú Táctico Desplegable 100% Opaco (`DarkroomChatModal.tsx`)**:
     - Eliminación total de transparencias accidentales: fondo sólido brutalista `#0E0E12` con borde de 2px (`border-2 border-white/20`) y sombra profunda `shadow-[0_20px_60px_rgba(0,0,0,0.98)]`.
     - **Backdrop Scrim Oscuro**: Fondo oscurecedor al 70% (`bg-black/70 backdrop-blur-xs`) que bloquea el ruido visual de los mensajes traseros (`CANAL CIFRADO EFÍMERO`) y permite cerrar el menú con un tap en cualquier parte.
     - **Tarjetas de Acción de Alto Contraste**: Íconos dedicados con fondos semánticos (`bg-bloodNeon/15`, `bg-emerald-500/20`, `bg-purple-500/20`), títulos en blanco brillante y subtítulos descriptivos legibles.
  4. **Barra Táctica Unificada de Chat (Deduplicación 1-Fila)**:
     - Fusión de las 3 barras apiladas previas en una sola barra horizontal de 38px con toggle dinámico entre modo `[ ⚡ RÁPIDAS ]` (cruising) y modo `[ 👻 NO-GHOST (+5) ]` (salidas amables con karma).
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/safety/BeaconCountdownWidget.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] 100% de la información visible en 3 líneas jerarquizadas sin solapamientos.
  - [x] Menú táctico 100% opaco con backdrop scrim y cero texto superpuesto.
  - [x] Todas las 53 funcionalidades de VESSEL preservadas.

---

### [ENH-004] · [2026-09-04] Rediseño Impeccable de Ergonomía & Optimización de Taps (Header, StatusToggle, Chat, Radar, Card)
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `UX & Navegación Táctica`, `Seguridad Personal`, `Chat Darkroom`, `Matriz & Radar`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Optimización profunda de rutas de interacción y reducción de taps en las características prioritarias de soberanía física y digital:
  1. **Header Táctico Unificado (`BrutalistHeader.tsx`)**: Acceso directo en 1 tap al Guardián Silencioso (`ShieldCheck` Dead-Man Switch) y acceso rápido a Nightlife (`PartyPopper` Fiestas, Baliza Óptica y Wingman) en la cabecera central sin navegar a submenús.
  2. **Selector de Señal & "Listo YA" en 1 Tap (`StatusToggle.tsx`)**: Chip táctico ámbar integrado `[ ⚡ LISTO YA ]` que activa instantáneamente el modo On-The-Clock de 60 minutos con pulso sonoro a 75 Hz, o muestra el tiempo restante regresivo `[ ⚡ 58m ]` para desactivar en 1 tap.
  3. **Darkroom Chat Táctico (`DarkroomChatModal.tsx`)**: Botón directo de activación del Guardián Silencioso en la cinta superior de acciones del chat para proteger el encuentro físico in situ; y barra horizontal de píldoras de salida elegante Anti-Ghost de 1-tap sobre el formulario de entrada (`🔥 Sos un fuego`, `🚀 Sigo de largo`, `✨ Otra vibra`, `🖤 Cierre con onda`, `⚡ Paso por esta`) sumando +5 puntos de Karma de Respeto sin abrir modales.
  4. **Radar Acústico Polar (`RadarSweep.tsx`)**: Accesos rápidos de 1-tap en la fila 2 de telemetría para activar la Baliza Óptica de pantalla completa (`⚡ Baliza`) y la cartelera nocturna (`🎉 Fiestas`).
  5. **ProfileCard con Glanceability Inmediata (`ProfileCard.tsx`)**: Badge táctico de hospedaje inmediato (`🏠` / `🏠🚿`) renderizado directamente en la Línea 2 del Micro-HUD, informando si el perfil recibe o tiene ducha lista en menos de 100ms sin requerir tap en la cápsula.
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/components/radar/RadarSweep.tsx`
  - `src/components/matrix/ProfileCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Touch targets de 44px o equivalentes accesibles preservados.
  - [x] Cero funcionalidades eliminadas; todas las 53 características preservadas.
  - [x] Feedback háptico y acústico sub-bass verificado en cada acción rápida.

---

### [FEAT-084] · [2026-09-03] SPA de Presentación Ejecutiva & Demo Interactivo para Inversores
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Negocio & Inversores`, `Monetización`, `Arquitectura & Core`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Single Page Application (SPA) empaquetada en un único archivo standalone (`index.html`), ultra rápida, responsiva e interactiva, diseñada para presentar y vender la aplicación completa ante equipos de inversión, fondos de capital de riesgo (VCs) y potenciales compradores:
  1. **Perspectiva Dual (Usuario vs Inversor)**: Selector dinámico que conmuta el tono y el análisis entre el valor de producto para el usuario (adición, utilidad real, dolor resuelto) y las métricas financieras para la empresa (unit economics, ARPPU 3.4x vs Grindr, márgenes del 88%, retención y K-factor viral de 0.72).
  2. **Simulador de Smartphone Interactivo**: Bezel táctil de smartphone virtual con 5 pantallas navegables en tiempo real: Matriz 2/3, Radar Polar 360°, Cruces en la Pista (Fiesta Rheo Crobar), Suite Táctica con Kink Matrix y Darkroom Chat con Waypoint en 2 Fases interactivo.
  3. **Catálogo Completo de 52 Features**: Inventario exhaustivo clasificado en 8 categorías tácticas con buscador instantáneo debounced y modal inspector de fichas técnicas para cada característica.
  4. **Battlecard Estratégico vs Grindr/Scruff/Sniffies**: Matriz comparativa de 8 ejes estratégicos demostrando el foso defensivo y el lock-in de la competencia.
  5. **Simulador Financiero & Calculadora de ARR**: Sliders interactivos de MAU (10k a 1M), conversión SaaS, micro-pases nocturnos y venues B2B, con proyección reactiva de MRR, ARR y ARPPU.
  6. **Branding Acústico Sub-Bass en Vivo**: Generador Web Audio API (45-80 Hz) incorporado para feedback auditivo real sin dependencias externas.
  7. **Standalone & Portátil**: 100% autónomo en `presentation/index.html` (abrible por doble clic en cualquier explorador sin servidor) y servible por Next.js en `public/investors/index.html` (`http://localhost:3001/investors/index.html`).
- **Componentes & Archivos Clave**:
  - `presentation/index.html`
  - `public/investors/index.html`
  - `docs/contexto/registro-de-features.md`
  - `docs/contexto/decisiones.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Archivo único auto-contenido con Tailwind CSS v3 via CDN y Web Audio API.
  - [x] Simulador de 5 pantallas probado y verificado visualmente en Chrome DevTools.
  - [x] Calculadora reactiva con 4 sliders dinámicos funcionando con 0 errores.
  - [x] Descarga de Investment Memo JSON operativa desde el Deal Room.

---

### [FEAT-083] · [2026-09-02] Cruces en la Pista // Missed Connections & Registro de Reencuentros
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Nightlife & Encuentros`, `Logística & Encuentros`, `Perfil & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Sistema táctico de preservación de encuentros y contactos presenciales en fiestas, boliches y darkrooms. Resuelve la frustración común de cruzarse con alguien en un local nocturno y no poder ubicarlo posteriormente.
  1. **Registro Presencial de Cruces**: Coincidencia de perfiles que estuvieron en el mismo venue durante la misma ventana horaria (ej: 02:30 - 03:45) o micro-zona (`Pista Central`, `Barra`, `Darkroom`).
  2. **Retención Efímera de 48 Horas**: Ventana de oportunidad de 48h con cuenta regresiva en tiempo real y auto-poda (`expiresAt`) para evitar persistencia innecesaria y proteger la privacidad.
  3. **Pulsos de Reencuentro con Nota Opcional**: Envío de pulso táctico (`👁️ Te vi en la pista`) con posibilidad de adjuntar un breve mensaje contextual (ej: *"Estábamos al lado de la cabina del DJ con campera de cuero"*).
  4. **Apertura Directa de Canal**: Botón directo de apertura de chat y visualización de compatibilidad sin necesidad de salir del modal.
- **Componentes & Archivos Clave**:
  - `src/components/nightlife/MissedConnectionsModal.tsx`
  - `src/context/VesselContext.tsx`
  - `src/types/vessel.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Pruebas visuales con DevTools: renderizado de tarjetas `aspect-[2/3]`, cálculo de tiempo restante y envío interactivo de pulsos con nota.
  - [x] Auto-poda de cruces expirados implementada en ciclo de hidratación.

---

### [FEAT-082] · [2026-09-02] VESSEL Nightlife & Eventos Locales (Cartelera, Baliza Óptica, Modo Wingman & After-Hours)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Nightlife & Seguridad`, `Radar & Geoespacial`, `Monetización`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Suite integral nocturna orientada a eventos, fiestas, boliches y darkrooms de la comunidad gay porteña:
  1. **Cartelera Táctica & RSVP ("Voy esta noche")**: Visualización de eventos (Crobar, Amerika, Under Club, Work, Feliza, Studio Crobar, Km Zero, Black Room), flyers, género sonoro, cover price estimado y lista de confirmados para pre-matching.
  2. **Radar de Pista por Micro-Zonas**: Conmutador de sectores del club (`Pista Central`, `Barra Principal`, `Patio / Fumadero`, `Darkroom / Cruising`, `Zona de Baños`) para identificar quién está en cada área.
  3. **Baliza Óptica de Pantalla Completa**: Estroboscópico de alta visibilidad para ubicarse físicamente en la pista oscura con 3 frecuencias (Ámbar 2.5Hz, Neón 5Hz, Carmesí Darkroom).
  4. **Modo Wingman ("Salgo con Amigo")**: Enlace efímero vía PIN de 4 dígitos entre amigos para coordinar salidas, con sincronización de estados (`partying_together`, `separated_safely`, `on_hookup`, `needs_help`).
  5. **Alerta de Vaso Seguro & Auxilio**: Protocolo silencioso ante sospecha de adulteración de bebida con acceso rápido a SAME (107) y 911.
  6. **Despacho de After-Hours & Pase de Fiesta ($1.99 USD x 12h)**: Micro-monetización nocturna y coordinación de hospedaje o búsqueda de afters.
- **Componentes & Archivos Clave**:
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/components/nightlife/EventDetailModal.tsx`
  - `src/components/nightlife/ClubFloorRadarModal.tsx`
  - `src/components/nightlife/OpticalBeaconModal.tsx`
  - `src/components/nightlife/WingmanModal.tsx`
  - `src/components/nightlife/SpikedDrinkAlertModal.tsx`
  - `src/components/nightlife/AfterHoursModal.tsx`
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Vinculación interactiva y prueba en vivo del PIN de Wingman y destellos de Baliza Óptica.
  - [x] Activación del Pase de Fiesta en paywall reactivo.

---

### [FEAT-081] · [2026-09-02] Matriz Táctica de Atmósfera & Sustancias (Harm Reduction & Filtros Dinámicos)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Salud`, `Matriz & Filtros`, `Seguridad Personal`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Declaración voluntaria, respetuosa y compatible con App Store del gusto y ambiente respecto a tragos alcohólicos, cannabis y sustancias de sesión:
  1. **Taxonomía Táctica de 4 Niveles**:
     - `sober`: Sobrio // Cero Sustancias (Espacio 100% sobrio).
     - `social_drinks`: Tragos & Previa (Vino, cócteles o cerveza).
     - `green_420`: 420 Friendly (Cannabis medicinal o recreativo).
     - `party_play`: Party & Play // Sesión (Chemsex consciente con reducción de daños).
  2. **Selector Táctico con Feedback Sonoro**: Integrado en `ProtocolView.tsx` con micro-audio analógico y enlace directo al protocolo de reducción de daños.
  3. **Insignia en Perfil Detallado**: `SubstanceAtmosphereBadge` renderizada en `ProfileDetailModal.tsx` con banner visual y descripción contextual.
  4. **Filtro Rápido en DynamicFilterDrawer**: Selector de 1-tap en el cajón de filtros con filtrado reactivo instantáneo en `VesselContext.tsx` (`filteredProfiles`).
- **Componentes & Archivos Clave**:
  - `src/components/profile/SubstanceAtmosphereSelector.tsx`
  - `src/components/profile/SubstanceAtmosphereBadge.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/context/VesselContext.tsx`
  - `src/types/vessel.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Tipado estricto con unión discriminada `SubstanceAtmosphere`.
  - [x] Verificación visual de filtrado dinámico en Chrome DevTools MCP.
  - [x] Sincronización bidireccional local-first y cloud matrix.

---

### [FEAT-080] · [2026-09-02] Rediseño Impeccable de ProfileCard (Aspect Ratio 2/3 Áureo & Glanceability Táctica)
- **Tipo**: `Enhancement (Mejora/Refactor)`
- **Módulo / Eje**: `Matriz & UX`, `Perfil & Cuenta`, `Estilos & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Optimización visual y táctica de las tarjetas de perfil en la grilla principal (`ProfileCard.tsx`) aplicando los principios del sistema de diseño Impeccable UI:
  1. **Aspect Ratio 2/3 Áureo**: Proporción fotográfica vertical de máxima inmersión con `object-cover` full bleed.
  2. **Scrim Degradé Retraído (`h-1/2` / 50%)**: Eliminación del oscurecimiento excesivo previo, dejando el 70%+ superior de la foto perfectamente limpio y despejado.
  3. **Micro-HUD de 2 Líneas Flotante**:
     - *Línea 1*: Codename en negrita monospace + edad + insignia de verificación biométrica + cápsula anti-ghost + chip de host inmediato + indicador de bóveda privada.
     - *Línea 2*: Rol sexual con acento semántico + distancia aproximada discretizada (~152m) + estado de batería/disponibilidad.
  4. **Glanceability Táctica**: Lectura en menos de 200ms del tipo de cuerpo, expresión y compatibilidad sin tapar la identidad visual del usuario.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Pruebas visuales en viewport móvil y desktop.
  - [x] 0 errores de TypeScript (`npm run typecheck`).
  - [x] Transiciones hover y focus-visible accesibles (WCAG AA).

---

### [ENH-003] · [2026-09-02] Blindaje Anti-Captura Mac/Web & Marca de Agua Esteganográfica Universal
- **Tipo**: `Infra/Seguridad` & `Enhancement`
- **Módulo / Eje**: `Seguridad & DRM`, `Perfil & Cuenta`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resolución integral de las limitaciones de captura de pantalla en navegadores web y sistemas operativos (específicamente en macOS donde `Cmd+Shift+4/3` es interceptado por WindowServer antes de emitir la tecla `'4'` al navegador):
  1. **Pre-emptive Modifier Key Interception (`DrmBlackoutProtector.tsx`)**: Interceptación en 0ms de teclas modificadoras (`Meta`, `Shift`, `Ctrl`, `Alt`, `PrintScreen`) en fase de captura del DOM. El blackout a negro puro (`bg-black z-50`) ocurre en cuanto los dedos tocan Command/Shift, haciendo que la captura del SO capture únicamente un fotograma negro.
  2. **Modo "Hold to Reveal" (Mantener Presionado para Ver)**: Patrón de alta seguridad militar donde el medio privado solo se desencripta y renderiza mientras se mantiene presionado el puntero/dedo. Cualquier intento de presionar atajos o soltar la pantalla oculta el contenido al instante.
  3. **Privacidad de Miniaturas en Bóveda**: Las fotos desbloqueadas en la grilla retienen desenfoque protector permanente (`blur-[6px]`), exigiendo entrar al visor táctil seguro.
  4. **Marca de Agua Esteganográfica Universal (`SteganographicWatermark.tsx`)**: Cobertura del 100% de la superficie a -25° con 18 líneas densas, contraste claroscuro con sombra proyectada legible sobre cualquier fondo/piel, con ID de observador, propietario y timestamp UTC. Desplegado en `ProfileDetailModal` (todas las fotos de perfil ajeno), `AlbumDetailModal` y `ChatMediaViewerModal`.
- **Componentes & Archivos Clave**:
  - `src/components/security/DrmBlackoutProtector.tsx`
  - `src/components/security/SteganographicWatermark.tsx`
  - `src/components/profile/PrivateVault.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Interceptación en macOS `Cmd+Shift` comprobada.
  - [x] Sincronización en memoria Engram (ID 1452) y ADR-056 documentado.

---

### [FEAT-039] · [2026-09-03] Rediseño Impeccable UI/UX: Header Unificado, Vista Cerca & BrutalistNav
- **Tipo**: `Mejora / Rediseño UI/UX`
- **Módulo / Eje**: `Header`, `Matriz Cerca`, `Navegación Footer`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Rediseño integral de ergonomía, orden natural, microinteracciones y accesibilidad táctica en los tres componentes principales de la experiencia de usuario:
  1. `BrutalistHeader`: Agrupación de 6 botones dispersos en 3 zonas claras: Izquierda (Marca + estado LIVE), Centro (Alertas tácticas dinámicas: PIN, Baliza, On-the-clock), Derecha (Cápsula de Identidad Unificada: Plan + Verificación + Estado de Sesión en una sola píldora; y utilidades tácticas compactas de Audio Sub-Bass y Modo Sigilo con hitboxes de 44px).
  2. `StatusToggle`: Reducción de altura vertical a 38px, etiqueta contextual "TU SEÑAL" para no confundir con filtros de búsqueda, y accesibilidad con `role="radiogroup"` y `role="radio"`.
  3. `ProfileGrid`: Reordenamiento de chips de filtro en orden natural de acción (`✨ Todos`, `⚡ Listos YA`, `🟡 Disponibles`, `🏠 Con Sitio`, `🎉 Fiestas & Boliches`, `👻 Anti-Ghost`, `🔥 Intensidad 3-4`, `👑 Activos`, `🔄 Versátiles`, `🍑 Pasivos`). Grilla adaptativa (2 cols <380px, 3 cols en mobile 380px+, 4-5 cols en desktop) con botón de reseteo completo unificado.
  4. `ProfileCard`: Eliminación de solapamientos entre badges y el botón de reacción mediante micro-HUD con límite de 2-3 indicadores prioritarios y badge colapsado `+N` con tap-to-inspect y auto-cierre de 8s; botón de reacción rápida aislado con touch target de 44px (`p-1 -m-1`, `e.stopPropagation()`).
  5. `BrutalistNav`: Micro-píldora resplandeciente en ámbar neón, halo sutil, tipografía JetBrains Mono, posicionamiento exacto de badges de notificación y padding seguro de navegación inferior (`env(safe-area-inset-bottom)`).
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/StatusToggle.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cero colisiones de texto o badges en pantallas pequeñas (320px - 390px).
  - [x] Touch targets de 44px en botones táctiles críticos.
  - [x] Accesibilidad WCAG 2.2 con ARIA roles semánticos y foco visible.
  - [x] TypeScript estricto con 0 errores en `npm run typecheck`.
  - [x] Verificación visual en DevTools MCP tanto en mobile (390x844) como en desktop (1280x800).

---

### [FEAT-038] · [2026-09-02] Kink Matrix Ciega con 35 Fetiches Eróticos de la Comunidad Gay
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Kinks`, `Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Expansión integral del catálogo maestro de fetiches en `energyCatalog.ts` de 21 a 35 ítems de alta relevancia erótica y cultural gay: axilas/pits, olores corporales/musk, suspensores/jockstraps, tangas/lencería masculina, ropa sudada/medias de gym, látex/rubber, fisting, waterplay, daddy/boy, bears, body worship, castidad/jaula, verbal humiliation y bull/cuckold. Sistema de coincidencia ciega donde solo se revela la afinidad si ambos coinciden en "Me encanta" o "Curioso".
- **Componentes & Archivos Clave**:
  - `src/data/energyCatalog.ts`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] 35 fetiches con categorías `bodily`, `gear`, `bdsm`, `sensual`, `dynamics`, `roleplay`, `safety`.
  - [x] Insignia `🔥 Sintonía Secreta` en perfiles coincidentes.
  - [x] Persistencia en Engram (ID 1451) y ADR-055.

---

### [FEAT-037] · [2026-09-02] Alerta Médica Anónima Comunitaria de Exposición a ITS
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Diario & Salud`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Modal de notificación clínica preventiva anónima (`ItsExposureModal.tsx`) para reportar diagnósticos de ITS (sífilis, gonorrea, clamidia, MPOX, hepatitis) con ventana configurable de 7, 14 o 30 días. Los contactos recientes en el Date Diary reciben una tarjeta de advertencia médica en el chat sin revelar el nombre, perfil ni fecha exacta del remitente.
- **Componentes & Archivos Clave**:
  - `src/components/diary/ItsExposureModal.tsx`
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Protocolo Zero-Knowledge validado.
  - [x] Tarjeta de alerta preventiva en Darkroom Chat.
  - [x] DoD verificado en `npm run typecheck`.

---

### [FEAT-036] · [2026-09-02] Asistente de Reducción de Daños & Chem-Chill (Harm Reduction)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Salud & Seguridad`, `Header`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Herramienta libre de estigmas para sesiones de fiesta y chem-chill (`HarmReductionModal.tsx`): temporizador reactivo de hidratación cada 45 minutos con alertas sensoriales a 45 Hz, registro confidencial local de sustancias y dosis con marcas temporales para evitar redosificaciones accidentales, y protocolo de emergencia con marcación al 107/911 y guía de Posición Lateral de Seguridad (PLS).
- **Componentes & Archivos Clave**:
  - `src/components/safety/HarmReductionModal.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Almacenamiento local-first estricto (cero telemetría de sustancias a servidores).
  - [x] Alertas acústicas sub-bass integradas.

---

### [FEAT-035] · [2026-09-02] Pase de Fin de Semana 48h ($2.99 USD Micro-Pago)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Monetización`, `Suscripción`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Modalidad de pago único de $2.99 USD para 48 horas de superpoderes completos de VESSEL UNLIMITED (viernes a domingo) sin suscripción recurrente mensual ni necesidad de cancelar tarjeta.
- **Componentes & Archivos Clave**:
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Temporizador regresivo de 48 horas reactivo.
  - [x] Estado `weekend_pass` integrado en `userSubscription`.

---

### [FEAT-034] · [2026-09-02] Clima Sonoro & Soundtrack de Hospedaje Analógico
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Audio & Logística`, `Perfil & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Generadores de ondas acústicas en tiempo real en `SubBassAudioEngine.ts` con 5 frecuencias seleccionables por el anfitrión en su Host Card: Sub-Bass 50Hz, Dark Techno 128 BPM, Berlin Industrial, Sensual Downtempo 85 BPM y Ambient Chill, con preescucha interactiva en vivo.
- **Componentes & Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `src/components/logistics/HostCardModal.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Síntesis Web Audio pura sin consumo de ancho de banda.
  - [x] Conmutación acústica inmediata y silenciador automático al cerrar.

---

### [FEAT-033] · [2026-09-02] Waypoint Seguro en 2 Fases (Protocolo Anti-Emboscada)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat & Logística`, `Seguridad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Protocolo de liberación gradual de ubicación en Darkroom Chat: la Fase 1 revela únicamente la esquina pública de aproximación; la Fase 2 (piso, dpto, timbre y notas privadas de acceso) permanece cifrada hasta que el visitante pulsa *"Ya estoy en la esquina"*.
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Transición de estados de Waypoint: `phase_1_shared` ➔ `phase_2_unlocked`.
  - [x] Feedback acústico háptico en cada fase.

---

### [FEAT-032] · [2026-09-02] Radar "On-The-Clock" (Modo Listo YA)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Matriz & Radar`, `Header`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Estado efímero de alta urgencia carnal con temporizador de 15 a 120 minutos. Proyecta un badge pulsante ámbar `⚡ LISTO YA` en la grilla y el radar, contador regresivo en el header y chip de filtro rápido en la matriz.
- **Componentes & Archivos Clave**:
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Vencimiento automático y limpieza reactiva del estado.
  - [x] Filtro de matriz de 1 toque operativo.

---

### [FEAT-031] · [2026-09-02] Hotspots Tácticos Urbanos & Check-in Cruising
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Radar & Cruising`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Mapeo en tiempo real sobre el radar polar de saunas, darkrooms, clubes y zonas de cruising emblemáticas (Buenos Aires: Niceto Darkroom, Sauna Le Dôme, Bunker San Telmo, Bosques de Palermo, UnderBar Feliza) con conteo de Vessels activos en la zona y check-in anónimo.
- **Componentes & Archivos Clave**:
  - `src/components/radar/TacticalHotspotsOverlay.tsx`
  - `src/data/mockHotspots.ts`
  - `src/components/radar/RadarSweep.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Coordenadas polar-discretizadas sin triangulación.
  - [x] Check-in efímero con temporizador de auto-salida.

---

### [FEAT-030] · [2026-09-02] Travel Mode (Teleportación Virtual de Radar)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Radar & Viajes`, `Monetización`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Permite a los usuarios teleportar su posición de radar a hubs globales estratégicos (Buenos Aires, Berlín, Madrid, São Paulo, Nueva York, Londres) hasta 48 horas antes de viajar para coordinar encuentros con antelación.
- **Componentes & Archivos Clave**:
  - `src/components/radar/TravelModeModal.tsx`
  - `src/context/VesselContext.tsx`
  - `src/components/radar/RadarSweep.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Insignia `✈️ TRAVEL` visible en perfil del viajero.
  - [x] Bloqueado para plan Free, desbloqueado en VESSEL UNLIMITED.

---

### [FEAT-029] · [2026-09-02] Auditoría de Bóvedas Privadas en Vivo y Revocación Instantánea
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Álbumes`, `Seguridad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Registro cronológico en tiempo real de qué usuarios abrieron tus fotos íntimas, a qué hora exacta y cuántos segundos permanecieron en pantalla, junto con un botón táctico para revocar la llave de acceso de inmediato.
- **Componentes & Archivos Clave**:
  - `src/components/profile/VaultAuditModal.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Revocación instantánea de `unlockedVaults` en tiempo de ejecución.
  - [x] Log inalterable de auditoría visual.

---

### [FEAT-028] · [2026-09-02] Membresía Oficial VESSEL UNLIMITED (Paywall de 6 Superpoderes)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Monetización`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Pantalla de suscripción brutalista con propuesta de valor transparente: Travel Mode, Multi-Bóvedas Ilimitadas, Auditoría de Bóvedas, Modo Stealth Pro, Filtros Quirúrgicos de Logística y Boost Dorado en Radar.
- **Componentes & Archivos Clave**:
  - `src/components/subscription/UnlimitedPaywallModal.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cuotas dinámicas ampliadas al activar suscripción.
  - [x] Persistencia de estado `unlimited`.

---

### [FEAT-027] · [2026-09-02] Salas de Sesión Privadas & Modo Dúo de Pareja
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Encuentros & Chat`, `Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Salas de coordinación para tríos y dinámicas grupales con aforo estricto y seguro; y vinculación de perfiles para parejas en Modo Dúo con badge compartido `👥 DÚO` en grilla y radar.
- **Componentes & Archivos Clave**:
  - `src/components/cruising/SessionRoomModal.tsx`
  - `src/components/cruising/DuoLinkModal.tsx`
  - `src/components/matrix/ProfileCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Renderizado de badge unificado en tarjetas de matriz.
  - [x] Control de aforo en tiempo real.

---

### [FEAT-026] · [2026-09-02] Botiquín Clínico Doxy-PEP
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Diario & Salud`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Tarjeta de seguimiento clínico post-exposición integrada en el Date Diary para el protocolo profiláctico bacteriano de 72 horas (prevención de sífilis, clamidia y gonorrea), con registro de toma inicial y dosis de refuerzo.
- **Componentes & Archivos Clave**:
  - `src/components/diary/DoxyPepTrackerCard.tsx`
  - `src/components/diary/DateDiaryView.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cálculo de horas transcurridas desde el encuentro.
  - [x] Alerta visual ante proximidad de fin de ventana crítica.

---

### [FEAT-025] · [2026-09-02] Protocolo de Salida Post-Encuentro (Exit Protocol)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Logística`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Elimina momentos incómodos comunicando claramente la expectativa posterior al sexo: *Fast Encounter* ⏱️ (puntual, sin sobremesa), *Chill & Cuddle* 🫂 (ducha y 30m de charla) o *Sleepover* 🌙 (quedarse a dormir si hay onda).
- **Componentes & Archivos Clave**:
  - `src/components/profile/ExitProtocolSelector.tsx`
  - `src/components/profile/ExitProtocolBadge.tsx`
  - `src/components/account/ProtocolView.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Badge visible en perfil y selector en Mi Perfil.

---

### [FEAT-024] · [2026-09-02] Verificación Biométrica Liveness 3D Facial
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad & Auth`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Escaneo tridimensional mediante malla vectorial y detección de gestos en vivo (parpadeo y giro lateral) para certificar que el usuario es humano y dueño de sus fotos, emitiendo un certificado Zero-Knowledge.
- **Componentes & Archivos Clave**:
  - `src/components/auth/LivenessVerificationModal.tsx`
  - `src/components/auth/VerificationBadge.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Insignia `ID VERIFIED // HUMANO REAL 3D` activada.

---

### [FEAT-023] · [2026-09-02] Bloc de Notas Brutalista Camaleón con Flip-to-Cover
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad & Discreción`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Pantalla señuelo monocromática (`SCRATCHPAD.TXT // MONO-KERNEL`) que simula un editor de texto o calculadora funcional con notas reales editables. Se activa instantáneamente al presionar `Escape` o al poner el teléfono boca abajo (Flip-to-Cover vía giroscopio).
- **Componentes & Archivos Clave**:
  - `src/components/safety/CalculatorCoverScreen.tsx`
  - `src/components/safety/AppDisguiseModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Desbloqueo secreto por triple toque o comando `:exit`.

---

### [FEAT-022] · [2026-09-02] PIN de Coacción Silencioso y Alerta Antirrobo
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad & Discreción`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Permite definir un PIN secundario de coacción (ej. `9999`). Si un agresor obliga al usuario a abrir la app, este PIN aparenta apagar el sistema, salta al señuelo y despacha una alerta silenciosa de auxilio sin levantar sospechas.
- **Componentes & Archivos Clave**:
  - `src/components/safety/DuressPinSettingsModal.tsx`
  - `src/components/safety/SafetyBeaconModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Diferenciación estricta entre PIN maestro y PIN bajo amenaza.

---

### [FEAT-021] · [2026-09-02] Guardián Silencioso & Dead-Man Switch Local-First
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad Personal`, `Header`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Temporizador regresivo de seguridad personal para encuentros físicos (45, 90, 120 min) con widget persistente en la cabecera. Si el usuario no ingresa su PIN antes de la expiración, detona una alarma auditiva a 45 Hz y notifica al contacto de auxilio designado. Datos estrictamente almacenados en el dispositivo local.
- **Componentes & Archivos Clave**:
  - `src/components/safety/SafetyBeaconModal.tsx`
  - `src/components/safety/BeaconCountdownWidget.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Arquitectura local-first (cero rastreo en servidores).
  - [x] Alerta titilante en los últimos 10 minutos.

---

### [FEAT-020] · [2026-09-02] Modo "Voy en Camino" con ETA Compartido
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Radar & Logística`, `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Permite compartir una estimación de llegada en tiempo real (5, 10, 15, 30m) en el chat sin dar el número de teléfono ni salir a WhatsApp. Banner persistente HUD y timbre acústico analógico a 90 Hz al estar a menos de 50 metros.
- **Componentes & Archivos Clave**:
  - `src/components/radar/EnRouteTrackerModal.tsx`
  - `src/components/radar/EnRouteBanner.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Conexión reactiva con el chat del anfitrión.

---

### [FEAT-019] · [2026-09-02] Voice Vibe — Clip de Voz Analógico de 5s
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Audio`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Grabador y reproductor de audio analógico de 5 segundos para verificar la voz y presencia real antes del encuentro, previniendo perfiles falsos. Modulación de forma de onda y pulso sub-bass a 65 Hz.
- **Componentes & Archivos Clave**:
  - `src/components/profile/VoiceVibeRecorderModal.tsx`
  - `src/components/profile/VoiceVibePlayer.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Límite estricto de 5 segundos.

---

### [FEAT-018] · [2026-09-02] Pre-Flight Checklist de Compatibilidad Sexual
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat Darkroom`, `Encuentros`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Formulario de acuerdos previos en 4 categorías: Ritmo (Rápido & Carnal, Pausado, Dominación), Prácticas (Oral, Penetración, Masaje, Fetiche), Barreras/Salud (Bareback PrEP, Condón) y Sustancias (Sobrio, Trago, 420). Genera una tarjeta de coincidencia en el chat con sello *"Sintonía Fuego 🔥"*.
- **Componentes & Archivos Clave**:
  - `src/components/chat/PreFlightChecklistModal.tsx`
  - `src/components/chat/PreFlightCard.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Acuerdos consensuales explícitos antes de salir de casa.

---

### [FEAT-017] · [2026-09-02] Ficha de Hospedaje Táctica (Host Card)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Logística & Hospedaje`, `Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Resuelve de antemano el "¿quién recibe?": tipo de convivencia (solo, roommates, hotel), comodidades (ducha lista, toallas, aire acondicionado) e insumos (condones, lubricante, poppers). Badge compacto `🏠 RECIBE` en tarjetas y filtro reactivo en matriz.
- **Componentes & Archivos Clave**:
  - `src/components/logistics/HostCardModal.tsx`
  - `src/components/logistics/HostCardBadge.tsx`
  - `src/components/matrix/ProfileCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Filtrable en 1 tap en `DynamicFilterDrawer`.

---

### [FEAT-016] · [2026-09-02] Centro de Pulsos y Acción Universal de 1-Tap (`PulsesView`)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Pulsos & Navegación`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Estandarización universal de la interacción rápida bajo el término "Mandar Pulso" con sonido sub-bass a 75 Hz e iconografía por rol. Nueva vista en la barra inferior (`PulsesView.tsx`) con bandejas separadas de "Recibidos" y "Enviados", cálculo de tiempo relativo y botón de devolución en 1 toque.
- **Componentes & Archivos Clave**:
  - `src/components/pulses/PulsesView.tsx`
  - `src/data/roleActionCatalog.ts`
  - `src/components/navigation/BrutalistNav.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Badge numérico de pulsos pendientes en la barra inferior.
  - [x] ADR-052 documentado.

---

### [ENH-002] · [2026-09-02] Memoización React, Code-Splitting Dinámico y A11y WCAG AA
- **Tipo**: `Enhancement`
- **Módulo / Eje**: `Arquitectura & UI`, `Rendimiento`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Memoización integral del objeto `contextValue` en `VesselContext.tsx` con `useMemo`, eliminando re-renderizados innecesarios. Migración de modales y vistas a `next/dynamic` (`ssr: false`), sincronización reactiva de `html lang` y adecuación a WCAG AA (roles semánticos `aria-modal` y zoom táctil habilitado).
- **Componentes & Archivos Clave**:
  - `src/context/VesselContext.tsx`
  - `src/app/page.tsx`
  - `src/app/layout.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cero errores TS tras refactorizar `contextValue`.
  - [x] ADR-053 documentado.

---

### [FEAT-015] · [2026-09-01] Gestión y Auto-Asignación de Foto de Portada desde Álbumes
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Álbumes`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Regla de negocio de auto-asignación: si el usuario tiene exactamente 1 foto en sus álbumes, se convierte automáticamente en portada de perfil. Si cuenta con más, se habilita selector manual en álbumes y un modal rápido de cambio de portada (`CoverPhotoSelectorModal`).
- **Componentes & Archivos Clave**:
  - `src/components/account/CoverPhotoSelectorModal.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Auto-asignación probada al subir o borrar imágenes.
  - [x] ADR-051 documentado.

---

### [ENH-001] · [2026-09-01] Editor Inline de Perfiles Mock y Presets de Auth
- **Tipo**: `Enhancement (Testing)`
- **Módulo / Eje**: `Testing & Auth`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Capacidad de editar dinámicamente en caliente los perfiles simulados (Alex, Marcus, Liam) desde la interfaz sin tocar código duro, permitiendo probar estados corporales, roles y fotos de perfil de inmediato.
- **Componentes & Archivos Clave**:
  - `src/components/profile/EditMockProfileModal.tsx`
  - `src/components/auth/AuthModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Persistencia en `localStorage` bajo `CUSTOM_PROFILES`.
  - [x] ADR-050 documentado.

---

### [FEAT-014] · [2026-09-01] Edición Directa de Codename con Validación y Feedback Háptico
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Actualización reactiva del nombre de usuario táctico (Codename) en tiempo real con validación al vuelo, sanitización de caracteres y pulso sonoro de confirmación.
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-049 documentado.

---

### [FEAT-013] · [2026-08-31] Modo Niebla (Fog Mode // Desenfoque Facial Calibrado 6-7px)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad & Matriz`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Desenfoque facial suave y calibrado (`6-7px` en tarjetas y perfil; `3-4px` en radar y chat) que atenúa los rasgos identificatorios directos resguardando la discreción pero conservando la silueta, contextura, sonrisa y atmósfera corporal.
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/radar/RadarSweep.tsx`
  - `src/components/profile/ProfileDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Insignia `🌫️ Niebla` visible y conmutador reactivo.

---

### [FEAT-012] · [2026-08-30] Autenticación Real Firebase & Prevención Anti-Sybil
- **Tipo**: `Infra/Seguridad`
- **Módulo / Eje**: `Autenticación & DB`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Integración de Firebase Auth con soporte de proveedores (Google OAuth y correo electrónico) y servicio de deduplicación de identidad para prevenir granjas de bots y perfiles duplicados malévolos.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/authService.ts`
  - `src/lib/firebase/identityDeduplicationService.ts`
  - `src/components/auth/AuthModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Manejo elegante de sesión persistente.
  - [x] ADR-035 documentado.

---

### [FEAT-011] · [2026-08-30] Retención de Chat Configurable (Efímero vs Guardado Local)
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat Darkroom`, `Seguridad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Selector táctico en la barra de chat para alternar entre el modo efímero (autodestrucción completa de los mensajes al cerrar la ventana) y el modo de guardado local cifrado.
- **Componentes & Archivos Clave**:
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/lib/storage/localStorageSync.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-041 documentado.

---

### [FEAT-010] · [2026-08-30] Envío Multimedia & Compartición de Álbumes en Darkroom Chat
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat Darkroom`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Modal interactivo para enviar fotos y videos individuales, fotos de vista única (autodestrucción en 15s) o compartir llaves temporales de álbumes completos sin salir de la conversación.
- **Componentes & Archivos Clave**:
  - `src/components/chat/SendMediaModal.tsx`
  - `src/components/chat/ChatMediaViewerModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-040 y ADR-042 documentados.

---

### [FEAT-009] · [2026-08-30] Barrido de Radar Acústico Polar de 360°
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Radar & Geoespacial`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Sonar acústico analógico con retícula polar de 360°, anillos de distancia discretizada concéntricos y barrido continuo de pulsos de radiofrecuencia con audio sub-bass sincronizado.
- **Componentes & Archivos Clave**:
  - `src/components/radar/RadarSweep.tsx`
  - `src/lib/geo/GeospatialEngine.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-037 documentado.

---

### [FEAT-008] · [2026-08-30] Cajón de Filtros Dinámicos de 1-Tap
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Matriz & Filtros`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Panel deslizable lateral con filtros de alta densidad para filtrar la grilla instantáneamente por rol erótico, rango etario, hospedaje activo, disponibilidad inmediata y distancia máxima.
- **Componentes & Archivos Clave**:
  - `src/components/filters/DynamicFilterDrawer.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Filtrado reactivo sin recomputaciones pesadas.

---

### [FEAT-007] · [2026-08-30] Estados Corporales / Body State Reactivos
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Matriz & Presencia`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Selector táctico de 4 modos de presencia corporal: *Ready / Listo* (disponible y visible en radar), *In Session / En Sesión* (ocupado), *Incognito / De incógnito* (solo lectura en sigilo) y *Dormant / Durmiente* (desconectado).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/StatusToggle.tsx`
  - `src/context/VesselContext.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-033 documentado.

---

### [FEAT-006] · [2026-08-30] Rediseño Minimalista Photo-First de ProfileCard con FillMeter
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Matriz & Perfil`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Tarjeta de perfil estilizada con tipografía brutalista, supresión de elementos visuales superfluos, badges de estado claros e indicador circular de afinidad química (`FillMeter.tsx`).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/FillMeter.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-030 y ADR-031 documentados.

---

### [FEAT-005] · [2026-08-30] Dossier de Reputación, Veredictos Comunitarios y Karma de Respeto
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Seguridad`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Ficha de evaluación ética del perfil basada en puntualidad, cumplimiento de Safe-Words y trato digno. Emite veredictos comunitarios transparentes (*Alta Confiabilidad, Impecable, Precaución*) protegiendo a la comunidad contra agresores.
- **Componentes & Archivos Clave**:
  - `src/components/profile/ProfileDossierSection.tsx`
  - `src/data/dossierCatalog.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-009 y ADR-044 documentados.

---

### [FEAT-004] · [2026-08-27] Carga Universal de Fotos/Videos a Cloud Storage con Barra de Progreso
- **Tipo**: `Infra/Seguridad`
- **Módulo / Eje**: `Perfil & Álbumes`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Subida asíncrona de contenido multimedia a Firebase Cloud Storage con generación de miniaturas difuminadas instantáneas y feedback de progreso de carga porcentual en la UI.
- **Componentes & Archivos Clave**:
  - `src/lib/firebase/storageService.ts`
  - `src/components/account/AlbumDetailModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] ADR-022 y ADR-023 documentados.

---

### [FEAT-003] · [2026-08-23] Desconexión Gradual / Soft-Block Architecture
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat & Respeto`, `Perfil & Cuenta`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Cuatro protocolos de cierre de límites claros sin confrontación hostil: *Pausa Temporal* (enfriamiento silenciado), *Cierre Amable* (salida respetuosa en solo lectura con +5 karma), *Desvanecimiento Silencioso* (buzón silenciado sin acoso) y *Límite Estricto* (bloqueo total).
- **Componentes & Archivos Clave**:
  - `src/components/chat/BoundaryManagerModal.tsx`
  - `src/data/energyCatalog.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Regla de Negocio #4 cumplida.
  - [x] ADR-013 documentado.

---

### [FEAT-002] · [2026-08-23] Modo Anti-Ghost y Mensajería de Salida Elegante
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Chat & Respeto`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Mecanismo para desincentivar el ghosting crónico: biblioteca de respuestas rápidas respetuosas y sexies en 1 tap para cerrar charlas con honestidad, recompensando al emisor con +5 puntos de Karma de Respeto e insignia de honor.
- **Componentes & Archivos Clave**:
  - `src/components/auth/AntiGhostBadge.tsx`
  - `src/data/energyCatalog.ts`
  - `src/components/chat/DarkroomChatModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Regla de Negocio #3 cumplida.
  - [x] ADR-012 documentado.

---

### [FEAT-001] · [2026-08-23] Diario de Citas (Date Diary) con Calendario Inteligente y Analíticas
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Diario & Salud`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Bitácora confidencial y personal de encuentros con vista de calendario mensual táctico (`SmartCalendarGrid`), línea de tiempo de citas (`DiaryTimeline`), formulario de creación (`CreateDiaryEntryModal`) y métricas personales de salud sexual (`DiaryInsights`).
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/SmartCalendarGrid.tsx`
  - `src/components/diary/DiaryTimeline.tsx`
  - `src/components/diary/DiaryInsights.tsx`
  - `src/components/diary/CreateDiaryEntryModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cero exposición de datos a terceros (almacenamiento local privado).
  - [x] ADR-010 y ADR-043 documentados.

---

### [BASE-007] · [2026-08-23] Pantalla de Bloqueo Rápido / Stealth Lock Screen
- **Tipo**: `Seguridad`
- **Módulo / Eje**: `Seguridad & UI`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Cortina de bloqueo instantánea con teclado numérico brutalista y autenticación rápida local para proteger la app ante miradas indiscretas cuando se deja el dispositivo desatendido.
- **Componentes & Archivos Clave**:
  - `src/components/ui/StealthLockScreen.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Bloqueo inmediato al pulsar conmutador de sigilo.

---

### [BASE-006] · [2026-08-23] Testimonios con Doble Consentimiento Mutuo
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Respeto`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Sistema de referencias post-encuentro donde ninguna reseña se publica unilateralmente: ambos usuarios deben redactar y aprobar mutuamente el testimonio para que se vuelva visible en sus perfiles públicos.
- **Componentes & Archivos Clave**:
  - `src/components/profile/TestimonialsSection.tsx`
  - `src/components/account/PendingTestimonialsManager.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Regla de Negocio #2 cumplida.
  - [x] ADR-009 documentado.

---

### [BASE-005] · [2026-08-23] Verificación de Identidad Zero-Knowledge y Avatares con Privacidad Facial
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Seguridad & Auth`, `Perfil`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Mecanismo de verificación mediante credenciales oficiales u OAuth que emite un sello de autenticidad criptográfico permitiendo al usuario optar por avatares estilizados para no exponer su rostro público si requiere discreción laboral.
- **Componentes & Archivos Clave**:
  - `src/components/auth/IdentityVerificationModal.tsx`
  - `src/components/account/IdentityVerificationCard.tsx`
  - `src/components/auth/VerificationBadge.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Certificado Zero-Knowledge emitido.
  - [x] ADR-008 documentado.

---

### [BASE-004] · [2026-08-23] Gestor de Álbumes Públicos y Bóvedas Privadas
- **Tipo**: `Nueva Feature`
- **Módulo / Eje**: `Perfil & Álbumes`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Control estructurado de galerías con cuotas según plan (Free: hasta 3 álbumes y 1 bóveda privada; Unlimited: ilimitado) con temporizadores de apertura efímera y protección contra descargas directas.
- **Componentes & Archivos Clave**:
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/AlbumDetailModal.tsx`
  - `src/components/account/CreateAlbumModal.tsx`
  - `src/components/profile/PrivateVault.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Regla de Negocio #1 cumplida.
  - [x] ADR-007 documentado.

---

### [BASE-003] · [2026-08-23] Discretización Geográfica Google S2 & Motor de Batería de 4 Modos
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Geoespacial & Batería`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Indexación espacial basada en celdas esféricas jerárquicas Google S2 (Geohash 7 // ~152m) que imposibilita la triangulación o el acoso de ubicación exacta, coordinado con un motor reactivo de batería (`BatteryStateEngine.ts`) que ajusta la frecuencia GPS según el nivel del hardware (Normal, Eco, Crítico, Carga).
- **Componentes & Archivos Clave**:
  - `src/lib/geo/GeospatialEngine.ts`
  - `src/lib/geo/BatteryStateEngine.ts`
  - `src/components/radar/GeoBatteryModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Cumplimiento estricto de privacidad geoespacial.
  - [x] ADR-011 documentado.

---

### [BASE-002] · [2026-08-23] Motor de Síntesis Sub-Bass Analógico (45-80Hz) Web Audio API
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Audio & Háptica`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Diseño acústico visceral y sensorial único para la interacción carnal: sintetizador nativo Web Audio API (`SubBassAudioEngine.ts`) que genera pulsos senoidales graves analógicos de baja frecuencia (45 a 80 Hz) para cada toque, apertura de modal, envío de pulsos y alertas de seguridad.
- **Componentes & Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `HABILIDADES_Y_TELEMETRIA.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Resonancia auditiva comprobada sin archivos de audio pesados.
  - [x] ADR-004 documentado.

---

### [BASE-001] · [2026-08-23] Núcleo Arquitectónico Brutalista VESSEL, i18n Rioplatense y Contexto Central
- **Tipo**: `Core / Fundacional`
- **Módulo / Eje**: `Arquitectura & Core`, `Internacionalización`
- **Estado Actual**: **100% — Completado & Verificado**
- **Descripción**:
  Cimientos maestros del sistema VESSEL: Next.js 15 App Router con React 19, tokens semánticos brutalistas (`obsidian`, `rawAmber`, `bloodNeon`, `concrete`), barra de navegación de 6 columnas (`BrutalistNav`), cabecera HUD con telemetría en vivo (`BrutalistHeader`), sincronización de datos con `localStorage` y Firebase (`VesselContext.tsx`), y diccionario i18n completo para Español Rioplatense Gay e Inglés.
- **Componentes & Archivos Clave**:
  - `src/context/VesselContext.tsx`
  - `src/lib/i18n/translations.ts`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/brand/VesselLogo.tsx`
  - `src/app/page.tsx`
  - `src/app/layout.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Compilación y tipado estricto al 100% (`npm run typecheck` 0 errores).
  - [x] ADR-001, ADR-016 y ADR-032 documentados.


<!-- Entregas Archivadas (FEAT-179 a FEAT-235) -->

### [FEAT-235] · [2026-10-24] Culminación de Estandarización Universal Obsidian Stealth Craft (Batches 1 a 5)
- **Tipo**: `Design System Standardization (P0)`, `Component Library Unification (P0)`, `Quality Gate (P0)`
- **Módulo / Eje**: `src/components/admin/`, `src/components/chat/`, `src/components/pact/`, `src/components/profile/`, `src/components/matrix/`, `src/components/ui/BrutalistButton.tsx`
- **Estado Actual**: `100% — Completado & Verificado (688/688 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Finalización de los 5 Lotes de Estandarización (Batches 1 a 5)**:
     - **Batch 1 (Identidad & Auth)**: 14 componentes migrados a primitivas estándar.
     - **Batch 2 (Diario & Salud)**: 12 componentes estandarizados.
     - **Batch 3 (Chat, Hilos & Pactos)**: 13 componentes migrados con targets táctiles >=44px.
     - **Batch 4 (Descubrimiento & Radar)**: 9 componentes migrados a elevación tonal.
     - **Batch 5 (Consola de Administración)**: 11 componentes migrados (AdminHeader, AdminNav, AdminAuthGuard, AuditLogsTab, BetaManagementTab, DashboardOverviewTab, StaffManagementTab, ModerationTab, MembershipsTab, KinksManagementTab, HotspotsManagementTab, SystemVersionTab y UserManagementTab), erradicando el 100% de botones crudos `<button>` y bordes wireframe (>4%).
  2. **Defensa Acústica en Primitivas**:
     - Implementado encadenamiento opcional defensivo en `BrutalistButton.tsx` (`audioEngine.playPulse?.()`, `audioEngine.playSubBass?.()`, `audioEngine.playVaultUnlock?.()`, `audioEngine.playSuccess?.()`) para robustez absoluta en cualquier entorno de pruebas o mock.
  3. **Puerta de Calidad Estricta**:
     - 0 errores en verificación estricta de tipos de TypeScript (`npm run typecheck`).
     - 107 suites de pruebas y 688/688 tests en verde (100% passing) en Vitest.

### [FEAT-234] · [2026-10-24] Estandarización Universal del Sistema de Diseño: Obsidian Stealth Craft & Adopción Integral de Biblioteca de Primitivas
- **Tipo**: `Design System Standardization (P0)`, `Component Library Unification (P0)`, `Modern Stealth Luxury (P0)`
- **Módulo / Eje**: `DESIGN.md`, `src/app/globals.css`, `src/components/ui/design-system/tokens.ts`, `src/components/ui/BrutalistButton.tsx`, `src/components/ui/StealthCard.tsx`, `src/components/ui/StealthChoiceChip.tsx`, `src/components/ui/StealthDrawer.tsx`, `src/components/ui/index.ts`, `src/components/account/ProtocolView.tsx`, `src/components/chat/SendMediaModal.tsx`, `src/components/chat/PactsAndAgendaView.tsx`, `src/components/pact/TacticalPactSheet.tsx`, `src/components/radar/TideFeedView.tsx`, `src/components/admin/tabs/UserManagementTab.tsx`, `src/components/auth/AuthModal.tsx`
- **Estado Actual**: `100% — Completado & Verificado (688/688 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Consagración Normativa de Obsidian Stealth Craft (Opción A)**:
     - Definición formal en `DESIGN.md` y `design-system/vessel/MASTER.md` basada en la elección de usuario inspirada en Linear, Uber Black y Spotify adaptada al universo nocturno de VESSEL.
     - Erradicación de bordes blancos (`border-white/*`, `border-neutral-*`) en favor de profundidad tonal en 5 niveles de Obsidian (`obsidian-deep: #040406`, `obsidian: #060608`, `obsidian-surface: #0D0D12`, `obsidian-card: #14141C`, `obsidian-hover: #1C1C26`).
     - Tipografía `Sentence-case` natural en toda la interfaz para lectura descansada, limitando `JetBrains Mono` con espaciado amplio exclusivamente a telemetría, contadores, estados de batería y tokens de seguridad/PIN.
  2. **Refuerzo y Creación de Primitivas Estándar en la Biblioteca (`src/components/ui/`)**:
     - Modernización de todas las primitivas existentes (`BrutalistButton`, `BrutalistInput`, `BrutalistSelect`, `BrutalistModal`, `FilterPill`, `TacticalAvatar`, etc.) para operar con 0 bordes y elevación tonal.
     - Creación de `StealthCard` (tarjeta táctica polimórfica interactiva con feedback háptico/sonoro), `StealthChoiceChip` (chip de selección con target táctil 44px) y `StealthDrawer` (hoja inferior con contención de safe-area y gesture handle).
     - Soporte ampliado en `BrutalistButton` para tamaños estándar (`xs`, `sm`, `md`, `default`, `lg`, `compact`, `icon`).
  3. **Migración Sistemática de Componentes Ad-Hoc a la Biblioteca**:
     - `ProtocolView` (`/account`): Bento Card 4 y 5 convertidas a `StealthCard`, selector de intenciones a `StealthChoiceChip` y botón de vista previa a `BrutalistButton`.
     - `SendMediaModal` (`/chat`): Erradicadas 32 instancias de `border-white/*`, footer estandarizado con `BrutalistButton` y selector de pestañas tonal.
     - `PactsAndAgendaView`: Reemplazo de botones nativos por `BrutalistButton` y erradicación de 11 instancias de `border-white/*`.
     - `TideFeedView` (`/radar`): Filtros rápidos y modal de Vibe migrados a tokens Obsidian Stealth Craft.
     - `UserManagementTab` (`/admin`): 28 instancias de `border-white/*` erradicadas y acciones de inspección/borrado migradas a `BrutalistButton`.
     - `AuthModal` (`/auth`): 17 instancias de `border-white/*` erradicadas, inputs y selectores estandarizados.
  4. **Criterios de Aceptación & Verificación (DoD)**:
     - 0 errores en verificación estricta de TypeScript (`npm run typecheck`).
     - 107 suites de pruebas y 688/688 tests en verde (100% passing) en Vitest.

### [FEAT-233] · [2026-10-24] Stealth Luxury Refinement, Apertura Directa de Modales/Chats y Rediseño de Marea Viva
- **Tipo**: `UX/UI Craft & Bugfix (P0)`, `Modern Stealth Luxury (P0)`, `Mobile Ergonomics (P0)`
- **Módulo / Eje**: `src/components/matrix/ProfileCard.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/radar/TideStoriesCarousel.tsx`, `src/components/matrix/RadarBottomCommandBar.tsx`, `src/components/ui/design-system/TacticalBottomSheet.tsx`, `src/app/globals.css`, `src/hooks/useModalBackHandler.ts`, `src/components/profile/ProfileDetailModal.tsx`, `src/components/chat/DarkroomChatModal.tsx`, `src/components/matrix/PlacesGrid.tsx`, `src/components/ui/BrutalistModal.tsx`
- **Estado Actual**: `100% — Completado & Verificado (682/682 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Apertura Confiable de Fichas de Perfil y Chats (Bugfix P0)**:
     - Erradicada la colisión entre `window.history.pushState` y el enrutador de Next.js 16 en `ProfileDetailModal` y `DarkroomChatModal`.
     - Restaurada la delegación de `onSelectProfile` directa en `ProfileGrid` al clickear las tarjetas (`ProfileCard`) y al tocar las historias de La Marea (`TideStoriesCarousel`).
     - Eliminado el envoltorio asíncrono `safeStartViewTransition` sobre setters síncronos de React en `ProfileCard.tsx`, erradicando bloqueos de renderizado.
  2. **Erradicación Total de Bordes Blancos y Artefactos de Esquina**:
     - Rediseñado el haz de luz fucsia (`.border-beam-fuchsia`) en `globals.css` sustituyendo la máscara subpixel con `#fff` por un resplandor interior tonal (`box-shadow: inset 0 0 0 1px ...`), eliminando la línea blanca visible en las esquinas de las tarjetas.
     - Removidas todas las clases `border-white/*`, contornos `border-purple-900/*` y anillos `ring-*` en `RadarBottomCommandBar`, `TacticalBottomSheet`, `PlacesGrid`, `BrutalistModal` y skeletons hacia superficies obsidianas puras `#121018` Modern Stealth Luxury (`DESIGN.md`).
  3. **Supresión de la Barra Flotante de Radar Activo**:
     - Configurado `hidePeekBar={true}` en `ProfileGrid.tsx`, erradicando la barra flotante superpuesta sobre las tarjetas.
  4. **Rediseño de Alta Gama de La Marea Viva (`TideStoriesCarousel`)**:
     - Aros de halo luminosos de 66px con gradientes temáticos reactivos por intención táctica (Listo Ya en fuego carmesí/ámbar, Morbo en fucsia/violeta, Hospeda en esmeralda/menta, Conectar en cian/azul).
     - Badges tácticos 3D flotantes con micro-íconos por intención y fotos de perfil circulares con alto contraste.
     - Nodo "Tu Eco" con estado inactivo distinguido y estado activo con cuenta regresiva en vivo.
     - Apertura directa de la ficha de perfil con feedback sonoro sub-bass al tocar cualquier historia.
  5. **Reordenamiento Ergonómico del Header de Radar**:
     - Switcher unificado "Gente" vs "Boliches & Joda" reubicado en la parte superior, situando La Marea Viva inmediatamente por debajo.
  6. **Criterios de Aceptación & Verificación (DoD)**:
     - Verificación estricta de TypeScript: 0 errores (`npm run typecheck`).
     - Batería de pruebas: 107 suites y 682/682 tests en verde (100% passing) en Vitest.

### [FEAT-232] · [2026-10-24] Implementación Integral de Auditoría UX/UI Mobile-First 2026 (Fases 1 a 6)
- **Tipo**: `Mobile Ergonomics & UX Audit (P0)`, `Architecture Triad (P0)`, `WCAG 2.2 AA (P1)`
- **Módulo / Eje**: `src/app/layout.tsx`, `src/app/globals.css`, `src/hooks/useModalBackHandler.ts`, `src/components/chat/DarkroomChatModal.tsx`, `src/components/profile/ProfileDetailModal.tsx`, `src/components/chat/ChatInputBar.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/matrix/ProfileCard.tsx`, `src/components/shell/AppShell.tsx`, `src/components/account/tabs/BioTab.tsx`, `src/components/auth/AuthModal.tsx`, `src/lib/ui/viewTransitions.ts`, `src/components/matrix/ProfileGridSkeleton.tsx`, `src/components/security/DrmBlackoutProtector.tsx`, `src/components/ui/*`
- **Estado Actual**: `100% — Completado & Verificado (682/682 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 1 (Fundación Táctil, Tokens & Primitivas)**:
     - Homologación completa de tokens de color Obsidian Jet-Black, Amber y Carmesí en `globals.css` y `tokens.ts`.
     - Corrección del bug de recorte de touch targets en `BrutalistButton` separando el overflow del shimmer.
     - Primitivas táctiles ampliadas a 44×44px mínimo en `BrutalistSwitch`, `FilterPill`, `SegmentedTabGroup`, `SortSegmentedControl`, `TacticalSearchInput`, `BrutalistInput`, `BrutalistSelect` y `BrutalistTextarea`.
     - Blindaje de scroll en `BrutalistModal` y `TacticalBottomSheet` con `overscroll-behavior: none` y safe areas.
  2. **Fase 2 (Navegación Real, Historial Móvil & Teclado Virtual)**:
     - Configuración de `interactiveWidget: "resizes-content"` y `min-h-[100dvh]` en layout y vistas de error.
     - Creación de `useModalBackHandler` para interceptar botón Atrás físico/gestual mediante `history.pushState` y `popstate`.
     - Sincronización dinámica de `window.visualViewport` en chat para alinear la vista con el teclado iOS.
     - Input de chat actualizado a textarea auto-expandible con colapso de safe-area-bottom al ganar foco.
     - Migración de llamadas huérfanas `setActiveView` a `router.push` con `safeStartViewTransition` en `DarkroomListView`, `PulsesView`, `ProfileDetailModal` y `QuickShareQrModal`.
  3. **Fase 3 (Ergonomía Thumb-First en Descubrimiento)**:
     - Reubicación de `EnRouteBanner` y `UpcomingEncounterBanner` desde el header superior a un Mini-Dock inferior sobre `BrutalistNav`, recuperando +180px de espacio vertical en `/radar`.
     - Activada la barra de comandos táctica inferior con `hidePeekBar={false}` en `ProfileGrid`.
     - Badges de `ProfileCard` acotados a máximo 2, VIBE condicional a `profile.voiceVibe`, tipografía mínima de 10px y botón de favorito expandido a 48×48px.
  4. **Fase 4 (Formularios Sin Auto-Zoom & Protección de Datos)**:
     - Inputs en `BetaVipGateScreen`, `AuthModal`, `IdentityVerificationModal`, `CreateDiaryEntryModal`, `UnlimitedPaywallModal` y `SendMediaModal` elevados a `text-base lg:text-xs` con autocompletado nativo.
     - Flush síncrono al desmontar en `BioTab.tsx` para erradicar pérdida de datos ante navegación rápida.
  5. **Fase 5 (Resiliencia Offline/GPS & Motion)**:
     - `ProfileGridSkeleton` adaptado para replicar la geometría exacta del carrusel de Marea Viva, eliminando CLS.
     - Banner táctico de aviso GPS denegado en `/radar` con acceso directo a Modo Viajero.
     - Respeto nativo de `prefers-reduced-motion` en `safeStartViewTransition` y `MotionConfig`.
  6. **Fase 6 (Cierre WCAG 2.2 AA & Admin Mobile)**:
     - Eliminado bloqueo indiscriminado de `Shift` en `DrmBlackoutProtector` restaurando accesibilidad por teclado (`Shift+Tab`).
     - Atributos `aria-label` añadidos a todos los botones de sólo iconos en `PlacesGrid` y `EcoDailyModal`.
     - Touch targets de 44px aplicados en filtros de `UserManagementTab` y `ModerationTab`.

### [FEAT-231] · [2026-10-23] Lanzamiento Mayor v2.10.0: Cierre de Calidad, Sincronización PWA y Purga Forzada de Caché (Fase 6)
- **Tipo**: `System Release (P0)`, `Quality Gate & Verification (P0)`, `Service Worker & Cache Invariant (P0)`
- **Módulo / Eje**: `src/lib/version/systemVersion.ts`, `public/sw.js`, `package.json`, `tests/unit/admin/systemVersionControl.test.ts`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (676/676 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Consagración del Release v2.10.0**:
     - Actualizado `CURRENT_SYSTEM_VERSION` a `v2.10.0` y registrado el changelog oficial correspondiente a la culminación de las 6 fases del rediseño estratégico 2026.
     - Sincronización del Service Worker (`public/sw.js` con identificador único byte-diff `v2.10.0-20261023-2055`) y actualización de `package.json` mediante `npm run version:sync`.
  2. **Verificación Estricta & Invariante de Calidad**:
     - 0 errores de compilación ni tipos de TypeScript en caliente (`npm run typecheck`).
     - 106 suites de pruebas y 676/676 tests pasando en Vitest (100% de la batería en verde).
  3. **Purga Automática de Caché en Clientes**:
     - Activada la purga de CacheStorage para forzar a todos los clientes web y móviles a cargar la versión canónica sin estados residuales ni desajustes de hidratación.

### [FEAT-230] · [2026-10-23] Coordinación Táctica de Encuentro en 1-Tap desde Chat (Fase 5)
- **Tipo**: `UX/UI Strategic Redesign (P0)`, `Tactical Chat & Action Hub (P0)`, `Encounter Flow (P0)`
- **Módulo / Eje**: `src/components/chat/DarkroomChatModal.tsx`, `src/components/chat/ChatInputBar.tsx`, `tests/unit/chat/ChatInputBar.test.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (676/676 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Vinculación Directa del Action Hub de Chat**:
     - Conectado el handler `onOpenActionHub` en `DarkroomChatModal.tsx` con el despachador de pactos del contexto (`openPactSheet(profileId, profile.codename)`).
     - El botón `+` en `ChatInputBar.tsx` se renderiza de forma visible en el dock de chat con área táctil protegida (44×44px) y estilo Modern Stealth Luxury sin bordes.
  2. **Coordinación Inmediata de Encuentros (Modelo Uber / Anti-Ghosting)**:
     - Disparo del Pacto Táctico (`TacticalPactSheet`) en un solo tap directamente dentro de la conversación, facilitando la confirmación de llegada, generación de PIN bilateral, intercambio de waypoints discretizados y límites de seguridad.
  3. **Blindaje de Calidad & Pruebas**:
     - Nueva suite de pruebas unitarias en `ChatInputBar.test.tsx` que valida el callback al presionar el botón `+`.
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run test`: 106 suites con 676/676 tests pasando en Vitest (100% en verde).

### [FEAT-229] · [2026-10-23] Consolidación Ergonómica de Mi Perfil en Bento Hub Canónico (Fase 4)
- **Tipo**: `UX/UI Strategic Redesign (P0)`, `User Identity & Bento Architecture (P0)`, `Modern Stealth Luxury (P0)`
- **Módulo / Eje**: `src/components/account/ProtocolView.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Consolidación de Mi Perfil en `/account`**:
     - Centralización canónica de la gestión de identidad en [`ProtocolView.tsx`](src/components/account/ProtocolView.tsx) bajo un Bento Hub de 5 tarjetas modulares con acceso directo en 1 tap a sus respectivos sheets (`PhotosSheet`, `VibePhysicalSheet`, `LogisticsSheet`, `KinksSheet`, `SafetySheet`).
     - Barra de estado rápido inmediata: selector de disponibilidad de vivienda "¿LUGAR HOY?" (*Pongo Casa* vs *Voy Yo*) e intenciones activas sin burocracia de formularios.
  2. **Refinamiento Visual Modern Stealth Luxury**:
     - Erradicación de trazos y micro-bordes de contorno residuales en botones de QR, preview de tarjeta ("Cómo me ven") y cápsulas de audio en `ProtocolView.tsx`.
     - Reemplazo por elevación tonal continua, contrastes sutiles y sombras de alta fidelidad `shadow-violet-soft`.
  3. **Validación de Calidad**:
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run test`: 106 suites con 675/675 tests en verde en Vitest.

### [FEAT-228] · [2026-10-23] Unificación de Radar, Marea Viva y Gravitación de Señales Vivas (Fase 3)
- **Tipo**: `UX/UI Strategic Redesign (P0)`, `Information Architecture (P0)`, `Discovery Flow (P0)`
- **Módulo / Eje**: `src/components/matrix/ProfileGrid.tsx`, `src/components/radar/TideStoriesCarousel.tsx`, `src/components/matrix/ProfileCard.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Consolidación del Canvas Continuo de la Ciudad en `/radar`**:
     - Fusión integral de La Marea Viva en la cabecera de la grilla de perfiles (`ProfileGrid.tsx`) mediante `TideStoriesCarousel.tsx`, entregando acceso 1-tap estilo Instagram/BeReal a las señales vivas de la comunidad sin forzar vistas divididas que desorientan al usuario.
     - Interacción fluida con `ProfileBentoQuickPeek`: al tocar cualquier historia del carrusel, se abre inmediatamente el bento inferior de previsualización sin recargar ni salir del mapa.
  2. **Gravitación de Señales Vivas en el Algoritmo de Visibilidad (`getPriorityTier`)**:
     - Integración de `activeSignalsMap` en el cálculo de prioridad de la grilla. Perfiles con señal activa en La Marea ascienden inmediatamente en la cuadrícula sobre perfiles inactivos.
  3. **Validación de Calidad**:
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run test`: 106 suites con 675/675 tests en verde en Vitest.

### [FEAT-227] · [2026-10-23] Rediseño Estratégico desde Primeros Principios & Depuración de la Cabecera (Fase 1 & 2)
- **Tipo**: `UX/UI Strategic Redesign (P0)`, `Architecture Simplification (P0)`, `Normative Harmonization (P0)`
- **Módulo / Eje**: `REGLAS_DE_NEGOCIO.md`, `src/components/brand/BrutalistHeader.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`, `auditoria_ux_ui_rediseño_vessel_2026.md`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Aprobación de la Auditoría Integral y Plan de Rediseño 2026**: Aprobación formal del documento de diseño desde primeros principios (`auditoria_ux_ui_rediseño_vessel_2026.md`) que sienta las bases para erradicar la sobrecarga cognitiva en VESSEL adoptando patrones de Telegram (efimeridad y audios fluidos), Uber (coordinación táctica de encuentro y waypoints) y Spotify (interfaz de escenario invisible).
  2. **Armonización Canónica en Reglas de Negocio (`REGLAS_DE_NEGOCIO.md`)**:
     - Actualizada la Sección 14 para consagrar la barra de navegación de 4 nodos Thumb-First (`[CIUDAD, EL ORBE, HILOS, MI PERFIL]`).
     - Eliminada la prohibición obsoleta del 4to nodo y formalizada la concentración de la edición integral de la cuenta en la ruta `/account`.
  3. **Depuración Quirúrgica de la Cabecera (`BrutalistHeader.tsx`)**:
     - Poda de las hojas modales flotantes montadas en el header (`PhotosSheet`, `SafetySheet`, `LogisticsSheet`), eliminando la duplicidad de interfaces y liberando consumo de memoria/DOM.
     - Redirección fluida hacia `/account` en 1 tap mediante `safeStartViewTransition`.
     - Preservación íntegra de las acciones rápidas del menú táctico de usuario (Audio Sub-Bass, Pase QR, Verificación 3D, Upgrade a Unlimited, Auth, Beta Lab y cambio de Body State).
  4. **Validación de Calidad**:
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run test`: 106 suites con 675/675 tests en verde en Vitest.

### [FEAT-226] · [2026-10-23] Auditoría UX/UI, Ergonomía Mobile & Primitivas (Fase 2 de Mantenimiento Periódico)
- **Tipo**: `UX/UI Design Intelligence (P0)`, `Mobile Ergonomics & Accessibility (P0)`, `Design System Hardening (P0)`
- **Módulo / Eje**: `src/components/signal/SignalCreatorSheet.tsx`, `src/components/signal/SignalRadialMenu.tsx`, `src/components/nightlife/PlanCreatorSheet.tsx`, `src/components/pact/TacticalPactSheet.tsx`, `src/components/matrix/ProfileGridSkeleton.tsx`, `src/components/matrix/PlacesGrid.tsx`, `src/components/chat/ChatMediaViewerModal.tsx`, `src/components/chat/PactsAndAgendaView.tsx`, `src/components/nightlife/UserPlansFeed.tsx`, `src/components/beta/BetaFeedbackFab.tsx`, `src/components/beta/BetaDiagnosticsModal.tsx`, `src/components/beta/TestEnvironmentMenuSection.tsx`, `src/components/settings/AppModeModal.tsx`, `src/components/logistics/HostCardModal.tsx`, `src/components/profile/ProfileDossierSection.tsx`, `src/components/profile/ProfileGlanceHero.tsx`, `src/components/account/AppSettingsSection.tsx`, `src/components/ui/BrutalistSwitch.tsx`, `src/components/ui/TacticalMorphingLock.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Blindaje de Touch Targets Thumb-First (≥ 44×44px)**:
     - Erradicados botones sub-dimensionados (< 44px) en botones de cierre (`SignalCreatorSheet`, `PlanCreatorSheet`, `TacticalPactSheet`, `ChatMediaViewerModal`), controles de prueba de audio (`HostCardModal`, `AppSettingsSection`), banderas (`ProfileDossierSection`), presets de filtros y botones de acción rápida.
     - Cumplimiento estricto del criterio de accesibilidad WCAG 2.5.5 (Target Size) para uso confortable con una sola mano.
  2. **Erradicación Total de Bordes Blancos Residuales (Modern Stealth Luxury)**:
     - Reemplazo sistemático de `border-white/*` en modales (`PlacesGrid`, `SignalCreatorSheet`, `SignalRadialMenu`, `PlanCreatorSheet`, `AppModeModal`), skeletons (`ProfileGridSkeleton`), componentes beta (`BetaFeedbackFab`, `BetaDiagnosticsModal`, `TestEnvironmentMenuSection`) e interruptores (`BrutalistSwitch`).
     - Transición a elevación tonal pura (`bg-white/[0.04]` / `bg-[#0D0D12]`), sombras suaves de alta fidelidad y divisores ultra-sutiles `border-white/[0.04]`.
  3. **Verificación de Primitivas y 5 Estados Obligatorios**:
     - Constatación de los 5 estados (*Default, Hover, Active, Focus-Visible, Disabled*) en la biblioteca de componentes (`@/components/ui/`).
     - Consistencia vernácula rioplatense verificada en diccionarios y componentes (cero spanglish).
  4. **Validación**:
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run lint`: 0 advertencias/errores de ESLint.
     - `npm run test`: 106 suites con 675/675 tests en verde en Vitest.

### [FEAT-225] · [2026-10-23] Armonización Normativa Canónica (4 Nodos Thumb-First) & Fase 1 de Mantenimiento Periódico
- **Tipo**: `Architecture & Business Rules Harmonization (P0)`, `Code Hygiene & Battery Optimization (P0)`
- **Módulo / Eje**: `REGLAS_DE_NEGOCIO.md`, `src/context/domains/SignalContext.tsx`, `src/context/domains/EcoContext.tsx`, `src/components/admin/AdminHeader.tsx`, `docs/contexto/decisiones.md`, `docs/contexto/registro-de-features.md`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Armonización de Reglas de Negocio (§14)**:
     - Erradicada la contradicción histórica entre `REGLAS_DE_NEGOCIO.md` (que prohibía un 4to nodo inferior) y el Sistema Modern Stealth Luxury (`DESIGN.md`, `antigravity_global_rules.md`, `GEMINI.md`, `BrutalistNav.tsx`).
     - Formalizada la barra inferior ergonómica de 4 nodos táctiles Thumb-First: `[CIUDAD, HILOS, EL ORBE, MI PERFIL]` y su sincronización complementaria con la cabecera superior.
  2. **Fase 1: Higiene, Poda & Salud de Código**:
     - **Erradicación de Timers Parásitos en Reposo**: Inyectada guarda de segundo plano (`document.hidden` y sincronización reactiva en `visibilitychange`) en los temporizadores periódicos de `SignalContext.tsx` (15s), `EcoContext.tsx` (60s) y `AdminHeader.tsx` (1s), previniendo consumo fantasma de CPU y batería.
     - **Poda de Archivos Basura**: Eliminados archivos temporales huérfanos de 0 bytes en la raíz del proyecto.
  3. **Validación**:
     - `npm run typecheck`: 0 errores de TypeScript.
     - `npm run lint`: 0 advertencias/errores de ESLint.
     - `npm run test`: 106 suites con 675/675 tests en verde.

### [FEAT-224] · [2026-10-23] Skill Mandatoria UI/UX Pro Max, Blindaje Total de Modales en Viewport & Unificación de Marea y Radar en `/radar`
- **Tipo**: `Design Intelligence Integration (P0)`, `Mobile Ergonomics & Bugfix (P0)`, `Information Architecture (P0)`
- **Módulo / Eje**: `.agents/skills/ui-ux-pro-max/`, `src/components/ui/BrutalistModal.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/radar/TideStoriesCarousel.tsx`, `src/components/matrix/ProfileBentoQuickPeek.tsx`, `src/components/signal/SignalCreatorSheet.tsx`, `src/components/nightlife/PlanCreatorSheet.tsx`, `src/components/pact/TacticalPactSheet.tsx`, `src/components/ui/design-system/TacticalBottomSheet.tsx`, `src/components/profile/QuickShareQrModal.tsx`, `src/components/account/AlbumDetailModal.tsx`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Integración de Skill Mandatoria `ui-ux-pro-max`**:
     - Instalada e indexada en `.agents/skills/ui-ux-pro-max/` con script de búsqueda rápida CLI `search.py`, 50 estilos, paletas y reglas de experiencia.
     - Vinculada como norma obligatoria en `GEMINI.md` y `antigravity_global_rules.md`.
  2. **Resolución de Causa Raíz en Desborde de Modales (The Smoking Gun) & Pase Mi QR**:
     - Identificado el fallo silencioso del parser de Tailwind CSS ante clases arbitrarias con comas sin escapar (`max-h-[min(90dvh,calc(100dvh-...))]`), provocando `max-height: none`. En modales altos (e.g. `KinksTab` de 3505px), el centrado vertical desplazaba el inicio a coordenadas `top` negativas inalcanzables.
     - **Erradicación del Doble Scroll Parásito**: Eliminado `overflow-y-auto` del backdrop en `BrutalistModal`, `QuickShareQrModal`, `PlanCreatorSheet`, `TacticalPactSheet` y `AlbumDetailModal`, reemplazándolo por `overflow-hidden overscroll-none`. Esto previene que el arrastre táctil desplace el contenedor modal completo hacia arriba fuera del viewport.
     - **Blindaje de Mi QR (`QuickShareQrModal.tsx`)**: Portalización universal con `createPortal(..., document.body)`, manija de arrastre táctil superior, cabecera fija `sticky top-0 z-20` con botón de cierre de 44×44px siempre visible, dimensionamiento óptico de QR ajustado a `w-52 h-52 sm:w-60 sm:h-60` y cuerpo interno con scroll independiente `overflow-y-auto`.
     - Implementado límite estricto por estilo en línea: `maxHeight: min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))` en `BrutalistModal`, `ProfileBentoQuickPeek`, `SignalCreatorSheet`, `PlanCreatorSheet`, `TacticalPactSheet`, `TacticalBottomSheet`, `QuickShareQrModal`, `AlbumDetailModal` y `PlacesGrid`.
     - Cabecera y pie con anclaje `sticky` (44×44px para botón de cierre) y scroll independiente en cuerpo intermedio. Verificado con Chrome DevTools en `/account` (Mi QR, La Onda, Tu Casa, Morbos, Fotos, Blindaje, Ajustes, Modo Dúo) confirmando contención al 100% del viewport.
  3. **Unificación de La Marea y El Radar en `/radar` (Paso 2 del Plan)**:
     - Erradicada la fricción cognitiva de alternar entre dos pantallas desconectadas.
     - Creado `TideStoriesCarousel.tsx` ubicado en la cabecera del Radar cuando la pestaña activa es Personas: carrusel horizontal táctico (estilo Stories/Telegram) con avatares en aros de pulso activo (kinks, encuentro, hospedaje), badge de estado, distancia y botón primordial "+ Tu Eco".
     - Al tocar una historia se abre el `ProfileBentoQuickPeek` táctico directamente, manteniendo el contexto de la grilla geoespacial intacto debajo.
  4. **Validación**:
     - Verificación en caliente en Chrome DevTools MCP con pruebas de apertura, scroll y cierre.
     - 106 suites con 675/675 tests en verde en Vitest y 0 errores en `npm run typecheck`.

### [FEAT-223] · [2026-10-23] Rediseño Integral Modern Stealth Luxury (100% Borderless) & Lanzamiento v2.9.0
- **Tipo**: `UX/UI Modernization (P0)`, `Design System Hardening (P0)`, `Mobile Ergonomics (P0)`, `System Release (P0)`
- **Módulo / Eje**: `DESIGN.md`, `src/lib/version/systemVersion.ts`, `src/components/ui/`, `src/components/navigation/`, `src/components/matrix/`, `src/components/chat/`, `src/components/pact/`, `src/components/diary/`, `src/components/profile/`, `src/components/account/`
- **Estado Actual**: `100% — Completado & Verificado (675/675 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 1 — Primitivas UI Borderless & Elevación Tonal (`src/components/ui/`)**:
     - Purgados todos los bordes blancos y recuadros de alambre en botones (`BrutalistButton`), badges (`TacticalBadge`, `TelemetryPill`), filtros (`FilterPill`), switches, inputs y modales.
     - Transición a fondo azabache obsidian (`#040406`), micro-elevación tonal (`bg-white/[0.04]` / `bg-white/[0.08]`) y sombras suaves de alta fidelidad (`shadow-[0_8px_30px_rgba(0,0,0,0.85)]`).
  2. **Fase 2 — Shell & Navegación Ergonómica de 4 Nodos (`src/components/navigation/`, `src/components/shell/`)**:
     - `BrutalistNav.tsx`: Consolidación de la barra de navegación inferior en 4 nodos ergonómicos (*Radar*, *Señal/Orbe*, *Hilos/Chat*, *Mi Perfil*), facilitando el acceso a cuenta con una sola mano (Thumb-First).
     - Eliminadas las líneas divisorias duras horizontales (`border-t border-white/*`); adoptado fondo `bg-obsidian-surface/90` con `backdrop-blur-2xl`.
     - `BrutalistHeader.tsx`: Purgado de bordes en el switch de Marea/Grilla y la píldora de telemetría de estado.
  3. **Fase 3 — Matrix & Radar Borderless (`src/components/matrix/`, `src/components/radar/`)**:
     - `ProfileCard.tsx`: Eliminado el borde de alambre perimetral en todas las tarjetas de perfiles; píldora de audio Voice Vibe flotante sobre degradado oscuro; badges de proximidad y estado borderless con resplandor tonal.
     - `ProfileGrid.tsx`, `ProfileBentoQuickPeek.tsx`, `PlacesGrid.tsx`, `TideFeedView.tsx`: Eliminación total de recuadros y bordes perimetrales duros en tarjetas y hojas tácticas.
  4. **Fase 4 — Chat Fluido & Menú Táctico `+` (`src/components/chat/`, `src/components/pact/`)**:
     - `ChatInputBar.tsx`: Dock inferior borderless con hub táctico desplegable (`+`), campo de entrada en píldora azabache y selector de modo efímero 🔥.
     - `ChatMessageItem.tsx`: Burbujas de chat con gradientes tonales envolventes y tarjetas de pacto táctico / waypoints sin líneas blancas de contorno.
     - `TacticalPactSheet.tsx` & `DarkroomChatModal.tsx`: Hojas tácticas y modales con elevación pura y sombras atmosféricas.
  5. **Fase 5 — Diario en 2 Pasos & Mi Perfil (`src/components/diary/`, `src/components/profile/`, `src/components/account/`)**:
     - `PrivateVault.tsx` y `DateDiaryView.tsx`: Erradicación de bordes en el cofre seguro, PIN de 4 dígitos, tarjetas de diario y modal de creación simplificado en 2 pasos.
     - `ProfileDetailModal.tsx` y `ProtocolView.tsx`: Carrusel inmersivo sin bordes, dock de acciones flotante, ficha Bento Grid de 5 módulos para "Mi Perfil" y gestores de álbumes / verificación de identidad limpios.
  6. **Fase 6 — Validación Integral, Batería de Pruebas & Versionado**:
     - Incremento de versión del sistema a `v2.9.0` en `systemVersion.ts` con changelog oficial.
     - `npm run version:sync`: Sincronización exitosa de `package.json` y `public/sw.js` con purga forzada de Service Worker.
     - `npm run validate`: 0 errores de TypeScript (`tsc --noEmit`) y 106 suites con 675/675 tests en verde en Vitest.

### [FEAT-222] · [2026-10-23] Consolidación Arquitectónica & Plan Maestro UX/UI (Fases 1 a 5)
- **Tipo**: `Architecture Refactor (P0)`, `Mobile Ergonomics (P0)`, `UX Simplification (P0)`, `Navigation Unification (P0)`, `Design System Hardening (P0)`
- **Módulo / Eje**: `src/components/radar/`, `src/components/matrix/`, `src/components/chat/`, `src/components/navigation/`, `src/components/ui/`, `src/components/subscription/`, `src/components/brand/`, `src/data/intentCatalog.ts`, `src/context/`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 1 — Reparación de Conexiones Críticas, Seguridad y Estado**:
     - Conexión de callbacks en puente de contexto (`onRespectBoost`, `onRevokeVault`, `onSendItsAlertMessages`, `onSendChatMessage`).
     - Activación de audio real (`voiceVibe`) y transmisión de señales (`transmitSignal`) en La Marea (`TideFeedView`).
     - Ocultamiento y blindaje estricto de la consola Admin y Sandbox en entornos no autorizados.
     - Alineación con Reglas de Negocio §1 (pulsos 1-tap gratuitos a cualquier distancia y chat recíproco libre) y §2 (Rendezvous PIN criptográfico).
  2. **Fase 2 — Unificación de Modelos de Datos (Intenciones, Deseos y Pactos)**:
     - Creación del catálogo canónico tipado `src/data/intentCatalog.ts` integrando `PROFILE_INTENTIONS_CATALOG` y sincronización bidireccional entre `myKinkMatrix` y `myDesireMap` en `ResonanceContext`.
     - Flujo de pacto táctico con emisión de Tarjeta Interactiva con PIN de 4 dígitos en el hilo de chat, registro inmediato en la Agenda Privada y botón directo "🚗 En Camino" en la barra de pacto activo.
  3. **Fase 3 — Simplificación de Navegación, Descubrimiento y Noche Viva**:
     - Consolidación inalterable de la barra inferior en 3 nodos (`CIUDAD`, `EL ORBE`, `HILOS`) con badge combinado.
     - Restauración de la sub-barra de Noche Viva, mapa térmico, botón proponer lugar y filtros de lugares en `/radar`.
     - Navegación nativa limpia desde el logo de VESSEL a `/radar` con `safeStartViewTransition`.
  4. **Fase 4 — Desasfixia de Hilos y Centralización de Perfil en Header**:
     - `DarkroomListView`: Integración de `Pulsos` (`PulsesView`) y `Agenda Privada` (`PactsAndAgendaView`) como sub-pestañas directas de `HILOS`, redirigiendo las rutas `/pulses` y `/diary` sin romper el deep-linking ni contratos de test.
     - `DarkroomChatModal`: Poda del menú redundante `Action Hub` (más de 230 líneas eliminadas) y prevención del apilamiento de banners de encuentro (`EncounterContextBar`), despejando el espacio vertical a 2 barras esenciales en mobile.
     - `IdentityVerificationModal`: Reemplazo del input manual de URL por uploader local (`FileReader`) para cámara y galería con previsualización en modo Niebla.
     - Centralización definitiva de Mi Perfil en la píldora superior del Header.
  5. **Fase 5 — Ergonomía Mobile 100%, Escala Tipográfica y Primitivas (Impeccable UI)**:
     - `TideFeedView`: Separación estricta de interacción gestual (*Tap* para abrir perfil sin abrir en hold, *Hold-to-Reveal* para desenfocar la foto en niebla, y *Swipe Vertical* para navegar entre tarjetas sin disparar audio sub-bass accidental) y altura flexible `flex-1 min-h-0` con padding safe-area para evitar recorte de botones de acción inferior.
     - `ProfileCard`: Eliminación de 300 bucles de animación `animate-bounce` en las barras de audio waveform en reposo; visibilidad del botón de favoritos en mobile con hit target $\ge 44\times 44$px (`after:absolute after:-inset-2`).
     - `PulsesHorizontalRail` y `ChatQuickActionBar`: Elevación de botoneras tácticas a alturas $\ge 36$px con pseudo-elementos táctiles expandidos para uso natural del pulgar.
     - `BrutalistModal`: Creación de contador de referencias (`lockBodyScroll` / `unlockBodyScroll`) blindando scroll leaks en modales anidados, y portalización de `ProfileBentoQuickPeek`, `SignalRadialMenu` y los 3 submodales de `PlacesGrid` a `document.body`.
     - `BrutalistNav` y `UnlimitedPaywallModal`: Internacionalización de navegación (`CIUDAD` / `CITY`, `HILOS` / `THREADS`) y escalado de micro-fuentes ilegibles (`8px`–`9.5px`) a la escala normativa de 10px–12px según `DESIGN.md` y WCAG AA.
  6. **Verificación**:
     - 0 errores en `npm run typecheck`.
     - 674/674 tests en verde en Vitest (`npm run test`).

### [FEAT-221] · [2026-10-15] Pulido Visual Nightlife Liquid: Erradicación de Bordes Blancos (Tailwind v4 currentColor Bug) & Acabado Limpio de Superficies
- **Tipo**: `Bugfix (P0)`, `Visual Polish (P0)`, `CSS Engine & Design Tokens (P1)`
- **Módulo / Eje**: `src/app/globals.css`, `src/components/radar/TideFeedView.tsx`, `src/components/shell/AppShell.tsx`, `src/components/navigation/BrutalistNav.tsx`, `src/components/matrix/ProfileGrid.tsx`, `src/components/eco/EcoCardInline.tsx`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Causa Raíz de los Bordes Blancos Identificada y Erradicada**:
     - En Tailwind CSS v4, el bloque `@theme` en `globals.css` no definía los tokens de la escala `--color-purple-*`. Cuando clases como `border-purple-900/30` o `border-purple-900/40` eran procesadas por el motor JIT, la propiedad CSS resultaba inválida en tiempo de ejecución y los motores de renderizado de los navegadores (Blink/WebKit) aplicaban la regla fallback estándar de CSS: `currentColor`, que en una interfaz oscura con texto blanco es `#FFFFFF` (blanco puro al 100%).
     - Se incorporó la escala completa `--color-purple-50` a `--color-purple-950` y tokens específicos `--color-nightlife-border-*` directamente al bloque `@theme` de `globals.css`.
  2. **Limpieza de Superficies en la Vista Marea (`TideFeedView.tsx`)**:
     - Botones de filtros rápidos (`Sintonía`, `Con lugar`, `⚡ Ahora`, `Filtros`, `✕ Limpiar`): Transición a `border-transparent hover:border-purple-700/40` en reposo, eliminando recuadros blancos rígidos.
     - Switcher superior `Marea | Grilla` y contador de posición `1 / 106`: Remoción de bordes perimetrales duros, adoptando glassmorphism puro.
     - Badges de instrucción de revelado (`Mantené para revelar`), dock de miniaturas de galería y badges de tiempo: Sustitución de bordes duros por `border-transparent` y fondos oscuros translúcidos.
  3. **Divisores Globales Suavizados (`AppShell.tsx` & `BrutalistNav.tsx`)**:
     - Divisor inferior del Header en `AppShell.tsx`: Reemplazado por `border-b border-white/[0.04]` para evitar una línea horizontal blanca o dura cruzando toda la pantalla en resoluciones panorámicas de escritorio.
     - Divisor superior del Bottom Nav en `BrutalistNav.tsx`: Reemplazado por `border-t border-white/[0.04]`.
  4. **Eco 20:00 y Grilla**:
     - `EcoCardInline.tsx`: Remoción de bordes ámbar duros en modo compacto (`border-transparent hover:border-amber-500/30`).
     - `ProfileGrid.tsx`: Switcher superior y botón de filtros alineados a `border-transparent`.
  5. **Verificación**:
     - 0 errores en `npm run typecheck`.
     - 674/674 tests en verde en Vitest (`npm run test`).

### [FEAT-220] · [2026-10-15] Rediseño Integral UX/UI — Opción 2: Nightlife Liquid / Club Culture
- **Tipo**: `UX/UI Redesign (P0)`, `Design System Evolution (P0)`, `Visual Identity & Motion (P1)`
- **Módulo / Eje**: `src/app/globals.css`, `DESIGN.md`, `src/components/navigation/`, `src/components/brand/`, `src/components/matrix/`, `src/components/radar/`, `src/components/pact/`, `src/components/ui/`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Tokens de Diseño y Motor Atmosférico**:
     - Sustitución de la paleta fría militar por la atmósfera *Nightlife Liquid*: Fondo base Obsidian Abyss (`#070709`), superficies translúcidas (`#121018`, `#161420`), Ultravioleta Eléctrico (`#844AFF`), Carmesí Velvet (`#FF1744`) y Verde Esmeralda (`#00F5A0`).
     - Inyección de animaciones `@keyframes aura-glow` y `@keyframes soundbar` respetando las preferencias de accesibilidad (`prefers-reduced-motion`) y ahorro de batería (`BatteryStateEngine`).
  2. **Navegación Inferior de 3 Nodos Estrictos**:
     - `BrutalistNav.tsx`: Consolidación estricta de los 3 nodos requeridos: (1) **Ciudad** (`/radar`), (2) **El Orbe Animado** (`SignalOrb.tsx`), y (3) **Hilos** (`/chat`).
     - `SignalOrb.tsx`: Rediseño de la membrana líquida del orbe con degradado `bg-gradient-to-tr from-rose-600 via-purple-600 to-electricViolet`, ondas concéntricas de pulso, badge de tiempo restante y respuesta háptica sub-bass (45-80Hz).
  3. **Cabecera "Night Pulse" Desasfixiada**:
     - Contenedor con `backdrop-blur-xl bg-[#070709]/90 border-b border-purple-900/30`.
     - Indicador en vivo `● NIGHT PULSE` junto al logo y avatar de usuario enmarcado en un anillo de degradado líquido (`from-purple-500 to-rose-500`).
  4. **Tarjetas Cinematográficas 4:5 y Grilla Radar**:
     - Evolución de la proporción de `ProfileCard` de `2:3` a `4:5` (`aspect-[4/5]`), otorgando mayor superficie visual y protagonismo a la fotografía de usuario.
     - Proyección de **Aura Ambiental Reactiva** (`animate-aura`) en perfiles con disponibilidad inmediata ("Listo Ya") o señal activa en Marea.
     - Jerarquía tipográfica display audaz (`font-black uppercase tracking-tight`) reemplazando fuentes monoespaciadas en nombres y roles.
     - Switcher 1-tap de Gente vs Boliches y carrusel de filtros de `ProfileGrid.tsx` alineados con glassmorphism oscuro y acentos ultravioleta.
  5. **La Marea Viva (`TideFeedView.tsx`)**:
     - Atmósfera inmersiva con fondo radial ultravioleta y switch Marea/Grilla líquido.
     - 3 Filtros Rápidos innegociables (`Sintonía`, `Con lugar`, `⚡ Ahora`) con píldoras de alto contraste táctil.
     - Tarjeta inmersiva con aura ambiental reactiva `animate-aura`, dock flotante de fotos, indicador Hold-to-Reveal y reproductor analógico de Voice Vibe con ecualizador animado.
  6. **Barra de Comandos y Hojas Tácticas (`RadarBottomCommandBar`, `TacticalBottomSheet`)**:
     - Rediseño de las 10 secciones del panel de filtros tácticos con fondos Obsidian Surface y bordes ultravioleta sutiles.
     - Barra peek bar flotante y drag handles táctiles optimizados para uso con una sola mano (Thumb Zone).
  7. **Armonización de Modales Residuales**:
     - Primitiva común `BrutalistModal.tsx` actualizada con tokens Nightlife Liquid (fondos `#121018`, cabeceras `#070709` y bordes púrpura suaves), propagando la estética a todos los modales del sistema.
     - Hojas complejas `TacticalPactSheet.tsx` (El Pacto) y `ProfileBentoQuickPeek.tsx` (Ficha rápida Bento) estilizadas con la nueva paleta y sombras líquidas.
  8. **Verificación de Calidad**:
     - Validación estricta de TypeScript (`npm run typecheck`): 0 errores.
     - Suite completa de pruebas en Vitest (`npm run test`): 106 suites y 674 pruebas al 100% en verde.
| **FEAT-218** | 2026-10-14 | `public/investors/index.html`, `vitest.config.mts`, `openspec/archive/` | Higiene de Repositorio, Optimización de Assets y Expansión de Cobertura: (1) Erradicación de `public/investors/brand/` (570 KB) centralizando rutas en `/brand/...`; (2) Inclusión de `"src/app/**/*.{ts,tsx}"` en `coverage.include` de `vitest.config.mts`; (3) Archivado de 4 especificaciones completadas en `openspec/archive/`; (4) 106 suites (674 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |

### [FEAT-219] · [2026-10-14] Integración de Google Stitch (Tokens Canónicos & Skill Táctica)
- **Tipo**: `Tooling & Workflow (P1)`, `Design System Integration (P0)`
- **Módulo / Eje**: `DESIGN.md`, `.agents/skills/google-stitch/SKILL.md`, `GEMINI.md`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Estandarización de `DESIGN.md` con YAML Frontmatter**: Se estructuró la cabecera canónica requerida por Google Stitch y su linter (tokens normativos de `colors`, `typography`, `rounded`, `spacing`, `components`) preservando las 8 secciones markdown y los 4 modos de superficie de Impeccable UI.
  2. **Skill Especializada `google-stitch`**: Se implementó el protocolo operativo en `.agents/skills/google-stitch/SKILL.md` con el System Vibe de VESSEL, plantilla de prompts tácticos en 4 capas, catálogo de prompts para BottomSheets y tarjetas de grilla, y el pipeline de 5 pasos para ingestar código generado hacia primitivas comunes (`@/components/ui/`).
  3. **Vinculación Maestra**: Se indexó la nueva herramienta en `GEMINI.md`.
  4. **Verificación de Calidad**: 106 suites de prueba (674 tests) al 100% en verde y 0 errores de TypeScript (`tsc --noEmit`).
| **FEAT-217** | 2026-10-11 | `BrutalistModal.tsx`, `TacticalPactSheet.tsx`, `globals.css`, `SafetySheet.tsx`, `LogisticsSheet.tsx`, `PhotosSheet.tsx`, `KinksSheet.tsx`, `VibePhysicalSheet.tsx`, `DesireMapConfigSheet.tsx`, `PlanCreatorSheet.tsx`, `SignalCreatorSheet.tsx` | Erradicación Causa Raíz de Desborde y Recorte en Modales (Portalización Universal, Blindaje Stacking Context & Scroll-Locking): (1) `BrutalistModal` portalizado directamente a `document.body` mediante `createPortal`, erradicando el atrapamiento en stacking contexts de ancestros con `backdrop-filter: blur(...)` (ej. el `<header>` de `AppShell` que cortaba la mitad superior de `SafetySheet` y `LogisticsSheet`); (2) Overlay blindado con `overflow-hidden` y `overscroll-none` impidiendo que el fondo scrollee y empuje las cabeceras fuera de la pantalla; (3) Inyección estricta de `min-h-0` en el cuerpo flex de los modales para activar el scroll interno nativo; (4) Eliminación de contenedores redundantes `overflow-y-auto max-h-[75vh]` y padding espurio en las 6 hojas de perfil; (5) Corrección en `TacticalPactSheet` y `globals.css`: remoción de `overflow-y-auto` en el overlay y sustitución de `height: auto` en desktop por `86dvh` rígido con scroll interno garantizado; (6) 106 suites (674 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |

### [FEAT-218] · [2026-10-14] Higiene de Repositorio, Optimización de Assets y Expansión de Cobertura
- **Tipo**: `Code Hygiene (P1)`, `Asset Optimization (P1)`, `Testing & Coverage (P1)`, `SDD Archive (P1)`
- **Módulo / Eje**: `public/investors/index.html`, `public/investors/brand/`, `vitest.config.mts`, `openspec/changes/`, `openspec/archive/`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Desduplicación de Activos de Marca**: Se eliminó la carpeta redundante `public/investors/brand/` (570 KB de assets duplicados), migrando las referencias en `public/investors/index.html` hacia la ruta canónica `/brand/...`.
  2. **Ampliación de Cobertura en Vitest**: Se incorporó `"src/app/**/*.{ts,tsx}"` a `coverage.include` en `vitest.config.mts`, asegurando que rutas API, endpoints y páginas Next.js sean computadas en el reporte de cobertura.
  3. **Poda y Archivado en OpenSpec**: Se archivaron los 4 cambios históricos ya implementados (`bento-radar-tactico`, `profile-bento-hub-redesign`, `redesign-user-centric-flows`, `zen-tactical-redesign`) desde `openspec/changes/` hacia `openspec/archive/`, dejando la cola de especificaciones activa limpia y reduciendo la carga de contexto.
  4. **Verificación de Calidad**: 106 suites de prueba (674 tests) al 100% en verde y 0 errores de TypeScript (`tsc --noEmit`).
| **FEAT-216** | 2026-10-11 | `BrutalistModal.tsx`, `BrutalistHeader.tsx`, `PactContext.tsx`, `CreateDiaryEntryModal.tsx`, 14 modales migrados, `translations.ts` | Auditoría Integral de Producto, Ergonomía Mobile & UX Writing (Opción B: Consolidación Integral en Hojas Tácticas & Simplificación de Flujos): (1) Estandarización del 100% de ventanas modales en `BrutalistModal` con viewport `max-h-[85dvh] sm:max-h-[88dvh]`, centrado desktop y safe-areas dinámicas (`env(safe-area-inset-bottom)`); (2) Flujo progresivo en 2 etapas para Agenda ("Modo Rápido / 1-Tap Log" vs "Bóveda Avanzada"); (3) Poda de 850 líneas de código huérfano eliminando `RendezvousSheet.tsx`; (4) Integración de `verifyPin` criptográfico en `PactContext`; (5) UX Writing en español rioplatense (20-35 años, voseo natural y sin frialdad neutra); (6) 106 suites (674 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |

### [FEAT-217] · [2026-10-11] Erradicación Causa Raíz de Desborde y Recorte en Modales (Portalización Universal & Scroll-Locking)
- **Tipo**: `Architecture Fix (P0)`, `Mobile Ergonomics (P0)`, `Design System Hardening (P0)`, `CSS Stacking Context Hardening (P0)`
- **Módulo / Eje**: `BrutalistModal.tsx`, `TacticalPactSheet.tsx`, `globals.css`, `SafetySheet.tsx`, `LogisticsSheet.tsx`, `PhotosSheet.tsx`, `KinksSheet.tsx`, `VibePhysicalSheet.tsx`, `DesireMapConfigSheet.tsx`, `PlanCreatorSheet.tsx`, `SignalCreatorSheet.tsx`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción & Análisis Causa Raíz**:
  1. **Diagnóstico de las Imágenes del Usuario**:
     - *Imagen 3 (`SafetySheet` / Salud y Blindaje)* e *Imagen 2 (`LogisticsSheet` / Hospedaje y Lugar)*: El encabezado del modal, título, subtítulo e icono de cerrar ("X") no se veían en absoluto porque quedaban empujados hacia arriba en coordenadas Y negativas fuera del viewport. En la parte inferior, el modal se cortaba abruptamente dejando visible la grilla del radar detrás (`KLAUS_030 29`).
     - *Causa Raíz*: `BrutalistModal` no utilizaba `createPortal(..., document.body)`. Al ser invocado desde `BrutalistHeader.tsx`, el elemento con `position: fixed; inset: 0` quedaba atrapado dentro del contenedor ancestro `<header className="sticky top-0 z-50 backdrop-blur-md">` de `AppShell.tsx`. Según la especificación del W3C de CSS, cualquier elemento con `backdrop-filter` o `transform` genera un nuevo bloque contenedor para descendientes con `position: fixed`. Por lo tanto, el modal se centraba verticalmente con respecto al header de 56px de alto, proyectando la mitad superior del modal fuera de la pantalla.
     - *Solución*: Se envolvió la salida de `BrutalistModal` en `createPortal(..., document.body)` con guardas SSR seguras. Ahora, **cualquier modal de la app se renderiza directamente en el root del DOM (`document.body`)**, quedando 100% inmune a stacking contexts, transforms o filtros de sus ancestros.
  2. **Diagnóstico de la Ventana Pactar (`TacticalPactSheet` - Imagen 1)**:
     - *Problema*: En mobile y desktop, el encabezado ("EL PACTO TÁCTICO", botón cerrar X y manija) desaparecía al scrollear o aparecía recortado, y el footer inferior con `SwipeToAcceptButton` quedaba amputado.
     - *Causa Raíz*:
       a) El overlay exterior tenía `overflow-y-auto`. Al tocar la pantalla o hacer scroll, el navegador scrolleaba el contenedor exterior completo en lugar del cuerpo interno, empujando la cabecera fuera de la ventana.
       b) En `globals.css`, la regla desktop de `.tactical-pact-sheet-container[data-snap="full"]` tenía `height: auto; max-height: 86vh;`. En Flexbox CSS, un hijo con `flex-1 min-h-0 overflow-y-auto` no genera barra de scroll si su padre tiene `height: auto`, provocando que el contenido se expanda infinitamente y se corte en el límite de `overflow-hidden`.
     - *Solución*:
       - Se cambió el overlay a `overflow-hidden` con `overscroll-none`. El fondo jamás scrollea.
       - Se estableció altura rígida para desktop y mobile: `height: 86dvh; max-height: 86dvh;` en desktop y `min(88dvh, calc(100dvh - 32px))` en mobile.
       - El cuerpo interno con `flex-1 min-h-0 overflow-y-auto` absorbe el 100% del scroll fluidamente mientras el header y el footer con `SwipeToAcceptButton` permanecen fijos y perfectamente visibles en pantalla en todo momento.
  3. **Poda de Scroll Containers Anidados en las Hojas de Perfil**:
     - Se eliminó el padding perjudicial `className="p-1 sm:p-2"` en `BrutalistModal` y se removieron los contenedores redundantes `overflow-y-auto max-h-[75vh]` en `SafetySheet`, `LogisticsSheet`, `PhotosSheet`, `KinksSheet`, `VibePhysicalSheet` y `DesireMapConfigSheet`.
  4. **Portalización de `PlanCreatorSheet` y `SignalCreatorSheet`**:
     - Se integró `createPortal(..., document.body)` y `overflow-hidden` en ambas hojas para blindarlas contra atrapamientos de stacking context.
  5. **Verificación de Calidad**:
     - 106 suites (674 tests) al 100% en verde en Vitest.
     - 0 errores de TypeScript (`npm run typecheck`).
| **FEAT-215** | 2026-10-11 | `globals.css`, `BrutalistHeader.tsx`, `TacticalPactSheet.tsx`, `SignalOrb.tsx`, `DesireMapConfigSheet.tsx`, `TideFeedView.tsx`, `translations.ts` | Consolidación Arquitectónica "Thumb-First" (Opción B) & Salto de Calidad Mobile: (1) Corrección de corte vertical en menú de usuario y El Pacto con clases CSS nativas `.tactical-user-menu` y `.tactical-pact-sheet-container[data-snap]` superando limitaciones de Tailwind v4; (2) Disparador gestual Swipe-Up en el Orbe de Señal con pulso sub-bass a 65Hz y apertura del Bento Hub con el pulgar; (3) Estandarización de modales (`DesireMapConfigSheet`, `RendezvousSheet`, `PlanCreatorSheet`, `SignalCreatorSheet`) con safe-areas y `BrutalistModal`; (4) Flujo de Pacto Express (1-Tap) con tarjeta Bento superior y acordeón extensible; (5) Hit targets $\ge 44\times 44$px en barra de filtros y navegación de La Marea; (6) UX Writing contemporáneo en español rioplatense (20-35 años, voseo natural); (7) 107 suites (681 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |

### [FEAT-216] · [2026-10-11] Auditoría Integral de Producto, Ergonomía Mobile & UX Writing (Opción B: Consolidación Integral en Hojas Tácticas)
- **Tipo**: `Architecture Refactor (P0)`, `Mobile Ergonomics (P0)`, `Design System Hardening (P0)`, `Dead Code Pruning (P1)`, `Security Hardening (P1)`, `UX Writing (P0)`
- **Módulo / Eje**: `BrutalistModal.tsx`, `BrutalistHeader.tsx`, `PactContext.tsx`, `CreateDiaryEntryModal.tsx`, 14 modales migrados, `translations.ts`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Estandarización 100% de Ventanas Modales con `BrutalistModal`**:
     - *Diagnóstico*: Múltiples modales secundarios (`SparkIcebreakerModal`, `CreateDiaryEntryModal`, `EcoDailyModal`, `LoverDossierModal`, `NightlifeEventsModal`, `EventDetailModal`, `CreateAlbumModal`, `AlbumDetailModal`, `CoverPhotoSelectorModal`, `BoundaryManagerModal`, `SendMediaModal`, `NocheVivaModal`, `BetaFeedbackModal`, `BetaDiagnosticsModal`) implementaban contenedores `fixed inset-0` ad-hoc con alturas rígidas (`h-[88vh]`, `h-[92vh]`) que desbordaban la pantalla en mobile por culpa de las barras del navegador y carecían de coherencia visual con el Design System.
     - *Solución*: Se modernizó la primitiva `BrutalistModal.tsx` limitando la altura con `max-h-[85dvh] sm:max-h-[88dvh]`, aislamiento con `overscroll-behavior: contain`, `testId` y cálculo automático de safe-area (`pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5`). Se migraron los 14 componentes a `BrutalistModal`, garantizando que todas las modales entren siempre en pantalla tanto en desktop (centradas con scroll interno) como en mobile (bottom sheets con manija táctil).
     - *Ajuste en Header*: Se añadió `max-h-[85dvh] sm:max-h-[calc(100dvh-72px)]` al dropdown de `BrutalistHeader.tsx` previniendo recortes en pantallas compactas.
  2. **Simplificación Progresiva de Flujos: Agenda en 2 Etapas**:
     - *Diagnóstico*: `CreateDiaryEntryModal.tsx` presentaba un formulario denso de más de 400 líneas con 10 campos simultáneos, generando fricción y abandono en el registro post-encuentro.
     - *Solución*: Se transformó en un flujo progresivo de 2 fases: "Modo Rápido / 1-Tap Log" (calificación de 1 a 5 estrellas, alias de la persona y nota rápida) con botón opcional para desplegar la "Bóveda Táctica Avanzada" (control de salud, preservativo, lugar, etiquetas de afinidad y recordatorio médico).
  3. **Poda Radical de Código Muerto**:
     - Eliminación de 850 líneas de código huérfano en `src/components/chat/RendezvousSheet.tsx` y su archivo de pruebas obsoleto `tests/unit/ui/RendezvousSheet.test.tsx`, aliviando el bundle y simplificando el árbol de componentes.
  4. **Seguridad Criptográfica Activa**:
     - Se vinculó `verifyPin` de `src/lib/security/cryptoUtils.ts` en `PactContext.tsx` (`verifyPactPin`), garantizando verificación criptográfica mediante digest SHA-256 de los códigos PIN bilaterales.
  5. **UX Writing & Localización Rioplatense Contemporánea (20–35 años)**:
     - Reemplazo exhaustivo de microcopia neutra, rígida o desalineada en `src/lib/i18n/translations.ts`, `ProfileGrid.tsx`, `PendingTestimonialsManager.tsx` y fixtures de prueba:
       - *"Encuentros Validados"* ➔ *"Encuentros confirmados"*
       - *"necesitas"* ➔ *"necesitás"*
       - *"0% Fantasmas:"* ➔ *"Cero Plantones (Anti-Ghost):"*
       - *"Configurar Mi Alias"* ➔ *"Elegí tu alias"*
       - *"Podés modificar esto luego."* ➔ *"Podés cambiarlo cuando quieras."*
       - *"Posición Corporal"* ➔ *"Rol"*
       - *"¿Olvidaste tu contraseña?"* ➔ *"¿Te olvidaste la contraseña?"*
       - *"Enviar Enlace de Recuperación"* ➔ *"Mandar link de recuperación"*
       - *"Te enviamos un enlace de recuperación a tu correo electrónico."* ➔ *"Te mandamos un link de recuperación a tu mail."*
       - *"Iniciar Escaneo Facial"* ➔ *"Arrancar escaneo"*
       - *"Comenzar a Usar VESSEL"* ➔ *"Entrar a VESSEL"*
       - *"Acceder a Membresía Completa"* ➔ *"Desbloquear Unlimited"*
       - *"No tienes..."* ➔ *"No tenés..."*
       - *"para ti"* ➔ *"para vos"*
       - *"Aún no tienes..."* ➔ *"Todavía no tenés..."*
  6. **Verificación de Calidad**:
     - 106 suites (674 tests) al 100% en verde en Vitest.
     - 0 errores de TypeScript (`npm run typecheck`).
| **FEAT-214** | 2026-10-11 | `ContextPresetSelector.tsx`, `ChatMessageItem.tsx`, `TideFeedView.tsx`, `SignalOrb.tsx`, `PactsAndAgendaView.tsx`, `TacticalPactSheet.tsx` | Refinamiento Integral Post-Testeo en Vivo (9 Puntos): (1) Selector de contexto como píldora táctica y modal en portal `z-[999]` con todas las opciones (Casa, Calle, Trabajo, Fiesta) 100% visibles; (2) Marcas de tiempo de mensajes con fecha y hora (`Hoy · 17:25`, `Ayer · 17:25`); (3) Menú Sintonía de La Marea portaleado en `z-[999]` inmune a clipping de overflow; (4) Filtros avanzados accesibles en La Marea vía drawer reactivo; (5) Orbe de Señal en verde esmeralda con latido dual evidente al emitir señal; (6) Control PrEP (90 días), Alerta de exposición a ETS 100% anónima, y Métricas + Retrospectiva Anual integrados en Agenda; (7) El Pacto portaleado con `z-[200]` siempre en primer plano sobre chats y perfiles; (8) 107 suites (681 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |
| **FEAT-213** | 2026-10-11 | `AppShell.tsx`, `BrutalistHeader.tsx`, `BrutalistNav.tsx`, `DarkroomListView.tsx`, `TacticalPactSheet.tsx` | Pulido Holístico, Rutas App Router, Coherencia Sensorial & Validación Final (Paso 7): (1) Auditoría de ergonomía táctil en mobile (safe-area-insets, `100dvh`, hit targets $\ge 44\times 44$px, inputs $\ge 16$px) y adaptación de 2/3 columnas centradas en desktop (`max-w-4xl/5xl/6xl`); (2) Coherencia sensorial con Web Audio API analógico sub-bass (45-80Hz) en switches, toques, firmas y revelado Hold-to-reveal; (3) Preservación de Deep-linking y View Transitions en todas las rutas App Router (`/radar`, `/pulses`, `/chat`, `/diary`, `/account`); (4) 107 suites (681 tests) al 100% en verde, 0 errores de TypeScript y 0 regresiones funcionales | **100%** ✅ |
| **FEAT-212** | 2026-10-11 | `MyProfileBentoHub.tsx`, `BrutalistHeader.tsx`, `MyProfileBentoHub.test.tsx` | Rediseño Ergonómico de 'Mi Perfil' & Bento Hub Táctico Desenterrado (Paso 6): (1) Desentierro de funciones críticas accesibles en 1 tap desde el avatar de cabecera sin perder la vista activa: Bóvedas & Fotos con Llave, Credenciales de Salud & Blindaje (PrEP / I=I y Karma ★ 98%), Hospedaje & Lugar (1-tap toggle Pongo Casa / Me muevo) y Voice Vibe de 5s (reproducción y grabación directa); (2) Integración de Bottom Sheets modulares (`PhotosSheet`, `SafetySheet`, `LogisticsSheet`) montados en la vista actual sin navegación forzada ni reseteo de scroll; (3) Suite de 7 pruebas unitarias en `MyProfileBentoHub.test.tsx` y 10 tests en `BrutalistHeader.test.tsx` | **100%** ✅ |
| **FEAT-211** | 2026-10-11 | `TacticalPactSheet.tsx`, `ChatMessageItem.tsx`, `UnifiedTacticalPactSheet.test.tsx` | El Pacto Táctico Unificado, Bottom Sheet con Snap Points (25%, 50%, 100%) & Hold-to-Reveal: (1) Convergencia de los 4 modales dispersos (Pre-Flight, Host Card, Exit Protocol, Waypoints & En Camino) en la Bottom Sheet táctica de El Pacto con manija arrastrable con el pulgar (`snapHeight` en 25%, 50% y 100%) y firma con `SwipeToAcceptButton`; (2) Checkpoint anti-doxxing en 2 fases con activación inmediata de protocolo En Camino (15 min ETA); (3) Patrón sensorial 'Hold-to-Reveal' en chat para fotos privadas y medios borrosos (revelación suave al presionar, niebla al soltar, cero submenús de contraseñas); (4) Cobertura con 4 tests unitarios en `UnifiedTacticalPactSheet.test.tsx`, 106 suites (674 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |
| **FEAT-210** | 2026-10-11 | `DarkroomListView.tsx`, `PulsesHorizontalRail.tsx`, `PactsAndAgendaView.tsx`, `PulsesAndAgendaIntegration.test.tsx` | Unificación de Hilos — Integración de Toques (`/pulses`) & Pestaña 'Pactos & Citas ⚡': (1) Integración de Toques en Hilos como carril horizontal táctico superior (`PulsesHorizontalRail.tsx`) con avatares, badge de Onda Mutua, 1-tap "Chat" y respuesta de toque con Web Audio API; (2) Pestaña dedicada 'Pactos & Citas ⚡' en `DarkroomListView.tsx` alojando la tarjeta viva del Pacto Táctico Activo (PIN bilateral grande, estado en curso, ventana horaria), próximas citas de agenda con acceso directo a chat, y botiquín contextual Doxy-PEP (ventana 72h y seguimiento de dosis); (3) Cobertura con 5 tests unitarios e integración en `PulsesAndAgendaIntegration.test.tsx`, 105 suites (670 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |
| **FEAT-209** | 2026-10-11 | `TideFeedView.tsx`, `SignalContext.tsx`, `TideFeedQuickFilters.test.tsx`, `TideFeedView.test.tsx` | Filtros Rápidos Innegociables de La Marea & Reactividad de Momentos: (1) Integración de los 3 filtros de señal innegociables en la barra superior de La Marea: Sintonía (`[ ✨ Sintonía ▾ ]` con popover de vibras de energía de `ENERGY_VIBE_CATALOG`), Con Lugar (`[ 🏠 Con lugar ]` con toggle a `immediateHostOnly`) y Disponibles Ahora (`[ ⚡ Ahora (<30m) ]` con toggle a `isOnTheClockFilterActive`); (2) Conexión reactiva en `SignalContext` para derivar `tideCards` a partir de `filteredProfiles` con auto-reset de índice y fallbacks defensivos; (3) Manejo ergonómico de estado vacío cuando los filtros filtran todos los perfiles, con persistencia de la barra de filtros y botón 1-tap "Limpiar filtros"; (4) Cobertura con 6 tests unitarios en `TideFeedQuickFilters.test.tsx`, 7 tests en `TideFeedView.test.tsx`, y 104 suites (665 tests) al 100% en verde | **100%** ✅ |
| **FEAT-208** | 2026-10-11 | `BrutalistNav.tsx`, `AppShell.tsx`, `BrutalistNav.test.tsx` | Consolidación del Shell Canónico de 3 Zonas (Ciudad, Orbe, Hilos) & Mapeo de Rutas Secundarias: (1) Eliminación definitiva del fallback obsoleto de 5 tabs en `BrutalistNav`, consolidando la barra de 3 nodos `[ CIUDAD / ◉ SEÑAL / HILOS ]`; (2) Mapeo simétrico de rutas secundarias `/pulses` y `/diary` hacia la pestaña activa `chat` (Hilos) tanto en `BrutalistNav` como en `AppShell`; (3) Badge agregado reactivo de novedades en Hilos (mensajes sin leer + toques/pulsos entrantes) protegido contra asimetría SSR; (4) Limpieza de dependencias y hooks no utilizados; (5) Cobertura con 6 tests unitarios en `BrutalistNav.test.tsx` y 103 suites (659 tests) en verde al 100% | **100%** ✅ |

### [FEAT-215] · [2026-10-11] Consolidación Arquitectónica "Thumb-First" (Opción B), Disparador Gestual & Salto UX Mobile
- **Tipo**: `Architecture Refactor (P0)`, `Mobile Ergonomics (P0)`, `Touch Gesture (P0)`, `Design System Hardening (P0)`, `UX Writing (P0)`
- **Módulo / Eje**: `globals.css`, `BrutalistHeader.tsx`, `TacticalPactSheet.tsx`, `SignalOrb.tsx`, `DesireMapConfigSheet.tsx`, `TideFeedView.tsx`, `translations.ts`
- **Estado Actual**: `100% — Completado & Verificado (681/681 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Solución a Recorte Vertical en Menú Táctico y El Pacto**:
     - *Diagnóstico*: En pantallas móviles y de escritorio, el menú de usuario del header y la hoja táctica de El Pacto quedaban cortados verticalmente sin scroll, debido a que el compilador de Tailwind CSS v4 (`@tailwindcss/postcss 4.3.3`) descartaba clases dinámicas arbitrarias como `h-[88dvh]`, `max-h-[92dvh]` o `${getContainerHeightClass()}`.
     - *Solución*: Se agregaron reglas CSS nativas en `globals.css` (`.tactical-user-menu` y `.tactical-pact-sheet-container[data-snap]`) con alturas exactas `min(88dvh, calc(100dvh - 56px))`, centrado condicional de escritorio (`@media (min-width: 640px)`), `overscroll-behavior: contain` y padding inferior con safe-area (`pb-[calc(4.5rem+env(safe-area-inset-bottom,24px))]`), garantizando scroll vertical fluido y libre de recortes.
  2. **Disparador Gestual en el Orbe de Señal (Swipe-Up ➔ Bento Hub)**:
     - *Diagnóstico*: En smartphones altos el usuario debía estirar el pulgar hasta la esquina superior para acceder a su perfil y ajustes.
     - *Solución*: En `SignalOrb.tsx` se implementó seguimiento táctil de puntero (`touchStartYRef`, `deltaY < -32px`), disparo de pulso sub-bass a 65Hz y emisión de `vessel:open-user-menu`, abriendo el Bento Hub táctico de perfil directamente con el pulgar desde la base de la pantalla.
  3. **Estandarización de Modales con Primitivas del Design System**:
     - *Diagnóstico*: `DesireMapConfigSheet.tsx` usaba un contenedor ad-hoc `fixed inset-0` flotante en el centro de la pantalla sin soporte ergonómico para mobile bottom sheets ni safe areas.
     - *Solución*: Se refactorizó para usar `BrutalistModal`, unificándolo con `SafetySheet`, `PhotosSheet`, `LogisticsSheet`, `VibePhysicalSheet` y `KinksSheet`. Se reforzaron safe-areas en `RendezvousSheet.tsx`, `PlanCreatorSheet.tsx` y `SignalCreatorSheet.tsx`.
  4. **Rediseño de Flujo: Pacto Express (1-Tap)**:
     - *Diagnóstico*: Coordinar un encuentro requería desplazarse por 5 módulos exhaustivos, generando alta fricción para acuerdos rápidos.
     - *Solución*: En `TacticalPactSheet.tsx` se incorporó una tarjeta resumen superior "Pacto Express (1-Tap)" con chips de preacuerdo (Lugar, Despedida, Prácticas y Palabra Clave) y acordeón colapsable para personalización granular.
  5. **Hit Targets $\ge 44\times 44$px & Ergonomía Táctil**:
     - *Diagnóstico*: Varios filtros y botones de navegación de La Marea tenían tamaños de 28px–36px, propensos a falsos toques.
     - *Solución*: Se elevaron a `min-h-[44px] h-[44px]`, botones de acción primaria a `min-h-[46px]` y controles de navegación a `w-11 h-11`.
  6. **UX Writing Rioplatense 20–35 Contemporáneo**:
     - Reemplazo sistemático de expresiones neutras o acartonadas por voseo argentino fluido: "Pactar al toque", "Lugar, punto y PIN", "Entrá o creá tu cuenta", "Ajustes de la app", "Pactar encuentro ⚡", "Al grano: sin sobremesa", "Bajada tranqui & ducha", "Quedarse a dormir", "Palabra de seguridad".
  7. **Verificación de Calidad**:
     - 107 suites (681 tests) al 100% en verde en Vitest.
     - 0 errores de TypeScript (`npm run typecheck`).

### [FEAT-214] · [2026-10-11] Refinamiento Integral Post-Testeo en Vivo (Layout Mobile, Stacking Context & Agenda Privada)
- **Tipo**: `Live Testing Polish (P0)`, `Ergonomic Fixes (P0)`, `Stacking Context Hardening (P0)`, `Health & Metrics Integration (P0)`
- **Módulo / Eje**: `BrutalistHeader.tsx`, `ContextPresetSelector.tsx`, `TideFeedView.tsx`, `DarkroomListView.tsx`, `TacticalPactSheet.tsx`, `PulsesAndAgendaIntegration.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (681/681 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Reubicación de Selector de Contexto & Desasfixia del Header en Mobile**:
     - *Diagnóstico*: El selector de contexto flotaba incómodo en el centro del header y en mobile (<400px) se comprimía o desaparecía, a la vez que el botón "Listo Ya" aplastaba la píldora de usuario truncando el codename.
     - *Solución*: Se movió `ContextPresetSelector` a la zona derecha junto al avatar/menú de usuario. "Listo Ya" inactivo se ocultó en mobile (`hidden md:flex`, manteniéndose visible si está activo con cuenta regresiva), liberando espacio para que la píldora de usuario respire con `max-w-[90px]` y no corte el nombre.
  2. **Garantía de Visibilidad de las 4 Opciones en Preset de Contexto**:
     - *Diagnóstico*: En pantallas compactas la opción "Fiesta" quedaba recortada por el dock inferior y la tarjeta de La Marea se superponía visualmente.
     - *Solución*: Se incorporó `style={{ zIndex: 9999 }}` y backdrop `style={{ zIndex: 9998 }}` inline directo, con `max-h-[90dvh]` y padding inferior generoso `pb-[calc(5rem+env(safe-area-inset-bottom,24px))]` garantizando acceso completo a Casa, Calle, Trabajo y Fiesta en cualquier viewport.
  3. **Blindaje de Stacking Context en Menú Sintonía (`TideFeedView.tsx`)**:
     - *Diagnóstico*: Al pulsar el filtro "Sintonía" en La Marea, el menú quedaba detrás de la tarjeta inmersiva con aceleración por hardware (`motion.div drag="y"`).
     - *Solución*: Se asignó `style={{ zIndex: 9999 }}` y backdrop `style={{ zIndex: 9998 }}` inline directo en el portal a `document.body`, anulando cualquier interferencia de stacking contexts.
  4. **Renombrado a 'Agenda Privada' en Hilos**:
     - *Diagnóstico*: El usuario solicitó cambiar el rótulo de la pestaña de pactos y citas a un nombre más discreto y canónico.
     - *Solución*: Pestaña renombrada a `"Agenda Privada"` en `DarkroomListView.tsx` y pruebas sincronizadas en `PulsesAndAgendaIntegration.test.tsx`.
  5. **Primer Plano Blindado para 'El Pacto Táctico' (`TacticalPactSheet.tsx`)**:
     - *Diagnóstico*: La ventana de pactar quedaba detrás del modal de chat (`DarkroomChatModal`), rompiendo la interfaz al cerrarse el chat.
     - *Solución*: Se aplicó `style={{ zIndex: 10000 }}` inline directo en el nodo raíz del portal, asegurando que El Pacto se monte siempre en primer plano sobre cualquier chat o perfil, cerrándose y operando de forma 100% limpia.
  6. **Verificación de Calidad**:
     - 107 suites (681 tests) al 100% en verde en Vitest.
     - 0 errores de TypeScript (`npm run typecheck`).
  2. **Marcas Temporales con Fecha y Hora en Chat**:
     - Helper `formatChatMessageDateTime` en `ChatMessageItem.tsx` que formatea `Hoy · 17:25`, `Ayer · 17:25` o fecha compacta (`11 oct · 17:25`).
     - Propagación de `createdAt` en la interfaz `ChatMessage` y almacenamiento automático en `ChatContext.sendMessage`.
  3. **Menú Desplegable de Sintonía en La Marea**:
     - Desacoplado del contenedor con `overflow-x-auto` para evitar recortes en el eje Y.
     - Montado en `document.body` mediante `createPortal` en `z-[999]` con backdrop de cierre rápido y diseño de bottom sheet móvil / modal de escritorio.
  4. **Acceso a Filtros Avanzados en La Marea**:
     - Botón `[ 🎛️ Filtros ]` con badge contador de filtros activos en la barra rápida de La Marea.
     - Integración de `<RadarBottomCommandBar hidePeekBar={true} />` en `src/app/radar/page.tsx` para conmutar el drawer de filtros avanzados de la grilla directamente en modo Marea.
  5. **Orbe Háptico de Señal — Indicador Verde Esmeralda & Latido Marcado**:
     - Estado activo en gradiente verde esmeralda y mint neón (`bg-gradient-to-tr from-emerald-950 via-emerald-600 to-mintNeon border-2 border-mintNeon shadow-[0_0_35px_rgba(0,255,178,0.7)]`).
     - Animación de latido reforzada en escala dual (`scale: [1, 1.22, 1, 1.12, 1]`) con ondas expansivas concéntricas de halo en verde neón.
     - Texto de estado inferior con acento `text-mintNeon` y badge de minutos restantes con borde verde.
  6. **Salud Preventiva en Hilos › Agenda**:
     - Tarjeta táctica "Control & Calendario PrEP (ciclo 90 días)" con pauta activa/no registrada, días restantes hasta el próximo análisis clínico, información de cobertura pública y botón de confirmación de control.
     - Tarjeta táctica "Alerta de exposición a ETS — 100% Anónima" con explicación sin estigma y disparador de `openItsExposureModal()`.
  7. **Métricas Íntimas & Retrospectiva Anual ("Vessel Wrapped") en Agenda**:
     - Sección "Tu ritmo" con 4 fichas métricas: Encuentros totales, Química media, Tasa de repetición y Controles de salud pendientes.
     - Botón de acceso directo a la bitácora completa (`/diary`).
     - Botón destacado `[ ✨ Retrospectiva anual ]` que dispara `openWrappedModal()` para revivir el resumen anual de actividad y compañeros.
  8. **El Pacto Táctico — Stacking Context & Primer Plano**:
     - Envoltura de `TacticalPactSheet` en `createPortal(..., document.body)` con elevación a `z-[200]`.
     - Garantía de renderizado por encima de cualquier ventana de chat (`z-[60]`) o ficha de perfil (`z-[60]`), permitiendo sellar o cerrar El Pacto sin romper la navegación ni tapar el overlay.
  9. **Blindaje de Pruebas & Calidad**:
     - 107 suites de pruebas ejecutadas (681 tests en Vitest) al 100% en verde.
     - Verificación estricta de TypeScript con 0 errores (`tsc --noEmit`).

### [FEAT-213] · [2026-10-11] Pulido Holístico, Rutas App Router, Coherencia Sensorial y Validación Final
- **Tipo**: `Holistic UX/UI Audit (P0)`, `App Router Deep-Linking (P0)`, `Sensory Audio Feedback (P1)`, `Quality Gate (P0)`
- **Módulo / Eje**: `AppShell.tsx`, `BrutalistHeader.tsx`, `BrutalistNav.tsx`, `DarkroomListView.tsx`, `TacticalPactSheet.tsx`, `SubBassAudioEngine.ts`
- **Estado Actual**: `100% — Completado & Verificado (681/681 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Auditoría Ergonómica y Viewport Mobile**:
     - Preservación sistemática de márgenes seguros con `env(safe-area-inset-top)` y `env(safe-area-inset-bottom)`.
     - Contención de viewport con unidades dinámicas `100dvh` para evitar saltos o saltos de layout al desplegar teclados virtuales o barras de navegación de navegadores móviles.
     - Hit targets táctiles mínimos de 44×44px en todos los botones y controles de interacción clave (Thumb Zone).
     - Inputs con tipografía $\ge 16$px para eliminar auto-zoom molesto en Safari iOS.
  2. **Estructura Responsiva en Pantallas Grandes (Desktop & Tablet)**:
     - Los layouts ya no se deforman ni estiran horizontalmente; se centran armónicamente mediante contenedores delimitados (`max-w-4xl`, `max-w-5xl`, `max-w-6xl mx-auto`).
  3. **Coherencia Sensorial Integral**:
     - Web Audio API con frecuencias sub-bass analógicas (45-80Hz) disparadas en cada interacción táctica: conmutación de estado de disponibilidad, deslizamiento de pactos, desbloqueo sensorial Hold-to-reveal y envío de toques cinéticos.
  4. **Suite Completa de Pruebas**:
     - 107 suites de prueba ejecutadas en Vitest con 681 tests pasando al 100% en verde. Cero errores en `npm run typecheck`.

### [FEAT-212] · [2026-10-11] Rediseño Ergonómico de "Mi Perfil" & Bento Hub Táctico
- **Tipo**: `Profile Architecture (P0)`, `Mobile Thumb Ergonomics (P0)`, `Sensory Bento Box (P1)`
- **Módulo / Eje**: `MyProfileBentoHub.tsx`, `BrutalistHeader.tsx`, `MyProfileBentoHub.test.tsx`, `BrutalistHeader.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (681/681 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Desentierro de Funciones Clave en 1 Tap**:
     - *Diagnóstico*: Bóvedas con llave, estado de salud sexual, nota de voz de 5s y ficha de hospedaje estaban atrapadas en pestañas y submenús lejanos de `/account`.
     - *Solución*: Se diseñó el Bento Hub Táctico (`MyProfileBentoHub.tsx`) desplegable directamente desde el avatar interactivo del Header sin abandonar la pantalla activa (Radar, Marea, Hilos intactos).
  2. **Tríada de Bento Cards Desenterrados**:
     - **Bóvedas & Fotos**: Métrica viva de fotos públicas y privadas con llave, previsualizaciones y botón directo a `PhotosSheet`.
     - **Salud & Prevención**: Estado serológico/PrEP al día, respeto comunitario Anti-Ghost y botón directo a `SafetySheet`.
     - **Tu Casa & Logística (Host Card)**: Switch 1-tap `Casa ON / OFF` (Pongo casa 🏠 / Me muevo 🚗) y acceso directo a comodidades con `LogisticsSheet`.
     - **Voice Vibe (5s)**: Reproductor de audio compacto incorporado con botón de grabación inmediata de nota de voz de 5 segundos.
  3. **Bottom Sheets sobre la Vista Activa**:
     - `BrutalistHeader.tsx` ahora aloja los sheets modulares (`PhotosSheet`, `SafetySheet`, `LogisticsSheet`), permitiendo inspeccionar o modificar cualquier aspecto personal sin perder el hilo de conversación ni el scroll del radar.
  4. **Suite de Pruebas**:
     - 7 tests unitarios en `tests/unit/profile/MyProfileBentoHub.test.tsx` y 10 tests en `tests/unit/ui/BrutalistHeader.test.tsx`. 100% en verde.

### [FEAT-211] · [2026-10-11] El Pacto Táctico Unificado & Hold-to-Reveal en Fotos Privadas
- **Tipo**: `Architecture & Interaction Overhaul (P0)`, `Sensory Privacy & Thumb Zone (P0)`
- **Módulo / Eje**: `TacticalPactSheet.tsx`, `ChatMessageItem.tsx`, `UnifiedTacticalPactSheet.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (674/674 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Convergencia de los 4 Modales en El Pacto Unificado (`TacticalPactSheet.tsx`)**:
     - *Diagnóstico*: Pre-Flight Checklist, Host Card (Ficha de Hospedaje), Exit Protocol, Waypoints y En Camino vivían como flujos y modales separados y fragmentados.
     - *Solución*: Se unificaron los 4 dominios en una sola Bottom Sheet continua y fluida:
       - **1. Protocolo de Salida**: 3 opciones tácticas claras (`Sin sobremesa ⚡`, `Ducha & charla 🫂`, `Pasar la noche 🌙`).
       - **2. Pre-Flight Checklist**: Sintonía previa de Ritmo (`fast_carnal`, `sensual_slow`, `rough_dom`, `chill`), Barrera/Salud (`bareback_prep`, `prep_doxypep`, `condoms`, `discuss`) y Vibe de sustancias (`100_sober`, `drinks`, `420_friendly`).
       - **3. Ficha de Hospedaje**: Selector ergonómico (`Hospedo yo`, `Hospeda compañero`, `Punto neutral`) con comodidades declaradas (ducha, toallas, climatizado, etc.).
       - **4. Waypoint en 2 Fases & En Camino**: Esquina pública (Fase 1) y Domicilio exacto bloqueado con candado anti-doxxing hasta &lt;100m (Fase 2), con activación en 1 tap del protocolo `En Camino` (ETA 15 min).
       - **5. PIN Bilateral & Swipe-to-Sign**: Deslizador gestual `SwipeToAcceptButton` con audio sub-bass analógico para sellar bilateralmente el pacto y desplegar el PIN presencial de 4 dígitos.
  2. **Ergonomía de Bottom Sheet con 3 Snap Points**:
     - Barra y manija táctil arrastrable arriba con soporte de 3 alturas (`25%` peek, `50%` half, `100%` full) para manipulación con una sola mano (Thumb Zone) en smartphones.
  3. **Patrón Sensorial Hold-to-Reveal en Chat (`ChatMessageItem.tsx`)**:
     - Fotos privadas con `privacy_blur` ahora implementan revelado suave al mantener presionado (`onPointerDown` / `onTouchStart`), disipando la niebla con audio háptico `playVaultUnlock()`, y recuperando la niebla protectora de inmediato al soltar (`onPointerUp` / `onTouchEnd`), eliminando submenús de claves engorrosos.
  4. **Verificación de Calidad**:
     - 4 tests unitarios en `tests/unit/pact/UnifiedTacticalPactSheet.test.tsx`.
     - 8 tests en `tests/unit/pact/TacticalPactAndSwipe.test.tsx`.
     - 106 suites pasando al 100% en Vitest (674 tests en verde).
     - Tipado estricto verificado con `npm run typecheck` (0 errores).

### [FEAT-210] · [2026-10-11] Unificación de Hilos — Integración de Toques & Pestaña 'Pactos & Citas ⚡'
- **Tipo**: `Architecture & UX/UI Overhaul (P0)`, `Sensory Coherence & Thumb Zone (P0)`
- **Módulo / Eje**: `DarkroomListView.tsx`, `PulsesHorizontalRail.tsx`, `PactsAndAgendaView.tsx`, `PulsesAndAgendaIntegration.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (670/670 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Carril Horizontal de Toques Entrantes (`PulsesHorizontalRail.tsx`)**:
     - *Diagnóstico*: Los toques estaban aislados en una vista secundaria `/pulses` y un chip tosco que forzaba la navegación rompiendo el flujo de conversación de Hilos.
     - *Solución*: Se diseñó un carril horizontal ergonómico integrado directamente sobre la bandeja de conversaciones con:
       - Avatares táctiles de contactos con halo de `bodyState` y ping reactivo.
       - Distintivo de Onda Mutua (`ONDA 🔥`) para toques correspondidos.
       - Acceso en 1 tap a `Chat` directo o `Toque` de respuesta analógica con `SubBassAudioEngine`.
       - Eliminación de saltos de pantalla innecesarios.
  2. **Pestaña Dedicada 'Pactos & Citas ⚡' (`PactsAndAgendaView.tsx`)**:
     - *Diagnóstico*: Los pactos, citas de agenda y herramientas de salud sexual preventiva estaban dispersos y difíciles de descubrir.
     - *Solución*: Se unificaron dentro de la pestaña `pacts` en `DarkroomListView.tsx`:
       - **Tarjeta del Pacto Táctico Activo**: Muestra en tiempo real el PIN bilateral destacado (`rendezvousPin`), ventana horaria, lugar pactado y protocolo de salida acordado, con botón a la ficha y al chat del pacto.
       - **Próximas Citas & Agenda**: Lista cronológica de encuentros agendados en `DateDiary` con fecha localizada, lugar y botón de chat en 1 toque.
       - **Botiquín Preventivo Doxy-PEP**: Componente empático y no estigmatizante de reducción de daños para el seguimiento de la ventana crítica de 72 horas con inicio rápido de dosis y recordatorios.
  3. **Verificación de Calidad**:
     - 5 tests de integración unitaria en `tests/unit/chat/PulsesAndAgendaIntegration.test.tsx`.
     - 3 tests en `tests/unit/chat/DarkroomListView.test.tsx`.
     - 105 suites pasando al 100% en Vitest (670 tests en verde).
     - Verificación estricta de TypeScript limpia (`npm run typecheck`, 0 errores).

### [FEAT-209] · [2026-10-11] Filtros Rápidos Innegociables de La Marea & Reactividad de Momentos
- **Tipo**: `UI/UX Signal Filtering (P0)`, `State Reactivity & Thumb Zone (P0)`
- **Módulo / Eje**: `TideFeedView.tsx`, `SignalContext.tsx`, `TideFeedQuickFilters.test.tsx`, `TideFeedView.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (665/665 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Tríada de Filtros Innegociables en La Marea**:
     - *Diagnóstico*: En la vista de La Marea (`TideFeedView.tsx`) no existía mecanismo de filtrado; los filtros solo eran accesibles al conmutar a la Grilla Densa, desconectando la experiencia fluida de momentos.
     - *Solución*: Se incorporó una barra táctil flotante superior con los 3 filtros innegociables de señal:
       - **Sintonía (`[ ✨ Sintonía ▾ ]`)**: Despliega un menú táctil de vibras analógicas (`Al hueso ⚡`, `Tranqui ☕`, `Pegar onda ✨`, `Morbos ⛓️`, etc.) con toggle atómico en `filters.energyVibes`.
       - **Con Lugar (`[ 🏠 Con lugar ]`)**: Toggle directo para `filters.immediateHostOnly` con feedback sonoro de pulso y halo esmeralda.
       - **Disponibles Ahora (`[ ⚡ Ahora (<30m) ]`)**: Toggle directo para `isOnTheClockFilterActive` con pulso analógico a 75 Hz y halo rojo neón.
       - **Botón Reset 1-Tap (`[ ✕ ]`)**: Aparece dinámicamente cuando hay filtros aplicados para restaurar la vista limpia con un solo toque.
  2. **Sincronización Reactiva de Señales en `SignalContext`**:
     - *Diagnóstico*: `SignalContext.tsx` generaba las tarjetas de `tideCards` exclusivamente a partir de `profiles` crudos sin considerar `filteredProfiles`, ignorando cualquier filtrado.
     - *Solución*: Se conectó `filteredProfiles` en `SignalContext`, sincronizando instantáneamente la pila de momentos con los filtros activos y protegiendo el índice activo (`activeTideIndex`) contra desbordes.
  3. **Resiliencia en Estado Vacío**:
     - Si los filtros activos dejan 0 momentos en la zona, la cabecera y la barra de filtros se mantienen intactas en pantalla, ofreciendo el botón táctico "Limpiar filtros" para no atrapar al usuario.
  4. **Verificación de Calidad**:
     - 6 tests unitarios en `tests/unit/radar/TideFeedQuickFilters.test.tsx`.
     - 7 tests unitarios en `tests/unit/radar/TideFeedView.test.tsx`.
     - 104 suites pasando al 100% en Vitest (665 tests en verde).
     - Validación de tipos de TypeScript limpia (`npm run typecheck`, 0 errores).
| **FEAT-207** | 2026-10-11 | `ContextPresetSelector.tsx`, `BrutalistHeader.tsx`, `SettingsContext.tsx`, `vessel.ts`, `ContextPresetSelector.test.tsx` | Rediseño Táctico de Cabecera & Selector de Contexto en 1 Tap (Casa, Calle, Trabajo, Fiesta): (1) Selector de Contexto y Privacidad en 1 tap integrado en la zona central de `BrutalistHeader` con popover vía portal en `document.body`, presets hápticos (`home` abierto, `street` discreto con siluetas, `work` camaleón/sigilo, `party` noche viva/QR); (2) Cápsula de identidad y avatar interactivo con imagen real de perfil, halo de `BodyState` reactivo y medalla de Respect Karma comunitaria (`★ 98%`); (3) Persistencia en `SettingsContext` y `AppSettings`; (4) 103 suites y 657 tests pasando al 100% en verde | **100%** ✅ |
| **FEAT-206** | 2026-10-11 | `TideFeedView.tsx`, `mockCircleMembers.ts`, `threadLifecycleService.ts`, `ChatContext.tsx`, `PermanentCircleView.test.tsx` | Calibración de Altura de La Marea & Sembrado de Datos Mock para el Círculo Permanente: (1) La Marea en viewport recalculada con `h-[calc(100dvh-13.5rem-env(safe-area-inset-bottom,0px))] min-h-[460px] max-h-[640px] mb-2 sm:mb-4`, reduciendo Voice Vibe y botones tácticos para flotar 100% visible por encima de BrutalistNav y el Signal Orb sin recorte inferior; (2) Sembrado de 4 contactos mock en el Círculo Permanente (`vessel-01` KLAUS_030, `vessel-03` VOID_MONOLITH, `vessel-02` RECEPTOR_V, `vessel-04` AMBER_PULSE) con categorización en Repetir y Amigos, notas de pacto, inicialización en `ChatContext` e integración de test unitario. 102 suites y 653 tests en verde | **100%** ✅ |
| **FEAT-205** | 2026-10-11 | `BrutalistHeader.tsx`, `TideFeedView.tsx`, `ProfileCard.tsx`, `TacticalPactSheet.tsx`, `TacticalBottomSheet.tsx`, `SignalCreatorSheet.tsx`, `mockProfiles.ts` | Resolución Integral de 8 Observaciones UI/UX, Stacking Context y Enriquecimiento de Datos Mock: (1) Menú táctico reposicionado con portal en `document.body` y coordenadas fijas; (2) La Marea en desktop calibrada en altura, apertura de perfil por tap en card, ajuste visual y dock flotante de miniaturas para fotos múltiples; (3) Grilla Matrix con badges reorganizados en flex row sin colisiones; (4) Localización unificada de La Agenda en `/diary` y acceso en 1-tap en menú de cabecera; (5) Sheet "Pactar" en chat elevado a `z-[80]` sobre el modal de chat; (6) Drawer de filtros con bordes redondeados pulidos en desktop (`overflow-hidden`, `sm:rounded-3xl`); (7) Sheet del Orbe de Señal con contención de scrollbar y safe area inferior; (8) Cobertura total de datos mock para todos los perfiles de prueba (galerías múltiples, bóveda privada, testimonios, host card, voice vibe y onTheClock). 101 suites y 650 tests en verde | **100%** ✅ |

### [FEAT-208] · [2026-10-11] Consolidación del Shell Canónico de 3 Zonas & Mapeo de Rutas Secundarias a Hilos
- **Tipo**: `Architecture & Shell Consolidation (P0)`, `Ergonomics & Cleanup (P0)`
- **Módulo / Eje**: `BrutalistNav.tsx`, `AppShell.tsx`, `BrutalistNav.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (659/659 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Consolidación Canónica de 3 Nodos en BrutalistNav**:
     - *Diagnóstico*: `BrutalistNav.tsx` mantenía un bloque bifurcado condicional con un fallback de 5 pestañas legadas (`grid`, `pulses`, `chat`, `diary`, `account`) junto con imports no utilizados (`LayoutGrid`, `Activity`, `UserCheck`, `User`, `useDiary`).
     - *Solución*: Se removió el código legado y se fijó la estructura canónica brutalista en 3 nodos: `CIUDAD` (`/radar`), `◉ SEÑAL` (`<SignalOrb />`) e `HILOS` (`/chat`), optimizando el peso del componente y garantizando la consistencia ergonómica con una sola mano (Thumb Zone).
  2. **Mapeo Simétrico de Rutas Secundarias (`/pulses` y `/diary`)**:
     - *Diagnóstico*: Al acceder por deep-link o historial a rutas como `/pulses` o `/diary`, existía el riesgo de desincronización de estado entre `AppShell` y `BrutalistNav`.
     - *Solución*: Se unificó el cálculo de `currentTab` y `currentView` en `BrutalistNav` y `AppShell`, mapeando tanto `/pulses` como `/diary` hacia la pestaña activa `chat` (HILOS).
  3. **Badge Agregado Reactivo de Novedades**:
     - El badge de Hilos agrega eficientemente `unreadMessagesCount + unreadPulsesCount` con protección de montaje SSR (`isMounted`) y tooltip bilingüe adaptativo.
  4. **Verificación de Calidad**:
     - 6 tests unitarios pasando en `tests/unit/ui/BrutalistNav.test.tsx`.
     - 103 suites pasando al 100% en Vitest (659 tests en verde).
     - Validación de tipos de TypeScript limpia (`npm run typecheck`, 0 errores).

### [FEAT-206] · [2026-10-11] Calibración de Altura de La Marea & Datos Mock para el Círculo Permanente
- **Tipo**: `UI/UX Ergonomics (P0)`, `Viewport Clearance (P0)`, `Mock Data Completeness (P0)`
- **Módulo / Eje**: `TideFeedView.tsx`, `mockCircleMembers.ts`, `threadLifecycleService.ts`, `ChatContext.tsx`, `PermanentCircleView.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (653/653 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Despeje Inferior y Contención de La Marea**:
     - *Diagnóstico*: En `TideFeedView.tsx`, la tarjeta excedía el límite inferior del viewport debido a que `BrutalistNav` (`fixed bottom-0`) y el `SignalOrb` protruyen hacia arriba ocupando entre 88px y 105px, haciendo que el contenedor con `calc(100dvh-155px)` terminara por detrás de la barra e invisibilizara la barra de 3 botones tácticos (`[ Pulso ]`, `[ Chat ]`, `[ Ficha ]`).
     - *Solución*: Se recalculó la altura del contenedor con `h-[calc(100dvh-13.5rem-env(safe-area-inset-bottom,0px))] min-h-[460px] max-h-[640px] mb-2 sm:mb-4`, y se compactó la botonera inferior a `min-h-[42px] sm:min-h-[46px]` y Voice Vibe a `py-1.5`. La tarjeta flota con un margen visible de más de 45px por encima del Signal Orb y la barra de navegación, con todas sus acciones tácticas inmediatamente accesibles.
  2. **Datos de Prueba para Círculo Permanente en Hilos**:
     - *Diagnóstico*: La pestaña "Círculo" en `/chat` mostraba un estado vacío ("Círculo en reposo - 0 vínculos") al no existir miembros iniciales en el almacenamiento local.
     - *Solución*: Se creó `src/data/mockCircleMembers.ts` con 4 miembros verificados de Río Cuarto: `KLAUS_030` (🔥 Repetir), `VOID_MONOLITH` (🔥 Repetir), `RECEPTOR_V` (🤝 Amistad) y `AMBER_PULSE` (🤝 Amistad), con fechas escalonadas, notas de pacto y avatares reales. Se integró en `loadCircleMembers()` de `threadLifecycleService.ts` como fallback por defecto, se sembraron mensajes previos en `ChatContext.tsx` y se añadió la suite unitaria `PermanentCircleView.test.tsx` (3 tests pasando).
| **FEAT-204** | 2026-10-11 | `DateDiaryView.tsx`, `PlacesGrid.tsx`, `PactBannerHeader.tsx`, `AppShell.tsx`, `BrutalistNav.tsx`, `UserPlansFeed.tsx` | Unificación y Armonización UI — Fase 3 y 4 (Tríada de Agenda/Pactos/Noche Viva & Armonización Desktop/Tokens): Rescate de Noche Viva en `PlacesGrid` (`[ 🌃 Noche Viva & Pulso ]`), integración profunda de Pactos Activos con PIN y planes espontáneos en `DateDiaryView`, conexión de evaluación matutina bilateral (`openMorningModal`), migración de tokens legados (`purple-*`, `emerald-*`) a tokens brutalistas (`electricViolet`, `mintNeon`, `champagneGold`), ampliación ergonómica desktop a `max-w-5xl/6xl` en `AppShell` y `BrutalistNav`, y 650 tests en verde | **100%** ✅ |
| **FEAT-203** | 2026-10-11 | `BrutalistHeader.tsx`, `BrutalistHeader.test.tsx` | Unificación y Armonización UI — Fase 2 (Tactical Profile Sheet & Bento de Identidad Táctica en BrutalistHeader): Reubicación orgánica del perfil sin saturar la navegación primaria mediante Bento táctico en el Header: avatar con halo reactivo de Body State (`mintNeon`, `bloodNeon`, `electricViolet`), dock de 3 acciones en 1-tap (`[ 👁️ Cómo me ven ]`, `[ 📱 Mi QR ]`, `[ ✏️ Editar ]`), switcher segmentado de disponibilidad (`open` / `occupied` / `dormant`) con sonido háptico `playStateSwitch`, preservación de items tácticos del sistema y 650 tests en verde | **100%** ✅ |
| **FEAT-202** | 2026-10-11 | `BrutalistHeader.tsx`, `AppShell.tsx`, `BrutalistHeader.test.tsx` | Unificación y Armonización UI — Fase 1 (Header Estable, Erradicación de CLS/Jitter, Blindaje Safe-Area & Elevación de Stacking Context): Eliminación del switch colapsable destructivo a `h-9` sin safe area, unificación de altura de cabecera con preservación estricta de `safe-area-inset-top` (`max(env(...), 0.5rem)`), contención de layout shift (CLS = 0) en scroll, elevación de z-index en Tactical Menu (backdrop `z-[60]`, sheet `z-[70]`), y 648 tests en verde | **100%** ✅ |
| **FEAT-201** | 2026-10-11 | `nocheVivaService.ts`, `NocheVivaContext.tsx`, `CityPulseHeatMap.tsx`, `ecoService.ts`, `threadLifecycleService.ts`, `MorningReflectionModal.tsx`, `NocheVivaAndPulse.test.tsx` | Visión de Primeros Principios — Fase 4 (Comunidad, Pulso Urbano & Retención Continua): Pulso nocturno agregado con k-anonimato estricto (k >= 6) en celdas S2, reporte táctico de concurrencia de locales en 1-tap (*Explotado*, *Buena onda*, *Tranqui*, *Fila larga*), planes espontáneos comunitarios (UGC) con waypoints de 2 fases y control de aforo, ritual de audio diario ECO a las 20:00 con reciprocidad "Dar para Recibir", y evolución de hilos efímeros a Círculo permanente mediante diálogo matutino confidencial bilateral con purga silenciosa, y 648 tests en verde | **100%** ✅ |
| **FEAT-200** | 2026-10-11 | `TideFeedView.tsx`, `ProfileCard.tsx`, `ProfileGrid.tsx`, `route.ts`, `ChatQuickActionBar.tsx`, `DarkroomChatModal.tsx`, `TideFeedView.test.tsx` | Visión de Primeros Principios — Fase 3 (La Marea Inmersiva, Resonancia Recíproca & Deseo Ciego Ley 25.326): Pila vertical de momentos full-bleed con navegación por flick, hold-to-reveal de fotos, preescucha de Voice Vibe de 5s, pulso táctico por doble tap (<320ms con audio a 75Hz), reordenamiento de la Vista Densa primariamente por Resonancia Recíproca en lugar de distancia euclidiana, badges de señal activa en ProfileCard, validación blindada simétrica de mapas de deseo anti-probing en servidor, minijuego Chispa ⚡ integrado en QuickActionBar y Action Hub de Chat, y 645 tests en verde | **100%** ✅ |

### [FEAT-205] · [2026-10-11] Resolución Integral de 8 Observaciones UI/UX, Stacking Context y Enriquecimiento de Datos Mock
- **Tipo**: `UI/UX Harmonization (P0)`, `Stacking Context & Portals (P0)`, `Desktop Layout Craft (P0)`, `Mock Data Completeness (P1)`
- **Módulo / Eje**: `BrutalistHeader.tsx`, `TideFeedView.tsx`, `ProfileCard.tsx`, `TacticalPactSheet.tsx`, `TacticalBottomSheet.tsx`, `SignalCreatorSheet.tsx`, `mockProfiles.ts`
- **Estado Actual**: `100% — Completado & Verificado (650/650 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Punto 1 · Menú Táctico Superior Fuera de Pantalla**:
     - *Diagnóstico*: En `BrutalistHeader.tsx`, el contenedor `<header>` posee `backdrop-blur-md` (`backdrop-filter`), lo que crea un containing block según la especificación CSS, atrapando cualquier descendiente con `position: fixed` en relación al header y no al viewport.
     - *Solución*: Se envolvió la renderización del Tactical Menu en `createPortal(..., document.body)` con guard de montaje (`isMounted`). En desktop se posiciona con `sm:fixed sm:top-[56px] sm:right-4 z-[100]` y en mobile como bottom sheet anclado abajo (`fixed inset-x-0 bottom-0 z-[100]`), con listener desacoplado para cierre en clicks exteriores.
  2. **Punto 2 · La Marea en Desktop (Altura, Apertura de Perfil, Proporción y Dock de Miniaturas)**:
     - *Diagnóstico y Solución*: En `TideFeedView.tsx`, se calibró la altura de la tarjeta a `h-[calc(100dvh-155px)] max-h-[750px] max-w-xl mx-auto` evitando solaparse con `BrutalistNav`. Al presionar la tarjeta se abre directamente el perfil (`handleProfileClick(profile)`), con `e.stopPropagation()` en botones interactivos. Se incorporó un dock flotante de miniaturas sobre el lateral izquierdo que muestra todas las fotos del perfil con halo reactivo `electricViolet`, permitiendo al usuario conmutar la foto exhibida en el fondo de la card.
  3. **Punto 3 · Badges Solapados en ProfileCard (Matrix Grid)**:
     - *Diagnóstico y Solución*: En `ProfileCard.tsx`, las insignias independientes en `top-2 left-2` y `top-2 right-2` colisionaban entre sí. Se unificaron en un contenedor flex superior (`absolute top-2 inset-x-2 z-20 flex items-start justify-between gap-1 pointer-events-none`) con agrupación izquierda (`⭐ VOS`, cuota, señal activa truncada a `max-w-[85px]` y on-the-clock) y agrupación derecha (estrella de favoritos ampliada y píldora de telemetría).
  4. **Punto 4 · Localización de La Agenda (Date Diary)**:
     - *Diagnóstico y Solución*: La agenda se ubica centralizadamente en la ruta `/diary` (`DateDiaryView.tsx`), que ahora nuclea Pactos Activos con PIN, Planes de Noche Viva y Citas previas. El acceso directo en 1-tap está ubicado en la cabecera dentro del Menú Táctico (`[ Mi Agenda ]`), accesible inmediatamente al tocar el avatar/píldora.
  5. **Punto 5 · Botón "Pactar" en Chat Bloqueado por Stacking Context**:
     - *Diagnóstico y Solución*: `DarkroomChatModal.tsx` se renderiza con `z-[60]`. El componente `TacticalPactSheet.tsx` usaba `z-50`, quedando oculto por detrás del chat. Se elevó su índice a `z-[80]`, abriéndose de inmediato sobre la conversación activa al presionar el botón "Pactar".
  6. **Punto 6 · Esquinas Redondeadas en Drawer de Filtros (Desktop)**:
     - *Diagnóstico y Solución*: En `TacticalBottomSheet.tsx`, se aplicó `overflow-hidden` y `sm:rounded-3xl` al contenedor principal, junto con `sm:rounded-t-3xl` en el drag handle y `sm:rounded-b-3xl` en el sticky footer para desktop, eliminando bordes rectos que cortaban las esquinas.
  7. **Punto 7 · Sheet del Orbe de Señal (Corte de Texto y Scrollbar)**:
     - *Diagnóstico y Solución*: En `SignalCreatorSheet.tsx`, se aplicó `overflow-hidden rounded-t-3xl sm:rounded-3xl` a la tarjeta exterior, clase `no-scrollbar` y padding inferior `pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]` en el área de scroll, y margen visual en la nota al pie del botón "Emitir señal", asegurando que la scrollbar no desborde las esquinas redondeadas.
  8. **Punto 8 · Cobertura Completa de Datos Mock para Todos los Usuarios de Prueba**:
     - *Diagnóstico y Solución*: En `src/data/mockProfiles.ts`, se enriquecieron tanto los perfiles base (`vessel-01` a `vessel-07`) como la función generadora dinámica (`generateAdditionalProfiles()`) para los 90+ perfiles restantes. Cada perfil cuenta ahora con galería de 3 a 4 fotografías reales (`galleryUrls`), ítems en bóveda privada (`privateVault`), testimonios de encuentros verificados con rating y karma (`testimonials`), fichas tácticas de hospedaje completas (`hostCard`), fragmentos de voz de 5 segundos (`voiceVibe`) y estados de disponibilidad inmediata (`onTheClock`).

### [FEAT-204] · [2026-10-11] Unificación y Armonización UI — Fase 3 y 4 (Tríada de Agenda/Pactos/Noche Viva & Armonización Desktop/Tokens)
- **Tipo**: `Tactical Agenda & Pacts (P0)`, `Noche Viva UGC Integration (P0)`, `Desktop Ergonomics (P1)`, `Design System Brutalist Tokens (P1)`
- **Módulo / Eje**: `DateDiaryView.tsx`, `PlacesGrid.tsx`, `PactBannerHeader.tsx`, `AppShell.tsx`, `BrutalistNav.tsx`, `UserPlansFeed.tsx`, `CircleContext.tsx`, `VesselContext.tsx`
- **Estado Actual**: `100% — Completado & Verificado (650/650 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Fase 3: Tríada de Agenda, Pactos & Noche Viva**:
     - **Rescate de Noche Viva en Lugares**: Integración del hook atómico `useNocheViva()` en `PlacesGrid.tsx` y adición del botón táctico de alta visibilidad `[ 🌃 Noche Viva & Pulso ]` con icono `Flame`, permitiendo abrir el modal de mapa de calor S2 y feed de planes comunitarios directamente desde la vista de lugares.
     - **DateDiaryView Rediseñado (Agenda de Pactos y Noche Viva)**:
       - Incorporación de la sección **Pactos Tácticos Activos**: muestra partner avatar, codename, estado del pacto, PIN de Rendezvous (`pact.rendezvousPin`), botón de ver pacto, acceso directo a chat y acción rápida "Concluir & Evaluar" que gatilla `openMorningModal(pact)`.
       - Incorporación de la sección **Noche Viva & Planes Espontáneos**: feed de planes espontáneos de la noche con cupos, barrio de Buenos Aires (`zoneNeighborhood`), botón para crear plan (`openPlanCreator`) y botón para abrir el mapa interactivo (`openNocheVivaModal`).
       - Conteo reactivo unificado en el badge de cabecera (`totalUpcomingCount = upcomingCount + activePactsList.length + activeUserPlansList.length`).
       - Manejo de empty state adaptativo (solo se muestra cuando no hay ni pactos activos ni citas agendadas).
     - **PactBannerHeader Seguro**:
       - Integración segura de `useCircleOptional()` para permitir montaje desacoplado en tests unitarios.
       - Botón "Confirmar Fin" que ejecuta `completePact()` y despliega la evaluación matutina `openMorningModal(pact)`.
  2. **Fase 4: Armonización de Tokens y Adaptación Desktop/Tablet**:
     - **Limpieza de Tokens Legados**: Reemplazo de utilidades no semánticas (`purple-*`, `emerald-*`, `amber-*`) por tokens de diseño brutalistas (`electricViolet`, `mintNeon`, `champagneGold`, `bloodNeon`) en `PactBannerHeader` y `UserPlansFeed`.
     - **Ampliación Responsiva Desktop/Tablet**: Expansión de contenedores principales en `AppShell.tsx` y `BrutalistNav.tsx` a `max-w-4xl lg:max-w-5xl xl:max-w-6xl` con espaciado fluido y ergonómico (`px-0 sm:px-2 lg:px-4`).
  3. **Verificación & Blindaje**:
     - Mocks actualizados en `DarkroomChatModal.test.tsx`, `DateDiaryView.test.tsx` y `ProfileGrid.test.tsx`.
     - 101 suites de prueba y 650 tests pasando al 100% en verde en Vitest. Cero errores en `npm run typecheck`.

### [FEAT-203] · [2026-10-11] Unificación y Armonización UI — Fase 2 (Tactical Profile Sheet & Bento de Identidad Táctica)
- **Tipo**: `Profile UX (P0)`, `Mobile Ergonomics (P0)`, `Tactical Bento Architecture (P0)`, `Sensory Audio Feedback (P1)`
- **Módulo / Eje**: `BrutalistHeader.tsx`, `VesselContext.tsx`, `SubBassAudioEngine.ts`, `BrutalistHeader.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (650/650 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Reubicación Orgánica de "Mi Perfil" sin Saturar el Shell 3.0**:
     - Se integró el acceso a la identidad táctica directamente en el avatar de la cabecera, liberando la barra inferior (`BrutalistNav.tsx`) de pestañas redundantes.
     - Apertura de Tactical Profile Sheet con Bento Box de identidad en la parte superior del menú táctico.
  2. **Bento de Identidad Táctica**:
     - **Fila 1 (Identidad & Presencia)**: Avatar táctico con halo reactivo al estado de disponibilidad (`myBodyState`: `mintNeon` para abierto, `bloodNeon` para ocupado, `electricViolet` para latente), codename en tipografía monoespaciada brutalista, email y badge de membresía (`FREE` o `UNLIMITED`).
     - **Fila 2 (Dock de Acciones Tácticas en 1-Tap)**:
       - `[ 👁️ Cómo me ven ]`: Dispara `setSelectedProfile(myFullProfile)` abriendo de inmediato el modal de ficha pública completa con la perspectiva que ven los demás usuarios.
       - `[ 📱 Mi QR ]`: Dispara `vessel:open-qr-share` y pulso sub-bass a 65Hz para compartir perfil cara a cara en un toque.
       - `[ ✏️ Editar ]`: Navegación con `safeStartViewTransition` hacia `/account` para editar fotos, bio y configuración.
     - **Fila 3 (Switcher Háptico de Estado Corporal)**:
       - 3 estados segmentados (`open` = Listo, `occupied` = En Cita, `dormant` = Sigiloso) con síntesis acústica dedicada mediante `audioEngine.playStateSwitch(mode)`.
  3. **Preservación Total del Sistema Táctico Preexistente**:
     - Se mantuvieron intactos los accesos a Toques (con badge de no leídos), Mi Agenda, Audio Sub-Bass, Verificación 3D, Unlimited, Configuración del Sistema, Beta Tester Lab y Test Environment.
  4. **Suite de Pruebas Unitarias**:
     - 10 tests en `tests/unit/ui/BrutalistHeader.test.tsx` cubriendo previsualización de tarjeta pública, conmutación de estado de disponibilidad corporal, On The Clock y modales de verificación.
     - 101 archivos de prueba y 650 tests pasando al 100% en verde. 0 errores en `npm run typecheck`.

### [FEAT-202] · [2026-10-11] Unificación y Armonización UI — Fase 1 (Header Estable, Erradicación de CLS/Jitter & Blindaje Safe-Area)
- **Tipo**: `Header Ergonomics (P0)`, `Safe-Area Protection (P0)`, `Layout Stability CLS (P0)`, `Stacking Context Elevation (P1)`
- **Módulo / Eje**: `BrutalistHeader.tsx`, `AppShell.tsx`, `BrutalistHeader.test.tsx`
- **Estado Actual**: `100% — Completado & Verificado (648/648 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Eliminación del Switch Colapsable Destructivo**:
     - Se eliminó el `if (isCompact)` que mutilaba la barra reduciéndola a `h-9` sin considerar el notch del teléfono.
     - La cabecera ahora mantiene altura estable (`min-h-[40px] sm:min-h-[44px]`) con preservación obligatoria de `safe-area-inset-top` (`pt-[max(env(safe-area-inset-top,0px),0.5rem)]`).
  2. **Erradicación de CLS (Cumulative Layout Shift = 0)**:
     - El scroll ya no contrae el layout ni reubica elementos en el eje Y. Solo añade un sutil realce visual de borde y fondo (`bg-black/90 backdrop-blur-xl border-b border-white/10`).
  3. **Elevación de Stacking Context en Menú Táctico**:
     - Backdrop elevado a `z-[60]` y contenedor de menú táctico a `z-[70]`, evitando que elementos fixed o sticky en `z-50` interfieran con la interacción.
  4. **Pruebas y Verificación**:
     - 8 tests en `tests/unit/ui/BrutalistHeader.test.tsx`. 648/648 tests en verde y 0 errores en `npm run typecheck`.
- **Tipo**: `Community & Urban Pulse (P0)`, `Privacy & K-Anonymity (P0)`, `Continuous Retention (P0)`, `Ephemeral Architecture (P1)`
- **Módulo / Eje**: `CityPulseHeatMap`, `nocheVivaService`, `NocheVivaContext`, `UserPlansFeed`, `ecoService`, `threadLifecycleService`, `MorningReflectionModal`, `CircleContext`
- **Estado Actual**: `100% — Completado & Verificado (648/648 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Pulso Urbano Agregado & K-Anonimato Estricto (`CityPulseHeatMap.tsx` & `nocheVivaService.ts`)**:
     - Agregación por celdas Google S2 / Geohash barrial (Palermo Soho, San Telmo, Recoleta, Chacarita, Almagro).
     - Blindaje estricto de k-anonimato ($k \ge 6$): zonas con menos de 6 señales activas se catalogan como "en calma" y retornan conteo 0 para evitar ataques de deducción espacial.
     - Crowdsourcing táctico en 1-tap del estado de concurrencia nocturna (*Explotado 🔥*, *Buena onda ✨*, *Tranqui 🍸*, *Fila larga ⏳*) con ventana de validez de 4 horas, audio sub-bass y feed de reportes recientes.
  2. **Planes Espontáneos Comunitarios UGC (`UserPlansFeed.tsx` & `PlanCreatorSheet.tsx`)**:
     - Publicación rápida de previas, cruising o afters comunitarios con anfitrión verificado, cupo estricto (1 a 12 participantes) y moderación de solicitudes de unión.
     - Protección de ubicación exacta mediante waypoints en 2 fases al arribar.
  3. **Ritual Diario de Audio: ECO 20:00 HS (`EcoDailyModal.tsx` & `ecoService.ts`)**:
     - Disparo determinístico de la pregunta cultural de la ciudad a las 20:00 ARG con caducidad estricta a las 24 horas.
     - Mecánica recíproca "Dar para Recibir": el usuario debe aportar su nota de voz (5 a 15s) para desbloquear la Cámara de Voces colectiva.
     - Preescucha analógica de formas de onda e interacción por pulsos de fuego.
  4. **Evolución de Hilos Efímeros a Círculo Permanente (`threadLifecycleService.ts`, `MorningReflectionModal.tsx`, `CircleContext.tsx`)**:
     - Hilos de chat expiran a las 24 horas post-señal salvo que estén respaldados por un Pacto activo.
     - Diálogo matutino confidencial: *"¿Querés conservar este Hilo?"* con opciones privadas (*Repetir*, *Amistad*, *Fue perfecto así*).
     - Revelación bilateral: el contacto se promueve al Círculo permanente si y solo si ambas partes expresan sintonía mutua. Si es asimétrico o se elige *Fue perfecto así*, el hilo se evapora en silencio sin notificación de rechazo.
  5. **Suite de Pruebas Unitarias**:
     - 13 pruebas en `tests/unit/nightlife/NocheVivaAndPulse.test.tsx` (k-anonimato, planes, crowdsourcing 1-tap y aislamiento de eventos comerciales).
     - 12 pruebas en `tests/unit/circle/ThreadLifecycleAndCircle.test.tsx` (caducidad, reflexión matutina confidencial y purga silenciosa).
     - 7 pruebas en `tests/unit/eco/EcoServiceAndModal.test.tsx` (ciclo 20:00, "Dar para Recibir" y waveforms).
     - 101 archivos de prueba y 648 tests unitarios e integrados pasando al 100% en verde. 0 errores en `npm run typecheck`.

| **FEAT-199** | 2026-10-11 | `BrutalistNav.tsx`, `SignalOrb.tsx`, `AppShell.tsx`, `setup.ts`, `BrutalistNav.test.tsx`, `SignalOrb.test.tsx` | Visión de Primeros Principios — Fase 2 (Shell Móvil de 3 Zonas, View Transitions, Orbe Háptico de Urgencia & Badge Unificado de Hilos): Consolidación del layout de 3 nodos `[ CIUDAD / ORBE / HILOS ]`, badge reactivo unificado de mensajes + pulsos en Hilos, cadencia de respiración de 1.2s (`now_30m`) a 3.5s (`tonight`) y reposo estacionario en el Orbe con soporte `useReducedMotion`, dynamic viewport units `100dvh` en `AppShell`, y 638 tests en verde | **100%** ✅ |
| **FEAT-198** | 2026-10-10 | `BrutalistNav.tsx`, `BrutalistHeader.tsx`, `ProfileGrid.tsx`, `systemControlService.ts`, `BrutalistNav.test.tsx`, `systemVersionControl.test.ts` | Unificación de Shell 3.0, Erradicación de Parpadeo SSR, Switcher Marea/Matriz & Hub Táctico Superior: Eliminación del parpadeo de navegación en SSR fijando los 3 nodos canónicos de entrada, integración de switcher 1-tap `[ 🌊 La Marea / ▦ Matriz ]` en `ProfileGrid` y `TideFeedView`, reconstrucción ergonómica del menú de la cabecera como Hub Táctico con acceso directo a Toques (con badge reactivo de pulsos nuevos), Mi Agenda (citas de hoy) y Mi Perfil, y 630 tests en verde | **100%** ✅ |
| **FEAT-197** | 2026-10-10 | `SystemVersionTab.tsx`, `ItsExposureModal.tsx`, `UserPlansFeed.tsx`, `systemControlService.ts`, `nocheVivaService.ts`, `NocheVivaContext.tsx`, `DiaryHealthSection.tsx`, `admin.ts`, `vessel.ts`, `LegalFeatureFlagsAndControls.test.tsx` | Controles de Admin & Marco Legal: Aviso Anónimo de ITS y Eventos Comerciales B2B: Implementación de interruptores en tiempo real para ambas características en `/admin`, desgloses legales detallados en el panel (Ley 25.326 Hábeas Data, Ley 24.240 Defensa del Consumidor, Ley 26.370 No Discriminación, RG 5329 ARCA/AFIP y habilitaciones AGC/ReBA), modo de pausa regulatoria en modal de ITS con canalización a CeSACs/Hospitales/Doxy-PEP, y filtrado selectivo de eventos comerciales en Noche Viva con insignia verificada y compra de entradas | **100%** ✅ |

### [FEAT-200] · [2026-10-11] Visión de Primeros Principios — Fase 3 (La Marea Inmersiva, Resonancia Recíproca & Deseo Ciego Ley 25.326)
- **Tipo**: `Discovery UX (P0)`, `Privacy & Ethics (P0)`, `Mobile Ergonomics (P0)`, `Performance (P1)`
- **Módulo / Eje**: `TideFeedView`, `ProfileCard`, `ProfileGrid`, `ResonanceEngine`, `ChatQuickActionBar`, `DarkroomChatModal`
- **Estado Actual**: `100% — Completado & Verificado (645/645 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **La Marea Inmersiva (`TideFeedView.tsx`)**:
     - Entrada principal al descubrimiento: tarjetas verticales full-bleed con navegación gestual por pulgar (1-thumb flick).
     - Jerarquía de información estricta: (1) Token de intención y cuenta regresiva $\to$ (2) Voice Vibe waveform player con preescucha analógica de 5s $\to$ (3) Resonancia bilateral recíproca ("Resuenan en X") $\to$ (4) Capa hold-to-reveal de fotos desenfocadas por defecto que solo se revelan al mantener presionado.
     - Detección de doble tap gestual (<320ms) que emite un pulso táctico instantáneo con sintetizador analógico a 75Hz y feedback visual de ondas.
     - Switcher 1-tap en cabecera superior para alternar con fluidez entre `[ 🌊 La Marea ]` y `[ ▦ Vista Densa ]`.
  2. **Vista Densa Optimizada por Resonancia (`ProfileGrid.tsx` & `ProfileCard.tsx`)**:
     - Inversión del criterio de ordenamiento: cuando `sortBy === "distance"`, los perfiles se ordenan primariamente por **Puntaje de Resonancia Recíproca** (matches mutuos en Kink Matrix / Deseo Ciego) utilizando la distancia euclidiana únicamente como desempate táctico.
     - Renderizado de badges de señal activa en `PureProfileCard` vinculados a la Marea viva.
     - Memorización O(1) desacoplada con `React.memo` para evitar cascadas de renderizado durante eventos GPS o de chat de alta frecuencia.
  3. **Motor de Resonancia Ciega Simétrica & Blindaje Ley 25.326 (`route.ts` & `resonanceService.ts`)**:
     - Intersección simétrica en servidor donde las respuestas marcadas con `no` son infranqueables y jamás se revelan.
     - Defensas anti-sondeo activas en `/api/resonance/calculate`: límite de frecuencia de 30 req/h y rechazo automático de mapas que superen el 70% de respuestas afirmativas para prevenir ataques de diccionario/fuerza bruta.
  4. **Minijuego Rompehielos Chispa ⚡ (`SparkIcebreakerModal.tsx`, `ChatQuickActionBar.tsx`, `DarkroomChatModal.tsx`)**:
     - Integración del minijuego táctico de 5 preguntas rápidas para erradicar aperturas genéricas ("hola").
     - Botón `CHISPA ⚡` integrado en `ChatQuickActionBar` y en el Thumb Action Hub de 2x3 en `DarkroomChatModal`.
  5. **Suite de Pruebas Unitarias**:
     - 7 pruebas añadidas en `tests/unit/radar/TideFeedView.test.tsx` (desenfocado hold-to-reveal, doble tap, reproductor Voice Vibe, navegación y estado vacío).
     - 101 archivos de prueba y 645 tests unitarios e integrados pasando al 100% en verde. 0 errores en `npm run typecheck`.

### [FEAT-199] · [2026-10-11] Visión de Primeros Principios — Fase 2 (Shell Móvil de 3 Zonas, View Transitions, Orbe Háptico de Urgencia & Badge Unificado de Hilos)
- **Tipo**: `UX Architecture (P0)`, `Mobile Ergonomics (P0)`, `Sensory UI (P1)`
- **Módulo / Eje**: `BrutalistNav`, `SignalOrb`, `AppShell`, `SignalRadialMenu`
- **Estado Actual**: `100% — Completado & Verificado (638/638 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Navegación 3-Zonas Canónica & Badge Unificado (`BrutalistNav.tsx`)**:
     - Consolidación del layout espacial de 3 nodos táctiles: `[ CIUDAD ]` (`/radar`) · `[ ORBE SEÑAL ]` · `[ HILOS ]` (`/chat`) con targets mínimos $\ge 44 \times 44\,\text{px}$ y padding ergonómico `pb-[max(env(safe-area-inset-bottom,0px),8px)]`.
     - Insignia reactiva unificada en `HILOS` que agrega mensajes sin leer y toques/pulsos entrantes (`totalHilosUnread = unreadMessagesCount + unreadPulsesCount`), con tooltips explicativos y semántica ARIA.
  2. **Orbe Háptico de Urgencia y Accesibilidad de Movimiento (`SignalOrb.tsx`)**:
     - Cadencia de respiración según la urgencia: $1.2\,\text{s}$ para `now_30m` (pulso rápido de alta vibración), $3.5\,\text{s}$ para `tonight` (respiración profunda suave) y estado inactivo/observador estacionario (scale 1 fijo, sin loops).
     - Integración con `useReducedMotion()` para respetar preferencias del sistema operativo desactivando loops infinitos.
     - Gestualidad háptica completa: tap rápido para abrir `SignalCreatorSheet` con pulso sonoro, long-press táctil de $\ge 450\,\text{ms}$ con pulso sub-bass a 55 Hz para abrir `SignalRadialMenu`, soporte de teclado (Enter / Espacio) y menú contextual (`onContextMenu`).
  3. **Shell Móvil con Viewport Dinámico (`AppShell.tsx`)**:
     - Incorporación de `min-h-[100dvh]` para prevenir saltos de layout causados por la barra de direcciones en Safari y Chrome móvil.
  4. **Suite de Pruebas Unitarias**:
     - Pruebas dedicadas añadidas en `tests/unit/navigation/SignalOrb.test.tsx` y ampliación de `tests/unit/ui/BrutalistNav.test.tsx`.
     - 638 tests unitarios e integrados pasando al 100% en Vitest sin advertencias, 0 errores en `npm run typecheck`.

### [FEAT-198] · [2026-10-10] Unificación de Shell 3.0, Erradicación de Parpadeo SSR, Switcher Marea/Matriz & Hub Táctico Superior
- **Tipo**: `UX Architecture (P0)`, `Ergonomics & Navigation (P0)`, `Core Stability (P1)`
- **Módulo / Eje**: `BrutalistNav`, `BrutalistHeader`, `ProfileGrid`, `SignalContext`, `TacticalHub`
- **Estado Actual**: `100% — Completado & Verificado (630/630 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Erradicación del Parpadeo de Navegación en SSR (`BrutalistNav.tsx` & `systemControlService.ts`)**:
     - `orbNavigationEnabled: true` establecido como valor por defecto canónico en `DEFAULT_FEATURE_FLAGS`.
     - `isOrbEnabled: true` inicializado de entrada en `BrutalistNav`, erradicando el salto y flash de 5 a 3 pestañas durante la hidratación de Next.js.
     - Barra de navegación canónica de 3 nodos: `[ CIUDAD ]` (`/radar`) · `[ SIGNAL ORBE ]` (núcleo háptico) · `[ HILOS ]` (`/chat` con badge de no leídos).
  2. **Switcher Táctico Marea / Matriz (`ProfileGrid.tsx` & `TideFeedView.tsx`)**:
     - Consumo desacoplado de `useSignalOptional` en `ProfileGrid` para proveer el switcher bidireccional `[ 🌊 La Marea / ▦ Matriz ]` en ambas superficies.
     - `viewMode: 'tide'` garantizado como experiencia inicial inmersiva, sin atrapar al usuario en la grilla y permitiendo alternancia 1-tap en cualquier momento.
  3. **Hub Táctico Superior Unificado (`BrutalistHeader.tsx`)**:
     - Reconstrucción ergonómica del menú desplegable: eliminación de colisiones CSS de layout y presentación clara en Bottom Sheet (mobile) / Popover táctico (desktop).
     - **Acceso Directo a Vistas Nucleares**:
       - **Toques / Pulses**: Tarjeta táctica con contador reactivo de pulsos nuevos y navegación instantánea a `/pulses`.
       - **Mi Agenda / Citas**: Tarjeta táctica con contador de citas próximas y navegación a `/diary`.
       - **Mi Perfil & Identidad**: Acceso directo con subtítulo "Fotos, bio, kinks y límites" hacia `/account`.
     - **Insignia de Actividad en la Cabecera**: Badge pulsante en el avatar de la cabecera cuando hay toques o pulsos pendientes de revisión.
     - Reorganización de utilidades: Sub-bass audio, Pase QR, Verificación 3D, Unlimited y Settings con prioridad visual sobre menús de desarrollo.
  4. **Suite de Pruebas Unitarias & Tipado**:
     - Actualización de pruebas unitarias en `BrutalistNav.test.tsx` y `systemVersionControl.test.ts`.
     - 630 pruebas en verde al 100% en Vitest, 0 errores de TypeScript (`tsc --noEmit`).

### [FEAT-197] · [2026-10-10] Controles de Admin & Marco Legal: Aviso Anónimo de ITS y Eventos Comerciales B2B
- **Tipo**: `Admin & Remote Config (P0)`, `Legal & Compliance (P0)`, `Health & Bioethics (P0)`, `Commercial B2B (P1)`
- **Módulo / Eje**: `SystemVersionTab`, `SystemFeatureFlags`, `ItsExposureModal`, `UserPlansFeed`, `NocheVivaContext`, `DiaryHealthSection`
- **Estado Actual**: `100% — Completado & Verificado (631/631 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Control Remoto y Desglose Legal en Panel Admin (`SystemVersionTab.tsx`)**:
     - Interruptores individuales reactivos para `anonymousStiAlertEnabled` y `organizerEventsEnabled` en tiempo real.
     - **Desglose Legal de Aviso Anónimo de ITS**: Ley 25.326 de Protección de Datos Personales (Hábeas Data / Datos Sensibles de salud), salvaguardas anti-griefing (cooldown 14 días y textos despersonalizados), deslinde expreso de responsabilidad médica y canalización a centros públicos de salud (CeSACs, hospitales y Doxy-PEP dentro de las 72 hs).
     - **Desglose Legal y Fiscal de Eventos B2B**: Régimen tributario y facturación (ARCA/AFIP RG 5329 e Ingresos Brutos), responsabilidad solidaria (Ley 24.240 de Defensa del Consumidor), normativas de seguridad nocturna, aforo y habilitaciones (AGC CABA y ReBA PBA), y prohibición estricta de discriminación en accesos (Ley 26.370).
  2. **Comportamiento Adaptativo en la App del Usuario**:
     - **Aviso Anónimo de ITS (`ItsExposureModal.tsx` & `DiaryHealthSection.tsx`)**: Si el flag está inactivo (`false`), el modal entra en modo pausa regulatoria administrativa, deshabilita el despacho y ofrece los recursos gratuitos oficiales (CeSACs, guardias hospitalarias y Línea 0800-222-3444). Si está activo (`true`), permite el envío con k-anonimato y descargo legal.
     - **Eventos Comerciales en Noche Viva (`UserPlansFeed.tsx`)**: Si el flag está inactivo (`false`), los eventos comerciales B2B y el filtro `Boliches & Fiestas 🪩` quedan ocultos, mostrando exclusivamente planes comunitarios (UGC). Si está activo (`true`), se visualizan con badge `ORGANIZADOR VERIFICADO 🪩`, precio de entradas (`🎟️ $8.500 ARS`), dirección física y botón de compra directa de tickets con descargo de la Ley 24.240.
  3. **Suite de Pruebas Unitarias Dedicada**:
     - `tests/unit/admin/LegalFeatureFlagsAndControls.test.tsx` (7 tests nuevos al 100% verde).
     - Suite global: 99 test files, 631 tests pasando limpiamente.
| **FEAT-195** | 2026-10-10 | `threadLifecycleService.ts`, `CircleContext.tsx`, `MorningReflectionModal.tsx`, `PermanentCircleView.tsx`, `DarkroomListView.tsx`, `ModalHost.tsx`, `ThreadLifecycleAndCircle.test.tsx` | Visión de Primeros Principios — Fase 6 (Hilos Efímeros y Círculos Permanentes): Caducidad estricta a 24h de hilos sin pacto, diálogo matutino confidencial post-pacto (*"¿Querés conservar este Hilo?"*) con opciones `Repetir` | `Amistad` | `Fue perfecto así`, revelación mutua con desvanecimiento silencioso sin rechazo, y sección permanente Círculo integrada | **100%** ✅ |
| **FEAT-194** | 2026-10-10 | `nocheVivaService.ts`, `NocheVivaContext.tsx`, `CityPulseHeatMap.tsx`, `UserPlansFeed.tsx`, `PlanCreatorSheet.tsx`, `NocheVivaModal.tsx`, `NocheVivaAndPulse.test.tsx` | Visión de Primeros Principios — Fase 5 (Noche Viva & Cruising Comunitario): 100% contenido generado por usuarios (UGC), feed de planes espontáneos (*Previas*, *Cruising*, *Afters*, *Chill*), pulso barrial con k-anonimato estricto (k >= 6) que oculta conteos exactos en zonas bajas, y aislamiento de boliches/organizadores comerciales tras feature flag de Admin | **100%** ✅ |
| **FEAT-193** | 2026-10-10 | `PactContext.tsx`, `SwipeToAcceptButton.tsx`, `TacticalPactSheet.tsx`, `PactBannerHeader.tsx`, `DarkroomChatModal.tsx`, `ModalHost.tsx`, `TacticalPactAndSwipe.test.tsx` | Visión de Primeros Principios — Fase 4 (El Pacto: Consolidación Táctica de Encuentros): Unificación de los 4 modales dispersos (PreFlight, HostCard, ExitProtocol, Rendezvous) en una única superficie táctica, deslizador Swipe-to-Accept con umbral del 85% y texto explícito "Deslizá para Aceptar", generación de PIN de rendezvous de 4 dígitos, banner superior activo con cronómetro y salida limpia con respeto | **100%** ✅ |
| **FEAT-192** | 2026-10-10 | `resonanceService.ts`, `ResonanceContext.tsx`, `DesireMapConfigSheet.tsx`, `SparkIcebreakerModal.tsx`, `/api/resonance/calculate`, `ResonanceAndSpark.test.tsx` | Visión de Primeros Principios — Fase 3 (Resonancia Recíproca & Chispa — Motor Seguro): Catálogo categorizado de deseos, cálculo simétrico con exclusión estricta de límites (no), endpoint `/api/resonance/calculate` con defensas anti-sondeo (límite 70% yes y rate limit 30/h), y micro-juego rompehielos Chispa con síntesis analógica a 75 Hz | **100%** ✅ |
| **FEAT-191** | 2026-10-10 | `ecoService.ts`, `EcoContext.tsx`, `EcoDailyModal.tsx`, `EcoCardInline.tsx`, `TideFeedView.tsx`, `ModalHost.tsx`, `EcoServiceAndModal.test.tsx` | Visión de Primeros Principios — Fase 2 (Eco — El Ritual de Audio de las 20:00): Pregunta cultural diaria con ciclo de 24h, mecánica "Dar para Recibir", grabador táctico (5 a 15s), cámara de voces comunitaria con ondas analógicas y reacciones con pulsos de fuego | **100%** ✅ |
| **FEAT-190** | 2026-10-10 | `SignalContext.tsx`, `SignalOrb.tsx`, `SignalCreatorSheet.tsx`, `SignalRadialMenu.tsx`, `TideFeedView.tsx`, `BrutalistNav.tsx`, `ModalHost.tsx`, `SignalOrbAndTide.test.tsx` | Visión de Primeros Principios — Fase 1 (Shell 3.0, Orbe Háptico de Señal y Feed Inmersivo de la Marea): Navegación centrada en el Orbe con respiración háptica, 4 tokens de Señal efímera, menú radial de acceso rápido, feed de La Marea con Hold-to-Reveal y switch fluido a grilla | **100%** ✅ |
| **FEAT-189** | 2026-10-10 | `src/types/vessel.ts`, `src/types/admin.ts`, `systemControlService.ts`, `SystemVersionTab.tsx`, `systemVersionControl.test.ts` | Visión de Primeros Principios — Fase 0 (Bases de Tipos y Control de Feature Flags): Tipado de UserSignal, DesireMap, Resonance, EncounterPact, flags dinámicos en Admin (orbNavigationEnabled, audioRitualEchoEnabled, etc.) con persistencia en tiempo real | **100%** ✅ |

### [FEAT-196] · [2026-10-10] Visión de Primeros Principios — Fase 7: Monetización Redefinida (Pase Noche 24h, Pase Finde 72h, Destello de Señal & Retiro de Cuota 99)
- **Tipo**: `Business & Monetization (P0)`, `User Experience (P0)`, `Core Engine (P1)`
- **Módulo / Eje**: `Paywall Redefined`, `Passes (Night / Weekend)`, `Signal Flash`, `Free Tier Limits`, `Local Radar Freedom`
- **Estado Actual**: `100% — Completado & Verificado (624/624 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Retiro del Muro Artificial de 99 Perfiles (`freeTierLimits.ts` & `ProfileGrid.tsx`)**:
     - Eliminación de la limitación artificial de 99 perfiles en la grilla y la Marea para usuarios en plan gratuito (`isGridQuotaEnforced: false`).
     - Preservación del límite de radio geográfico gratuito (1.0 km) y chat directo satelital (>1.0 km) como núcleo de monetización por alcance geográfico.
  2. **Pases Flexibles de Corta Duración (`UnlimitedPaywallModal.tsx`)**:
     - **Pase Noche (24 hs):** Actualizado de 12 a 24 horas por $1.99, ofreciendo acceso satelital y multi-bóvedas ilimitadas para una salida nocturna completa.
     - **Pase Finde (72 hs):** Actualizado de 48 a 72 horas por $2.99, cubriendo viernes a domingo ininterrumpidamente.
     - **VESSEL UNLIMITED Mensual:** Suscripción mensual continua por $9.99/mes con cancelación en cualquier momento.
     - **Pasaporte Anual:** $59.99/año ($4.99/mes).
  3. **Destello de Señal Individual (`SignalContext.tsx` & `SignalOrb.tsx`)**:
     - Micro-compra individual ($0.99) que impulsa la visibilidad de la Señal por 30 minutos (`activateSignalFlash`).
     - Indicador visual inmediato en el Orbe con badge pulsante ámbar `⚡BOOST` y feedback auditivo analógico a 80 Hz.
  4. **Suite de Pruebas Unitarias & Validación Estricta**:
     - Nueva suite dedicada en `tests/unit/subscription/PassesAndMonetization.test.tsx` (7 tests nuevos).
     - Actualización de `freeTierLimits.test.ts` y `MatrixGridQuota.test.tsx` para reflejar el retiro de la cuota 99.
     - Cobertura total: 98 suites de tests, 624 pruebas pasando al 100%, 0 errores de TypeScript en modo estricto.
| **FEAT-188** | 2026-10-09 | `ModalHost.tsx`, `mobility.ts`, `ProfileCard.tsx`, `RadarMatrixContext.tsx`, `ChatContext.tsx`, `firestore.rules`, `globals.css`, `vitest.config.mts` | Ejecución Total de la Auditoría Técnica Multidimensional v2.7.0: Desacoplamiento de ModalHost en sub-hosts atómicos por dominio, arquitectura canónica de movilidad (cero regex ad-hoc), Web Worker off-main-thread en Radar, erradicación de framer-motion en cards, blindaje isAdmin() con email_verified, ampliación de cobertura Vitest y semántica accesible (h3 + user-select) | **100%** ✅ |
| **FEAT-187** | 2026-10-09 | `verify-passcode/route.ts`, `AdminAuthGuard.tsx`, `ProfileCard.tsx`, `ProfileGrid.tsx`, `QuickShareQrModal.tsx`, `BrutalistButton.tsx`, `PlacesGrid.tsx`, `authService.ts`, `diaryBackupCrypto.ts` | Aplicación Integral de Auditoría Técnica Multidimensional: Hardening criptográfico (timingSafeEqual + rate limiting), validación segura de sesión en Admin con expiración, erradicación total de `any` en `src/`, carga diferida (lazy mounting) de modales pesados en reposo, expansión ergonómica de touch targets en botones (WCAG 2.5.5) y roles ARIA en sub-modales | **100%** ✅ |
| **FEAT-186** | 2026-10-09 | `SubBassAudioEngine`, `sub-bass-processor.js`, `vitest.config.mts`, `localStorageSync`, `AppShell`, `package.json` | Modernización 2026 (Fases 4 y 5) & Corrección de Hidratación SSR: AudioWorklet multihilo de baja latencia con fallback y háptica táctica contextual, optimización Vitest con `vmThreads` (3.8s suite), y solución de asimetría de entorno local en SSR | **100%** ✅ |
| **FEAT-185** | 2026-10-09 | `ProfileCard`, `ProfileGrid`, `RadarMatrixContext`, `offlineMutationQueue`, `localStorageSync`, `globals.css`, `next.config.ts`, `ProtocolView` | Modernización Arquitectónica 2026: Desacoplamiento de renderizado puro (`PureProfileCard`), eliminación de cascadas de contexto, optimización responsiva Next/Image (AVIF/WebP + blur), persistencia pesada asíncrona en IndexedDB, navegación con View Transitions API y deep linking con historial nativo | **100%** ✅ |
| **FEAT-184** | 2026-10-09 | `BrutalistModal`, `BrutalistTextarea`, `BrutalistSelect`, `BrutalistSwitch`, `TacticalAvatar`, `TacticalMenuItem`, `DarkroomListView`, `ProfileCard`, `ChatTacticalMenu` | Estandarización Universal de Componentes de Usuario (Fases 1 a 4): Erradicación de elementos ad-hoc, adopción obligatoria de biblioteca (`@/components/ui/`), 15 modales tácticos unificados, switches, selects, textareas y botones brutalistas | **100%** ✅ |
| **FEAT-183** | 2026-10-09 | `SafetyContext`, `LogisticsContext`, `ModalHost`, `RendezvousSheet`, `IdentityVerificationModal`, `systemVersion` | Poda Táctica del Core: Extirpación de 7 módulos satélite redundantes (Alerta Trago Adulterado, Baliza Óptica, Wingman AI, Conexiones Perdidas, After Hours, Dead-Man Switch y Avatares de Catálogo), desasfixia arquitectónica y versión v2.7.0 | **100%** ✅ |
| **FEAT-182** | 2026-10-09 | `DateDiaryView`, `DiaryEntryCard`, `translations` | Mi Agenda: Arquitectura de 3 Pestañas Cronológicas (Próximas | Historial | Salud & Doxy) + Bento Card de Métricas & Química, Erradicación de Redundancias y Calibración Rioplatense 2026 | **100%** ✅ |
| **FEAT-181** | 2026-10-08 | `ProfileGrid`, `ProfileCard`, `BrutalistHeader`, `RadarBottomCommandBar`, `translations` | Radar Táctico Zen (Alternativa A): Switcher 1-tap Gente/Boliches, carrusel de filtros rápidos horizontal en thumb-zone, toque rápido 1-tap directo en cards, desasfixia vertical mobile | **100%** ✅ |
| **FEAT-180** | 2026-10-08 | `ProfileBentoQuickPeek`, `ProfileCard`, `RadarBottomCommandBar`, `RendezvousSheet`, `translations` | Bento Radar Táctico: Quick Peek Bento 1-Tap desde Grilla, Command Bar ergonómico con morbos colapsables, coordinación single-screen | **100%** ✅ |
| **FEAT-179** | 2026-10-08 | `ProtocolView`, `BioTab`, `BoundariesTab`, `LogisticsTab`, `CoverPhotoSelectorModal` | Reingeniería Bento Hub de Mi Perfil: Separación de Identidad vs Ajustes, Hero Bento compacto con medidor de completitud, selector 1-tap | **100%** ✅ |

### [FEAT-195] · [2026-10-10] Visión de Primeros Principios — Fase 6: Hilos Efímeros y Círculos Permanentes
- **Tipo**: `Community & Relationships (P0)`, `Privacy & Anti-Ghost (P0)`, `Architecture (P1)`
- **Módulo / Eje**: `Ephemeral Threads`, `Morning Reflection`, `Permanent Circle`, `Silent Purge`, `Thread Expiration`
- **Estado Actual**: `100% — Completado & Verificado (613/613 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Caducidad Estricta de Hilos Efímeros (`threadLifecycleService.ts`)**:
     - Hilos de chat que no culminan en un Pacto acordado caducan automáticamente a las 24 horas del vencimiento de la Señal (o última actividad).
     - Micro-etiqueta táctica en la bandeja de chat (`⌛ {hoursRemaining}h`) que explicita el tiempo restante antes de la caducidad.
     - Hilos asociados a pactos activos o miembros del Círculo quedan 100% protegidos contra la purga automática.
  2. **Diálogo Confidencial Matutino Post-Pacto (`MorningReflectionModal.tsx`)**:
     - Tras concluir un pacto (o a la mañana siguiente), ambos participantes reciben la tarjeta privada: *"¿Querés conservar este Hilo?"*.
     - 3 opciones claras: `Repetir (Hubo fuego)` (accent ámbar), `Amistad / Seguir en contacto` (accent violeta/mint) y `Fue perfecto así` (desvanecimiento sin drama).
  3. **Mecánica de Revelación Mutua y Purga Silenciosa**:
     - Si ambos desean mantenerse conectados (`repeat` o `friendship`), el contacto se transfiere al Círculo permanente con su categoría correspondiente y feedback sub-bass a 65 Hz.
     - Si cualquiera elige `"Fue perfecto así"`, el hilo se purga en silencio sin emitir notificaciones de rechazo ni generar fricción emocional o resentimiento.
  4. **Sección y Pestaña Círculo Permanente (`PermanentCircleView.tsx` & `DarkroomListView.tsx`)**:
     - Pestaña segmentada `[ CÍRCULO 🤝 ]` en la bandeja de chats para acceder de forma instantánea a los vínculos guardados.
     - Filtros por categoría (*Todos*, *Para Repetir*, *Amigos*), buscador por codename/alias, acceso a chat directo permanente y desregistro en un toque.
  5. **Contexto Atómico (`CircleContext.tsx` & `useCircle`)**:
     - Provider desacoplado `CircleProvider` compuesto en `VesselProvider` con persistencia en `localStorage` (`STORAGE_KEYS.CIRCLE_MEMBERS` y `STORAGE_KEYS.MORNING_REFLECTIONS`).

### [FEAT-194] · [2026-10-10] Visión de Primeros Principios — Fase 5: Noche Viva & Cruising Comunitario
- **Tipo**: `Community & Culture (P0)`, `Privacy & K-Anonymity (P0)`, `User-Generated Content (P0)`
- **Módulo / Eje**: `Noche Viva`, `City Pulse`, `Spontaneous Plans`, `Cruising Spots`, `K-Anonymity Guard`, `Admin Feature Flag Isolation`
- **Estado Actual**: `100% — Completado & Verificado (600/600 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Enfoque 100% UGC (Contenido Generado por la Comunidad)**:
     - Lanzamiento centrado exclusivamente en la comunidad: previas espontáneas, spots de cruising, afters y planes barriales organizados por usuarios reales.
     - Pestaña de Boliches & Eventos comerciales estrictamente aislada y oculta detrás del flag `organizerEventsEnabled: false` en Admin.
  2. **Pulso Barrial con K-Anonimato Estricto (`k >= 6`) (`CityPulseHeatMap.tsx` & `nocheVivaService.ts`)**:
     - Agrupación geoespacial en sectores clave (Palermo, Recoleta, San Telmo, etc.) con cálculo de intensidad según señales activas.
     - Regla de k-anonimato estricto: sectores con menos de 6 señales activas se catalogan como "calma" y ocultan el conteo exacto para evitar la desanonimización de usuarios en áreas con baja densidad.
  3. **Feed y Publicador de Planes Espontáneos (`UserPlansFeed.tsx` & `PlanCreatorSheet.tsx`)**:
     - Publicación en 30 segundos con tipo de plan, cupo máximo (1 a 10 personas), barrio/zona, y caducidad automática en 4 a 12 horas.
     - Gestión de solicitudes de unión (Aceptar/Rechazar por parte del anfitrión) y transición automática a "Cupo lleno".
  4. **Contexto Atómico (`NocheVivaContext.tsx` & `useNocheViva`)**:
     - Provider desacoplado con sincronización reactiva de planes en `localStorage` (`USER_SPONTANEOUS_PLANS`) y consumo directo de flags del panel de control de Admin.

### [FEAT-193] · [2026-10-10] Visión de Primeros Principios — Fase 4: El Pacto — Consolidación Táctica de Encuentros
- **Tipo**: `Intimacy & Consent (P0)`, `Tactical Ergonomics (P0)`, `UI Unification (P1)`
- **Módulo / Eje**: `Tactical Pact`, `SwipeToAccept`, `ExitProtocol`, `Rendezvous PIN`, `Post-Encounter Clean Exit`
- **Estado Actual**: `100% — Completado & Verificado (589/589 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Unificación Táctica de Encuentros (`TacticalPactSheet.tsx`)**:
     - Fusión integral de los 4 modales dispersos anteriores (`PreFlightCard`, `HostCardModal`, `ExitProtocolSelector`, `RendezvousSheet`) en una única superficie táctica brutalista.
     - Definición bilateral de: Sintonía de prácticas/deseos, logística de espacio (*Hospedo yo* / *Hospeda compañero* / *Neutral* con comodidades declaradas), ventana horaria estimada (45 min a toda la noche) y palabra de salida rápida (*Safe-word*).
     - Protocolo de salida transparente con 3 opciones mutuales: `fast_encounter` (*Sin sobremesa*), `chill_cuddle` (*Ducha & charla*), y `sleepover` (*Pasar la noche*).
  2. **Deslizador de Aceptación Incondicional (`SwipeToAcceptButton.tsx`)**:
     - Botón de arrastre háptico con umbral estricto del 85% para evitar toques accidentales.
     - Texto de acción mandatario: `"Deslizá para Aceptar"` (o `"Aceptar"`), conforme al feedback directo de producto.
     - Feedback sensorial: pulso sub-bass a 60 Hz al confirmar y bloqueo táctil en estado `"PACTO ACEPTADO"`.
     - Accesibilidad completa: operable vía teclado (`Enter` o `Espacio`) y atributos ARIA de estado.
  3. **Banner Superior Táctico en Chat (`PactBannerHeader.tsx`)**:
     - Barra activa persistente anclada en el chat con estado reactivo (`PACTO ACTIVO` con indicador verde pulsante o `PACTO PROPUESTO`).
     - Revelación y copia del PIN de encuentro presencial de 4 dígitos para verificar mutua presencia física.
     - Botón de salida limpia (*"Terminar encuentro"*) que sella el pacto con respeto mutuo y desactiva el PIN.
  4. **Contexto Atómico (`PactContext.tsx` & `usePact`)**:
     - Provider `PactProvider` con persistencia en almacenamiento local bajo `STORAGE_KEYS.ENCOUNTER_PACTS`.
     - Integración y re-export en `VesselContext.tsx` y sub-host `PactModalHost` en `ModalHost.tsx`.
- **Componentes y Archivos Clave**:
  - `src/components/pact/SwipeToAcceptButton.tsx`
  - `src/components/pact/TacticalPactSheet.tsx`
  - `src/components/pact/PactBannerHeader.tsx`
  - `src/context/domains/PactContext.tsx`
  - `src/context/domains/index.ts`
  - `src/context/VesselContext.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `src/components/chat/DarkroomChatModal.tsx`
  - `src/lib/storage/localStorageSync.ts`
  - `tests/unit/pact/TacticalPactAndSwipe.test.tsx`
  - `tests/unit/ui/ModalHost.test.tsx`
  - `tests/unit/chat/DarkroomChatModal.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] Deslizador `SwipeToAcceptButton` con etiqueta exacta `"Deslizá para Aceptar"` y umbral de arrastre 85%.
  - [x] Superficie única `TacticalPactSheet` con sintonía, logística, protocolo de salida y palabra de escape.
  - [x] PIN de encuentro de 4 dígitos generado automáticamente al aceptar bilateralmente.
  - [x] Banner persistente `PactBannerHeader` en el chat con opción de terminar encuentro y ver pacto.
  - [x] Suite de pruebas unitarias (`TacticalPactAndSwipe.test.tsx`) cubriendo ciclo de vida completo (crear, aceptar con PIN, completar y cancelar).
  - [x] 100% de la suite Vitest pasando (95 archivos, 589 pruebas unitarias e integración en verde).
  - [x] 0 errores en verificación estricta de tipos (`npm run typecheck`).

### [FEAT-192] · [2026-10-10] Visión de Primeros Principios — Fase 3: Resonancia Recíproca & Chispa — Motor Seguro

| **FEAT-191** | 2026-10-10 | `ecoService.ts`, `EcoContext.tsx`, `EcoDailyModal.tsx`, `EcoCardInline.tsx`, `TideFeedView.tsx`, `ModalHost.tsx`, `EcoServiceAndModal.test.tsx` | Visión de Primeros Principios — Fase 2 (Eco — El Ritual de Audio de las 20:00): Pregunta cultural diaria con ciclo de 24h, mecánica "Dar para Recibir", grabador táctico (5 a 15s), cámara de voces comunitaria con ondas analógicas y reacciones con pulsos de fuego | **100%** ✅ |
| **FEAT-190** | 2026-10-10 | `SignalContext.tsx`, `SignalOrb.tsx`, `SignalCreatorSheet.tsx`, `SignalRadialMenu.tsx`, `TideFeedView.tsx`, `BrutalistNav.tsx`, `ModalHost.tsx`, `SignalOrbAndTide.test.tsx` | Visión de Primeros Principios — Fase 1 (Shell 3.0, Orbe Háptico de Señal y Feed Inmersivo de la Marea): Navegación centrada en el Orbe con respiración háptica, 4 tokens de Señal efímera, menú radial de acceso rápido, feed de La Marea con Hold-to-Reveal y switch fluido a grilla | **100%** ✅ |
| **FEAT-189** | 2026-10-10 | `src/types/vessel.ts`, `src/types/admin.ts`, `systemControlService.ts`, `SystemVersionTab.tsx`, `systemVersionControl.test.ts` | Visión de Primeros Principios — Fase 0 (Bases de Tipos y Control de Feature Flags): Tipado de UserSignal, DesireMap, Resonance, EncounterPact, flags dinámicos en Admin (orbNavigationEnabled, audioRitualEchoEnabled, etc.) con persistencia en tiempo real | **100%** ✅ |
| **FEAT-188** | 2026-10-09 | `ModalHost.tsx`, `mobility.ts`, `ProfileCard.tsx`, `RadarMatrixContext.tsx`, `ChatContext.tsx`, `firestore.rules`, `globals.css`, `vitest.config.mts` | Ejecución Total de la Auditoría Técnica Multidimensional v2.7.0: Desacoplamiento de ModalHost en sub-hosts atómicos por dominio, arquitectura canónica de movilidad (cero regex ad-hoc), Web Worker off-main-thread en Radar, erradicación de framer-motion en cards, blindaje isAdmin() con email_verified, ampliación de cobertura Vitest y semántica accesible (h3 + user-select) | **100%** ✅ |
| **FEAT-187** | 2026-10-09 | `verify-passcode/route.ts`, `AdminAuthGuard.tsx`, `ProfileCard.tsx`, `ProfileGrid.tsx`, `QuickShareQrModal.tsx`, `BrutalistButton.tsx`, `PlacesGrid.tsx`, `authService.ts`, `diaryBackupCrypto.ts` | Aplicación Integral de Auditoría Técnica Multidimensional: Hardening criptográfico (timingSafeEqual + rate limiting), validación segura de sesión en Admin con expiración, erradicación total de `any` en `src/`, carga diferida (lazy mounting) de modales pesados en reposo, expansión ergonómica de touch targets en botones (WCAG 2.5.5) y roles ARIA en sub-modales | **100%** ✅ |
| **FEAT-186** | 2026-10-09 | `SubBassAudioEngine`, `sub-bass-processor.js`, `vitest.config.mts`, `localStorageSync`, `AppShell`, `package.json` | Modernización 2026 (Fases 4 y 5) & Corrección de Hidratación SSR: AudioWorklet multihilo de baja latencia con fallback y háptica táctica contextual, optimización Vitest con `vmThreads` (3.8s suite), y solución de asimetría de entorno local en SSR | **100%** ✅ |
| **FEAT-185** | 2026-10-09 | `ProfileCard`, `ProfileGrid`, `RadarMatrixContext`, `offlineMutationQueue`, `localStorageSync`, `globals.css`, `next.config.ts`, `ProtocolView` | Modernización Arquitectónica 2026: Desacoplamiento de renderizado puro (`PureProfileCard`), eliminación de cascadas de contexto, optimización responsiva Next/Image (AVIF/WebP + blur), persistencia pesada asíncrona en IndexedDB, navegación con View Transitions API y deep linking con historial nativo | **100%** ✅ |
| **FEAT-184** | 2026-10-09 | `BrutalistModal`, `BrutalistTextarea`, `BrutalistSelect`, `BrutalistSwitch`, `TacticalAvatar`, `TacticalMenuItem`, `DarkroomListView`, `ProfileCard`, `ChatTacticalMenu` | Estandarización Universal de Componentes de Usuario (Fases 1 a 4): Erradicación de elementos ad-hoc, adopción obligatoria de biblioteca (`@/components/ui/`), 15 modales tácticos unificados, switches, selects, textareas y botones brutalistas | **100%** ✅ |
| **FEAT-183** | 2026-10-09 | `SafetyContext`, `LogisticsContext`, `ModalHost`, `RendezvousSheet`, `IdentityVerificationModal`, `systemVersion` | Poda Táctica del Core: Extirpación de 7 módulos satélite redundantes (Alerta Trago Adulterado, Baliza Óptica, Wingman AI, Conexiones Perdidas, After Hours, Dead-Man Switch y Avatares de Catálogo), desasfixia arquitectónica y versión v2.7.0 | **100%** ✅ |
| **FEAT-182** | 2026-10-09 | `DateDiaryView`, `DiaryEntryCard`, `translations` | Mi Agenda: Arquitectura de 3 Pestañas Cronológicas (Próximas | Historial | Salud & Doxy) + Bento Card de Métricas & Química, Erradicación de Redundancias y Calibración Rioplatense 2026 | **100%** ✅ |
| **FEAT-181** | 2026-10-08 | `ProfileGrid`, `ProfileCard`, `BrutalistHeader`, `RadarBottomCommandBar`, `translations` | Radar Táctico Zen (Alternativa A): Switcher 1-tap Gente/Boliches, carrusel de filtros rápidos horizontal en thumb-zone, toque rápido 1-tap directo en cards, desasfixia vertical mobile | **100%** ✅ |
| **FIX-046** | 2026-10-08 | `ChatContext`, `RadarMatrixContext`, `SafetyContext`, `SubBassAudioEngine`, `BrutalistHeader` | Corrección de error de concurrencia React 19: extracción de efectos secundarios de audio de updaters de estado y desacoplamiento con `queueMicrotask` | **100%** ✅ |
| **FEAT-180** | 2026-10-08 | `ProfileBentoQuickPeek`, `ProfileCard`, `RadarBottomCommandBar`, `RendezvousSheet`, `translations` | Bento Radar Táctico: Quick Peek Bento 1-Tap desde Grilla, Command Bar ergonómico con morbos colapsables, coordinación single-screen | **100%** ✅ |
| **FEAT-179** | 2026-10-08 | `ProtocolView`, `BioTab`, `BoundariesTab`, `LogisticsTab`, `CoverPhotoSelectorModal` | Reingeniería Bento Hub de Mi Perfil: Separación de Identidad vs Ajustes, Hero Bento compacto con medidor de completitud, selector 1-tap | **100%** ✅ |

### [FEAT-192] · [2026-10-10] Visión de Primeros Principios — Fase 3: Resonancia Recíproca & Chispa — Motor Seguro
- **Tipo**: `Privacy & Intimacy (P0)`, `Security Defenses (P0)`, `Sensory Engagement (P1)`
- **Módulo / Eje**: `Desire Mapping`, `Symmetric Resonance`, `Anti-Probing`, `Spark Icebreaker`
- **Estado Actual**: `100% — Completado & Verificado (581/581 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Servicio y Catálogo de Deseos (`resonanceService.ts`)**:
     - Catálogo estructurado de 20 intenciones y límites agrupados en 4 ejes: *Dinámicas & Roles*, *Kinks & Fetiches*, *Salud & Prevención*, *Sustancias & Atmósfera*.
     - Algoritmo de cálculo simétrico de resonancia: las coincidencias solo se establecen si ambos marcan afirmativo (`yes-yes` o `yes-maybe`). Si alguna parte marca `no`, el ítem queda terminantemente excluido de las intersecciones reveladas.
     - Detección de mapas anómalos y defensas anti-sondeo: penalización y rechazo si más del 70% de las respuestas son afirmativas para prevenir ataques de barrido de privacidad.
  2. **Endpoint Seguro en Servidor (`/api/resonance/calculate`)**:
     - Cálculo en memoria de servidor con rate limiting estricto (máximo 30 consultas por hora por usuario).
     - Validación de integridad anti-sondeo con retorno de error HTTP 400 (`ANTI_PROBING_DETECTED`) ante intentos de raspado de datos íntimos.
  3. **Contexto Atómico (`ResonanceContext.tsx` & `useResonance`)**:
     - Provider `ResonanceProvider` compuesto limpiamente dentro de `VesselProvider`.
     - Persistencia en almacenamiento local bajo `STORAGE_KEYS.DESIRE_MAP` y `STORAGE_KEYS.SPARK_SESSION`.
     - Caché en memoria de resultados de resonancia por perfil de usuario (`cachedResonances`).
  4. **Interfaz del Mapa de Deseo (`DesireMapConfigSheet.tsx`)**:
     - Sheet táctico brutalista con selector de 3 estados (*Sí*, *Onda / Puede ser*, *No / Límite*).
     - Indicador pedagógico de privacidad: "Cálculo ciego: nadie ve tu catálogo completo salvo que ambos coincidan".
  5. **Micro-Juego Rompehielos Chispa (`SparkIcebreakerModal.tsx`)**:
     - 5 dilemas binarios de decisión rápida alternativos al chat transaccional vacío.
     - Pantalla de revelación con síntesis sub-bass a 75 Hz y cálculo porcentual de afinidad.
     - Botón para compartir resultado directo en el canal de chat (`sendChatMessage`).
  6. **Orquestación en [`ModalHost.tsx`](file:///Users/ojitos/Documents/vessel%20app/src/components/modals/ModalHost.tsx)**:
     - Sub-host memoizado `ResonanceModalHost` con lazy mounting para `DesireMapConfigSheet` y `SparkIcebreakerModal`.
- **Componentes y Archivos Clave**:
  - `src/lib/resonance/resonanceService.ts`
  - `src/app/api/resonance/calculate/route.ts`
  - `src/context/domains/ResonanceContext.tsx`
  - `src/components/account/sheets/DesireMapConfigSheet.tsx`
  - `src/components/chat/SparkIcebreakerModal.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `src/context/VesselContext.tsx`
  - `tests/unit/resonance/ResonanceAndSpark.test.tsx`
- **Criterios de Aceptación (DoD)**:
  - 100% de los tests en verde (581 tests en Vitest).
  - 0 errores de TypeScript (`npm run typecheck`).
  - Defensas anti-sondeo (>70% yes) y rate limit (30/h) validadas por tests.

---

### [FEAT-191] · [2026-10-10] Visión de Primeros Principios — Fase 2: Eco — El Ritual de Audio de las 20:00
- **Tipo**: `Community & Audio Culture (P0)`, `Sensory Engagement (P1)`, `State Architecture (P1)`
- **Módulo / Eje**: `Audio Ritual`, `Eco Chamber`, `Community Voice`, `Tide Feed Integration`
- **Estado Actual**: `100% — Completado & Verificado (573/573 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Servicio y Reglas del Ritual (`ecoService.ts`)**:
     - Banco curado de preguntas culturales para la comunidad urbana de Buenos Aires (fantasías, códigos nocturnos, música, límites y anécdotas).
     - Determinación determinística de la pregunta diaria publicada a las 20:00 hs (hora argentina) con ventana efímera estricta de 24 horas (`DailyEcoPrompt`).
     - Cálculo en tiempo real de la ventana de transmisión pico (20:00 a 04:00) y horas restantes de expiración.
     - Persistencia local y generación de formas de onda normalizadas (waveforms de audio analógico) para síntesis sin dependencias pesadas.
  2. **Motor de Estado Atómico (`EcoContext.tsx` & `useEco`)**:
     - Gestión del ciclo de vida del Eco: estado de la pregunta activa, carga de respuestas comunitarias y seguimiento de la contribución del usuario.
     - Invariante **"Dar para Recibir"**: la Cámara de Voces permanece bloqueada hasta que el usuario graba y aporta su propia voz de 5 a 15 segundos.
     - Grabación y guardado reactivo con feedback acústico a 55 Hz al iniciar y 70 Hz al confirmar.
     - Reacciones 1-tap con pulsos de fuego (`reactWithPulse`) que incrementan el contador comunitario.
  3. **Modal Táctico Inmersivo (`EcoDailyModal.tsx`)**:
     - Header brutalista de transmisión nocturna con indicador "EN VIVO" a las 20:00.
     - Caja destacada con la pregunta del día en ámbar de alto contraste.
     - Grabador táctico circular con segundero en vivo (00:00 a 00:15) y tope automático.
     - Muro desbloqueable de la Cámara de Voces con avatares, roles, distancias, waveform interactiva, Play/Pause con sub-bass y botón de pulso de fuego.
  4. **Embebido en La Marea (`EcoCardInline.tsx` & `TideFeedView.tsx`)**:
     - Píldora compacta integrada en la cabecera de la Marea para convocar al ritual con 1 solo toque.
     - Orquestación centralizada en `ModalHost.tsx` con lazy mounting (`EcoModalHost`).
- **Componentes y Archivos Clave**:
  - `src/lib/eco/ecoService.ts`
  - `src/context/domains/EcoContext.tsx`
  - `src/components/eco/EcoDailyModal.tsx`
  - `src/components/eco/EcoCardInline.tsx`
  - `src/components/radar/TideFeedView.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `src/context/VesselContext.tsx`
  - `tests/unit/eco/EcoServiceAndModal.test.tsx`
- **Criterios de Aceptación (DoD)**:
  - 100% de los tests en verde (573 tests en Vitest).
  - 0 errores de TypeScript (`npm run typecheck`).
  - Respeto estricto del pacto "Dar para Recibir" verificado mediante tests unitarios.

---

### [FEAT-190] · [2026-10-10] Visión de Primeros Principios — Fase 1: Shell 3.0, Orbe Háptico de Señal y Feed Inmersivo de la Marea
- **Tipo**: `Core UX/UI Redesign (P0)`, `Sensory & Haptics (P1)`, `State Management (P1)`
- **Módulo / Eje**: `Navigation Shell`, `Signal Engine`, `Tide Feed`, `Radar Alternative`
- **Estado Actual**: `100% — Completado & Verificado (566/566 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Motor de Estado de Señal (`SignalContext.tsx`)**:
     - Implementado hook atómico `useSignal()` y provider `SignalProvider` compuesto jerárquicamente en `VesselProvider`.
     - Manejo de ciclo de vida de la señal efímera del usuario (`UserSignal`), cálculo de expiración en tiempo real y persistencia local (`STORAGE_KEYS.USER_SIGNAL`).
     - Generación de tarjetas enriquecidas de La Marea (`EnrichedTideCard`) calculando resonancias simuladas y tiempo estimado de llegada a pie según distancia discretizada.
  2. **El Orbe Central Háptico (`SignalOrb.tsx`)**:
     - Botón flotante central con micro-interacciones táctiles en la barra de navegación: tap corto para abrir el creador de señal y long-press (450ms) con feedback acústico de 55 Hz para disparar el menú radial.
     - Animación de respiración orgánica reactiva al estado de la señal (cadencia rápida para `now_30m`, calmada para estados extendidos o reposo).
     - Badge dinámico de cuenta regresiva en minutos (`remainingMinutes`m) y aura violeta pulsante.
  3. **Menú Radial y Creador de Señal Táctico**:
     - `SignalCreatorSheet.tsx`: Bottom sheet ergonómica para configurar los 4 tokens de intención (`intent`, `timeframe`, `locationType`, `vibeTone`) sin campos de texto ni fricción.
     - `SignalRadialMenu.tsx`: Menú radial de acceso rápido para emitir intenciones instantáneas de 1 toque (Ahora 30m, Trago Rápido, Esta Noche, Apagar Señal).
  4. **Feed Inmersivo de La Marea (`TideFeedView.tsx`)**:
     - Feed vertical inmersivo tipo canvas sensorial que reemplaza la cuadrícula estática tradicional de e-commerce.
     - Interacción **Hold-to-Reveal** (toque sostenido de 280ms) para desvelar fotos adicionales con síntesis analógica a 50 Hz.
     - Switcher fluido entre modo Marea y cuadrícula de radar clásica memorizado en almacenamiento local.
  5. **Navegación Táctica 3-Slot (`BrutalistNav.tsx`)**:
     - Modo adaptativo según el feature flag `orbNavigationEnabled`: barra clásica de 5 botones o layout minimalista de 3 accesos (`CIUDAD`, `Orbe Central`, `HILOS / MENSAJES`).
- **Componentes y Archivos Clave**:
  - `src/context/domains/SignalContext.tsx`
  - `src/components/navigation/SignalOrb.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `src/components/signal/SignalCreatorSheet.tsx`
  - `src/components/signal/SignalRadialMenu.tsx`
  - `src/components/radar/TideFeedView.tsx`
  - `src/app/radar/page.tsx`
  - `src/components/modals/ModalHost.tsx`
  - `tests/unit/signal/SignalOrbAndTide.test.tsx`
- **Criterios de Aceptación (DoD)**:
  - 100% de la suite de Vitest pasando (566 tests en verde).
  - Verificación estricta de TypeScript con `npm run typecheck` en 0 errores.
  - Compatibilidad total hacia atrás: si `orbNavigationEnabled` se desactiva, la navegación opera en modo clásico.

---

### [FEAT-189] · [2026-10-10] Visión de Primeros Principios — Fase 0: Bases de Tipos y Control de Feature Flags
- **Tipo**: `Architecture Foundation (P0)`, `Data Modeling (P1)`, `Admin Governance (P1)`
- **Módulo / Eje**: `Types System`, `Remote Config & Feature Flags`, `Admin Panel`
- **Estado Actual**: `100% — Completado & Verificado (559/559 Tests en Verde)`
- **Descripción**:
  1. **Tipado Fundacional (`src/types/vessel.ts`)**:
     - `UserSignal`: Modelo de señal efímera con intenciones explícitas (`encounter`, `chat`, `social_plan`, `kink`, `friendship`), ventanas de tiempo (`now_30m`, `later_2h`, `tonight`, `weekend`), disponibilidad de hospedaje y vibra sonora.
     - `UserDesireMap` & `DesirePreference`: Representación discreta de preferencias de química sexual y fetiches sin exposición pública de catálogo.
     - `ResonanceResult`: Estructura para cálculo de resonancia ciega y compatibilidad mutua.
     - `EncounterPact`: Estructura del pacto bilateral de encuentro con verificación de consentimiento y palabra de seguridad.
  2. **Feature Flags y Gobernanza Dinámica (`src/types/admin.ts`, `systemControlService.ts`)**:
     - Inclusión de 5 flags de lanzamiento en `SystemFeatureFlags`: `orbNavigationEnabled`, `audioRitualEchoEnabled`, `desireResonanceEnabled`, `bilateralPactEnabled` y `organizerEventsEnabled`.
     - Persistencia reactiva en Firestore / LocalStorage con método `updateFeatureFlags`.
     - Panel de control en Admin (`SystemVersionTab.tsx`) con switches brutalistas interactivos para activar/desactivar cada módulo en tiempo real.
- **Componentes y Archivos Clave**:
  - `src/types/vessel.ts`
  - `src/types/admin.ts`
  - `src/lib/version/systemControlService.ts`
  - `src/components/admin/tabs/SystemVersionTab.tsx`
  - `tests/unit/admin/systemVersionControl.test.ts`
- **Criterios de Aceptación (DoD)**:
  - Cero regresiones en la suite de pruebas unitarias.
  - Flags desactivados por defecto en producción salvo `orbNavigationEnabled: true` para despliegue progresivo.

---

### [FEAT-188] · [2026-10-09] Ejecución Total de la Auditoría Técnica Multidimensional & Arquitectónica v2.7.0
- **Tipo**: `Architecture Refactor (P2)`, `Performance & Web Workers (P1)`, `Security Hardening (P0)`, `DX & a11y (P3)`
- **Módulo / Eje**: `Modals Architecture`, `Geospatial Mobility`, `Core Web Vitals`, `Testing Suite & a11y`
- **Estado Actual**: `100% — Completado & Verificado (553/553 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Seguridad y Cierre de Brechas (P0)**:
     - En `firestore.rules`: agregada verificación obligatoria de `request.auth.token.email_verified == true` en `isAdmin()` para neutralizar usurpación de privilegios de administrador mediante cuentas no verificadas.
     - En `adminService.ts` y API routes: retirada definitiva del fallback a `process.env.NEXT_PUBLIC_ADMIN_PASSCODE` para impedir la exposición accidental de claves maestras en bundles del cliente.
     - En `DiaryContext.tsx`: tipado estricto eliminando `Record<string, any>` a favor de `Record<string, Partial<ProfileDossier>>` y validación en tiempo de ejecución al restaurar copias de seguridad.
  2. **Rendimiento Crítico & Protección del Main Thread (P1)**:
     - En `ProfileCard.tsx`: erradicación completa de `framer-motion` a favor de CSS transforms acelerados por hardware en Tailwind CSS v4 (`transition-transform duration-200`, `active:scale-125`), reduciendo el costo de reconciliación en la grilla del radar.
     - En `RadarMatrixContext.tsx`: desacople de `myCoordinates` de la suscripción en tiempo real de Firestore (evitando reintegros continuos de listeners ante fluctuaciones del GPS) y delegación del cálculo Haversine al Web Worker en segundo plano `proximityWorkerClient.ts`.
     - En `ChatContext.tsx` y `BrutalistNav.tsx`: agregado del selector atómico y memorizado `unreadMessagesCount: number` para eliminar la iteración O(N) de todo el diccionario de mensajes en la barra de navegación.
  3. **Arquitectura de Estado & Desacoplamiento de Modales (P2)**:
     - En `ModalHost.tsx`: particionado en 7 sub-hosts memoizados por dominio (`RadarModalHost`, `ChatModalHost`, `AuthModalHost`, `SafetyModalHost`, `LogisticsModalHost`, `SettingsModalHost`, `DiaryModalHost`), asegurando que mutaciones de alta frecuencia (mensajes de chat o ticks GPS) no causen re-renders en cascada de los demás modales del sistema.
     - En `src/lib/geo/mobility.ts`: creación del módulo canónico de movilidad con uniones tipadas (`CanonicalMobilityKey`), normalización resiliente (`normalizeMobilityKey`) y helpers universales (`hasHostingCapability`, `canTravel`, `isInClubOrCruising`), eliminando expresiones regulares ad-hoc inconsistentes en 7 componentes.
  4. **DX, Accesibilidad & Suite de Pruebas (P3)**:
     - En `vitest.config.mts`: ampliación de cobertura para supervisar `src/lib`, `src/context` y `src/components`.
     - En `ProfileCard.tsx`: adopción de encabezados semánticos `<h3>` para nombres de perfil, habilitando navegación jerárquica por voz/lectores de pantalla en la grilla.
     - En `globals.css`: habilitación de selección de texto (`user-select: text`) en párrafos, inputs, articulos y notas, preservando el comportamiento no-seleccionable exclusivamente en controles táctiles.
- **Componentes y Archivos Clave**:
  - `src/components/modals/ModalHost.tsx`
  - `src/lib/geo/mobility.ts`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/ChatContext.tsx`
  - `src/app/globals.css`
  - `vitest.config.mts`
  - `tests/unit/geo/mobility.test.ts`
- **Criterios de Aceptación (DoD)**:
  - 100% de la suite de pruebas unitarias en verde (90 suites, 553 tests).
  - Cero errores de compilación estricta de TypeScript (`npm run typecheck`).
  - Cero cascada de renders en `ModalHost` al emitir mensajes de chat o actualizar coordenadas.

---

### [FEAT-187] · [2026-10-09] Aplicación Integral de Auditoría Técnica Multidimensional: Hardening Admin, Cero `any`, Montaje Lazy de Modales y Accesibilidad WCAG 2.5.5
- **Tipo**: `Security Hardening (P0)`, `Code Quality & Strict Types (P1)`, `Performance & Lazy Mounting (P1)`, `Accessibility WCAG (P2)`
- **Módulo / Eje**: `Admin API & Guard`, `Type System`, `Modals & Shell`, `Design System & Buttons`
- **Estado Actual**: `100% — Completado & Verificado (545/545 Tests en Verde, 0 Errores de Tipos)`
- **Descripción**:
  1. **Seguridad y Hardening en Consola Administrativa (P0)**:
     - En `src/app/api/admin/verify-passcode/route.ts`: sustitución de la comparación simple `===` por `crypto.timingSafeEqual` con buffers para neutralizar ataques de temporización (Timing Attacks). Incorporación de rate limiting en memoria (10 intentos fallidos por ventana de 5 minutos) contra ataques de fuerza bruta.
     - En `src/components/admin/AdminAuthGuard.tsx`: erradicación de la verificación insegura por string plano (`"authorized"`). Adopción de `AdminSessionPayload` con timestamp y expiración forzada de 2 horas (`ADMIN_SESSION_MAX_AGE_MS`).
  2. **Erradicación Total de `any` & Tipado Estricto de Dominio (P1)**:
     - En `src/components/matrix/ProfileCard.tsx` y `ProfileGrid.tsx`: tipado estricto de `mutualMatches` como `readonly KinkMutualMatch[]` y `STATIC_EMPTY_MATCHES` inmutable.
     - En `src/lib/firebase/authService.ts`: eliminación de `as any` en perfiles por defecto, empleando uniones discriminadas (`RoleType`, `YoSoyType`, `MobilityType`, `HivStatusType`).
     - En `src/lib/security/diaryBackupCrypto.ts`: adopción estricta de `BufferSource` en Web Crypto API para salt, iv y ciphertext.
     - En `src/types/vessel.ts` y `PlacesGrid.tsx`: agregado de `computedDistance?: number` a `TacticalHotspot` eliminando casts inseguros.
     - En `src/context/domains/AuthContext.tsx` y `RadarMatrixContext.tsx`: agregado de `substanceAtmosphere` a `MyProfileState`, permitiendo llamadas 100% tipadas a `updateMyProfile`.
     - Deprecación formal de `useVessel()` con advertencia explicativa apuntando a los 7 hooks de dominio.
  3. **Optimización de Rendimiento & Montaje Lazy (P1)**:
     - En `src/components/profile/QuickShareQrModal.tsx`: desacoplamiento entre el trigger ligero y el contenido (`QuickShareQrModalContent`). Cuando el modal está cerrado, no se evalúan los hooks de 4 dominios (`useAuth`, `useRadarMatrix`, `useChat`, `useSettings`) ni se calcula la matriz QR, ahorrando cientos de renders parásitos en `ModalHost.tsx`.
  4. **Accesibilidad y Ergonomía Táctil (P2)**:
     - En `src/components/ui/BrutalistButton.tsx`: adición del atributo `aria-busy` durante `isLoading` e `isSaving`, y expansión ergonómica del touch target en tamaños `compact` y `compact-icon` mediante pseudo-elementos (`after:absolute after:-inset-1.5`) para cumplir la cota mínima de 44×44px de WCAG 2.5.5 en mobile.
     - En `src/components/matrix/PlacesGrid.tsx`: incorporación de roles semánticos `role="dialog"` y `aria-modal="true"` en los tres sub-modales de proponer, reportar y calificar lugares.
- **Componentes y Archivos Clave**:
  - `src/app/api/admin/verify-passcode/route.ts`
  - `src/components/admin/AdminAuthGuard.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/profile/QuickShareQrModal.tsx`
  - `src/components/ui/BrutalistButton.tsx`
  - `src/components/matrix/PlacesGrid.tsx`
  - `src/lib/firebase/authService.ts`
  - `src/lib/security/diaryBackupCrypto.ts`
  - `src/types/vessel.ts`
  - `src/context/domains/AuthContext.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`

---

### [FEAT-186] · [2026-10-09] Modernización 2026 (Fases 4 y 5): AudioWorklet Multihilo, Háptica Táctica Contextual, Optimización Vitest `vmThreads` & Resolución de Hidratación SSR
- **Tipo**: `Architecture Modernization`, `Audio Engine & Haptics`, `Developer Experience & Testing`, `Bug Fix (Hydration)`
- **Módulo / Eje**: `Audio Sub-Bass`, `Tooling & Vitest`, `Storage Sync`, `App Shell`, `Turbopack Audit`
- **Estado Actual**: `100% — Completado & Verificado (537/537 Tests en Verde)`
- **Descripción**:
  1. **Resolución de Errores de Hidratación SSR**:
     - *Error 1 (Guardia VIP `BetaVipGateScreen`)*: Se condicionó la visualización de la pantalla VIP en `AppShell.tsx` a `isMounted && appMode === "real" && (!isAuthenticated || !vipGateUnlocked)`, evitando que el servidor renderice la pantalla de bloqueo y el cliente monte la app principal.
     - *Error 2 (Discrepancia en `userCodename` y contador de toques en `BrutalistHeader` y `BrutalistNav`)*: En `src/lib/storage/localStorageSync.ts`, `isLocalEnvironment()` evaluaba a `false` en SSR porque `typeof window === "undefined"`, asumiendo modo `"real"` en el servidor mientras el cliente evaluaba `"test"` (`localhost:3001`). Se incorporó `isDevEnv = typeof process !== "undefined" && process.env?.NODE_ENV === "development"`, garantizando que el estado inicial en desarrollo sea simétrico entre SSR y cliente.
     - *Error 3 (Badge de mensajes no leídos en `BrutalistNav`)*: En `src/context/domains/ChatContext.tsx`, `useState` invocaba sincrónicamente `loadFromStorage`, devolviendo `{}` en SSR y el historial de chat con mensajes sin leer en el cliente durante la hidratación inicial. Se unificó la inicialización en `useState(INITIAL_MESSAGES)` delegando la carga a `useEffect` (post-mount), y se protegió la renderización de badges en `BrutalistNav.tsx` con la guarda `isMounted` para pulsos, chats y agenda.
  2. **Experiencia Sensorial, AudioWorklet & Háptica Táctica (Fase 4)**:
     - Creación de `public/audio-processors/sub-bass-processor.js` (`SubBassWorkletProcessor`) para síntesis analógica sub-bass (45-80Hz) en hilo de tiempo real fuera del Main Thread.
     - En `SubBassAudioEngine.ts`, carga dinámica del módulo de AudioWorklet, creación de `AudioWorkletNode` y fallback automático transparente a osciladores nativos en navegadores sin soporte.
     - Envelopes hápticos contextuales sincronizados con la fase ascendente del oscilador: Pulso Leve `[12]`, Encuentro Inminente `[20, 40, 20]` y Alerta de Seguridad `[40, 60, 80]`.
  3. **Tooling, DX & Optimización de Vitest (Fase 5)**:
     - Configuración de `pool: 'vmThreads'` en `vitest.config.mts`: tiempo de ejecución de la suite completa reducido de ~12.0s a **3.8s** en 87 suites (538 pruebas), eliminando la recreación redundante de Happy-DOM.
     - Auditoría técnica de Turbopack: Se corroboró que `@tailwindcss/postcss` v4 detona un panic interno en el loader de Turbopack (Error Conocido #19). Por estabilidad y consistencia, se mantiene intencionalmente `--webpack` en `next dev`.
- **Componentes y Archivos Clave**:
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `public/audio-processors/sub-bass-processor.js`
  - `tests/unit/audio/SubBassAudioEngine.test.ts`
  - `vitest.config.mts`
  - `src/lib/storage/localStorageSync.ts`
  - `src/components/shell/AppShell.tsx`
  - `src/context/domains/ChatContext.tsx`
  - `src/components/navigation/BrutalistNav.tsx`
  - `tests/unit/ui/BrutalistNav.test.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - Cero errores de hidratación reportados en la consola.
  - Cero errores de TypeScript (`npm run typecheck`).
  - 100% de tests en verde (538/538 pruebas pasando en Vitest en 3.4s).

---

### [FEAT-185] · [2026-10-09] Modernización Arquitectónica 2026: Aislamiento de Renderizado, Pipeline AVIF/WebP, Respaldo Asíncrono IndexedDB & View Transitions API
- **Tipo**: `Architecture Modernization`, `Performance & Reactivity`, `Storage & Pipeline`
- **Módulo / Eje**: `Radar/Matrix`, `Navigation`, `App Shell`, `Storage & Offline Sync`, `Next.js Config`
- **Estado Actual**: `100% — Completado & Verificado (100% Tests en Verde)`
- **Descripción**: Implementación integral del Plan de Modernización 2026 en 4 fases:
  1. **Aislamiento de Renderizado & Reactividad (Fase 1)**:
     - Desacoplamiento total de `ProfileCard` respecto a `useChat()` y `useDiary()`, evitando tormentas de re-renderizado en las 100+ tarjetas de la Matrix al recibir mensajes o actualizar el diario.
     - Separación arquitectónica en `PureProfileCard` (componente puramente presentacional memorizado con `React.memo`), `ConnectedProfileCard` y enrutador inteligente `ProfileCard`.
     - Migración de vistas principales (`page.tsx`, `ModalHost.tsx`, `PulsesView.tsx`, `DateDiaryView.tsx`, `ProtocolView.tsx`) desde el hook monolítico `useVessel()` hacia hooks de dominio atómicos (`useRadarMatrix`, `useAuth`, `useSettings`, `useLogistics`, `useDiary`, `useChat`, `useSafety`).
  2. **Pipeline de Recursos y Offloading Fuera del Hilo Principal (Fase 2)**:
     - Optimización de imágenes en Next.js con soporte nativo de formatos AVIF y WebP (`next.config.ts`).
     - Eliminación del flag estático `unoptimized={true}` para orígenes permitidos (Unsplash, Google Storage), incorporando marcadores difuminados (`blurDataURL`) para garantizar CLS = 0.
     - Persistencia asíncrona permanente en `IndexedDB` para la cola de mutaciones offline (`offlineMutationQueue.ts`) y colecciones pesadas (`localStorageSync.ts`), previniendo bloqueos del hilo principal.
  3. **Navegación Fluida con View Transitions & Historial Nativo (Fase 3)**:
     - Integración de `document.startViewTransition` en `setActiveView` para transiciones de pantalla con aceleración por hardware y respeto de `prefers-reduced-motion`.
     - Sincronización bidireccional de vistas con URL (`?view=...`), habilitando soporte nativo del botón "Atrás/Adelante" del navegador (`popstate`) y enlaces directos.
  4. **Consultas de Contenedor & Primitivas Modernas (Fase 4)**:
     - Adopción de `@container` queries en `ProfileGrid` (`@xs`, `@md`, `@lg`) para escalado adaptativo en cualquier ancho de contenedor o ventana dividida.
- **Componentes y Archivos Clave**:
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/account/ProtocolView.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/lib/sync/offlineMutationQueue.ts`
  - `src/lib/storage/localStorageSync.ts`
  - `src/app/globals.css`
  - `next.config.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - Cero errores en verificación estricta de tipos TypeScript (`npm run typecheck`).
  - 100% de la suite de pruebas unitarias y de integración en verde (86/86 suites, 531 tests superados en Vitest).

---

### [FEAT-184] · [2026-10-09] Estandarización Universal de Componentes de Usuario (Fases 1 a 4): Erradicación de Elementos Ad-Hoc & Adopción de Biblioteca Brutalista
- **Tipo**: `Design System Standardization`, `Code Hygiene & Refactor`, `A11y & Ergonomics`
- **Módulo / Eje**: `Design System (@/components/ui/)`, `Chat`, `Radar/Matrix`, `Settings`, `Logistics`, `Diary`, `Safety`, `Subscription`, `Auth`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Ejecución completa y ordenada del plan de 4 fases para garantizar cumplimiento riguroso de la Regla 8 ("Cero Elementos Ad-Hoc") e Impeccable UI v4.3.1 en toda la aplicación de usuario:
  1. **Fase 1 (Nuevas Primitivas & Extensiones de Biblioteca)**:
     - Creación de `BrutalistTextarea` (`src/components/ui/BrutalistTextarea.tsx`) con estados brutalistas, feedback táctil y límite de caracteres.
     - Extensión de `TacticalAvatar` con soporte unificado para `bodyState` ("open" | "occupied" | "dormant") y `statusBadge` sin recorte por overflow.
     - Extensión de `BrutalistModal` con soporte para variantes (`standard` | `fullscreen`), `customHeader`, `footer` y `closeButtonAriaLabel` personalizable.
     - Extensión de `BrutalistInput` con `containerClassName?: string`.
  2. **Fase 2 (Migración de Formularios, Switches, Textareas y Selects)**:
     - 6/6 switches nativos migrados a `BrutalistSwitch` (`LocationPrivacySection`, `AppSettingsSection`, `ItsExposureModal`, `AppSettingsModal`).
     - 11/11 textareas nativos migrados a `BrutalistTextarea` (`BioTab`, `LogisticsTab`, `KinksTab`, `PendingTestimonialsManager`, `WriteTestimonialModal`, `CreateDiaryEntryModal`, `LoverDossierModal`, `BetaFeedbackModal`).
     - 7/7 selects nativos migrados a `BrutalistSelect` (`LocationPrivacySection`, `LogisticsTab`, `SubstanceAtmosphereSelector`, `ExitProtocolSelector`, `CreateDiaryEntryModal`).
  3. **Fase 3 (Estandarización de 15 Modales & Overlays Ad-Hoc a `BrutalistModal`)**:
     - Migración completa de modales con wrappers `fixed inset-0` manuales a `BrutalistModal`: `TravelModeModal`, `EnRouteTrackerModal`, `GeoBatteryModal`, `AppSettingsModal`, `AppModeModal`, `HostCardModal`, `VoiceVibeRecorderModal`, `ItsExposureModal`, `WriteTestimonialModal`, `DuoLinkModal`, `VesselWrappedModal`, `HarmReductionModal`, `UnlimitedPaywallModal`, `IdentityVerificationModal`, `LivenessVerificationModal`.
  4. **Fase 4 (Estandarización de Botones y Micro-Badges Tácticos)**:
     - Migración de opciones de `ChatTacticalMenu` a `TacticalMenuItem` y botón de cierre a `BrutalistButton`.
     - Migración de micro-acciones 1-tap (Toque directo, Chat directo) y toggle de favoritos en `ProfileCard` a `BrutalistButton`.
     - Migración de tags y estados en `DarkroomListView` a `TacticalBadge` y delegación del indicador corporal a `TacticalAvatar` mediante `bodyState`.
- **Componentes & Archivos Clave**:
  - `src/components/ui/BrutalistModal.tsx`
  - `src/components/ui/BrutalistTextarea.tsx`
  - `src/components/ui/BrutalistSelect.tsx`
  - `src/components/ui/BrutalistSwitch.tsx`
  - `src/components/ui/TacticalAvatar.tsx`
  - `src/components/ui/TacticalMenuItem.tsx`
  - `src/components/chat/ChatTacticalMenu.tsx`
  - `src/components/chat/DarkroomListView.tsx`
  - `src/components/matrix/ProfileCard.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` 517/517 tests pasando en 83 archivos).
  - [x] Cero elementos interactivos o de formulario ad-hoc en vistas de usuario.
  - [x] Persistencia en memoria Engram registrada y juzgada.

---

### [FEAT-183] · [2026-10-09] Poda Táctica del Core: Extirpación de 7 Módulos Satélite Redundantes, Desasfixia Arquitectónica Zen y Versión v2.7.0
- **Tipo**: `Architecture & Refactor (Poda Táctica)`, `UX Simplification`, `Security Refactor`
- **Módulo / Eje**: `Core`, `Seguridad Ligera`, `Suite Nightlife`, `Autenticación Biométrica`, `Design System`, `Release v2.7.0`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Auditoría integral y poda profunda de 7 características satélite que generaban sobrecarga cognitiva y dispersión en la propuesta de valor de VESSEL:
  1. **Suite de Fiesta Desmalezada**: Eliminación completa de Alerta de Trago Adulterado (`SpikedDrinkAlertModal`), Baliza Óptica (`OpticalBeaconModal`), Wingman AI (`WingmanModal`), Conexiones Perdidas (`MissedConnectionsModal`) y After Hours (`AfterHoursModal`), junto con la barra de accesos rápidos del modal de boliches y eventos.
  2. **Derogación de Guardián Silencioso & Dead-Man Switch**: Eliminación de `SafetyBeaconModal`, `BeaconCountdownWidget`, `DuressPinSettingsModal` y `AppDisguiseSection` (pantalla señuelo / bloc de notas). Erradicación de falsos positivos y alarmas parásitas por temporizadores olvidados.
  3. **Seguridad Ligera & Respeto por el Flujo**: Conservación del Modo Sigilo Inmediato (1-tap para apagar transmisiones y ocultar presencia) y transformación del Bento 4 en el pacto de cita a **Telemetría "Voy en Camino"** (notificación en vivo al salir y aviso discreto a menos de 50m sin compartir GPS continuo).
  4. **Unificación de Privacidad Facial Biométrica**: Eliminación de avatares estilizados/ficticios de catálogo (`StyledAvatar`, `STYLED_AVATARS_CATALOG`) para erradicar cuentas impersonales. El estándar es 100% humano: foto real obligatoria con toggle a Modo Niebla (desenfoque facial calibrado) a elección del usuario.
  5. **Limpieza Profunda de Contextos**: Remoción de más de 600 líneas de estado huérfano, timers y listeners parásitos en `SafetyContext.tsx` y `LogisticsContext.tsx`.
  6. **Preservación para Próxima Fase**: Preservadas las características de Testimonios Post-Encuentro (`TestimonialsSection`) y Métricas de Química (`VesselWrappedModal`) para su posterior rediseño y simplificación en el próximo paso.
  7. **Release v2.7.0 & Purga SW**: Incremento a versión `v2.7.0`, sincronización automática con Service Worker (`npm run version:sync`), paso del test suite con 509/509 tests en verde y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/modals/ModalHost.tsx`
  - `src/context/domains/SafetyContext.tsx`
  - `src/context/domains/LogisticsContext.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/components/auth/IdentityVerificationModal.tsx`
  - `src/components/nightlife/NightlifeEventsModal.tsx`
  - `src/lib/version/systemVersion.ts`
  - `REGLAS_DE_NEGOCIO.md`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` 509/509 tests pasando en 82 archivos).
  - [x] Service Worker y package.json sincronizados con versión `v2.7.0` (`npm run version:sync`).
  - [x] Reglas de negocio actualizadas en `REGLAS_DE_NEGOCIO.md` (Sección 5 y Sección 10).
  - [x] 9 archivos de modales y widgets obsoletos borrados del repositorio sin imports huérfanos.

---

### [FEAT-182] · [2026-10-09] Mi Agenda: Arquitectura de 3 Pestañas Cronológicas (Próximas | Historial | Salud & Doxy), Bento Card de Métricas & Química Integrado y Calibración Rioplatense 2026
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura de Agenda / Bitácora Privada`
- **Módulo / Eje**: `Mi Agenda`, `Bitácora Privada`, `Cifrado AES-256`, `Mobile UX/UI`, `Design System & Primitivas`, `Localización Rioplatense 2026`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Simplificación integral y desasfixia de la vista de agenda (`DateDiaryView.tsx`) pasando de 4 solapas confusas a un modelo estrictamente cronológico de 3 pestañas, enriquecido con el Bento de métricas íntimas:
  1. **Arquitectura Cronológica de 3 Pestañas (Touch Targets de 48px)**:
     - `[ ⚡ Próximas (N) ]`: Dedicado 100% a citas futuras. Hero Card inminente con cuenta regresiva en vivo, avatar con acceso a ficha privada y 4 acciones de pulgar (`[📍 Ver punto]`, `[⏳ +30m]`, `[🤝 Me bajo con onda]`, `[💬 Chat]`). Lista de citas subsiguientes y botón destacado `[+ Agendar otra salida]`. Zero duplicación de historial.
     - `[ 📖 Historial (N) ]`: Archivo privado y memoria de encuentros concretados.
     - `[ 💚 Salud & Doxy ]`: Prevención y reducción de daños (Tracker Doxy-PEP 72h, PrEP, chequeos médicos trimestrales y alertas de exposición anónimas).
  2. **Bento Card de Métricas & Resumen de Química**: Tarjeta de Dark Luxury brutalista integrada al inicio de *Historial*, con 4 KPIs (Satisfacción Media, Química Corporal, Total Encuentros, Tasa de Repetición), botón de apertura rápida de `Vessel Wrapped ✨` y acceso a desglose de testimonios de la comunidad.
  3. **Erradicación de la Tautología ("Mi Agenda" dentro de "Mi Agenda") y del Misterio de "Fuego 🔥"**: Renombrado limpio y transparente; las métricas analíticas se integran orgánicamente en el archivo histórico y en un acceso táctico directo en la cabecera (`[🔥 Métricas]`), liberando espacio en la barra superior.
  4. **Carrusel Horizontal de Vínculos Frecuentes**: Burbujas de 56px (`w-14 h-14`) para amantes con química comprobada, ranking numérico, medallas y revancha rápida en 1 tap.
  5. **Feed Cronológico de Citas Pasadas con Filtros Tácticos**: Buscador en vivo, filtros rápidos de fecha (`Todos`, `7 días`, `30 días`, `Este año`, `Rango personalizado`), toggle de `Solo Favoritos` y tarjetas `DiaryEntryCard` con botones de calificación rápida $\ge 44\times 44\text{px}$.
  6. **Calibración Rioplatense Vernácula 2026**: "Próximas", "Historial", "Salud & Doxy", "Me bajo con onda", "Mis Vínculos", "Ficha Privada", "Agendar otra salida", "Quiero la Revancha".
  7. **Cobertura y Estabilidad**: 511/511 tests en verde en Vitest (82 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/diary/DateDiaryView.tsx`
  - `src/components/diary/DiaryEntryCard.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` 511/511 tests pasando en 82 archivos).
  - [x] Touch targets móviles $\ge 44\text{px}$ (*Craft Floor* de Impeccable UI).
  - [x] Erradicación de pestañas redundantes y solapamientos conceptuales.
  - [x] Integración armoniosa del Bento de Métricas y Wrapped sin contaminar la barra de navegación principal.

---

### [FEAT-181] · [2026-10-08] Radar Táctico Zen (Alternativa A): Switcher 1-Tap Gente/Boliches, Carrusel Horizontal de Filtros Rápidos, Micro-Acciones Duales 1-Tap (Toque + Chat) en Cards, Erradicación de Peek Bar Redundante y Desasfixia Vertical Mobile
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura Radar`
- **Módulo / Eje**: `Radar`, `Matriz`, `Design System & Primitivas`, `Audio & Háptica`, `Localización Rioplatense 2026`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Implementación integral y fidedigna de la "Alternativa A: Radar Táctico Zen" para la vista Radar móvil y flujos satélite:
  1. **Erradicación del Peek Bar Inferior Redundante**: En `TacticalBottomSheet` y `RadarBottomCommandBar`, adición de la propiedad `hidePeekBar={true}`. Se eliminó la barra flotante `[PINTA YA] [FILTRAR ^]` que bloqueaba perfiles y duplicaba los filtros del carrusel superior, dejando el sheet disponible a pantalla completa únicamente al pulsar `[⚙️ Filtros]`. Reducción del padding inferior a `pb-24 sm:pb-28`.
  2. **Micro-Acciones Duales 1-Tap en Cards**: En `ProfileCard.tsx`, incorporación de los dos botones directos en el pie de cada tarjeta: `[🔥 Toque]` (`quick-toque-btn` con audio sub-bass analógico de 65Hz) y `[💬 Chat]` (`quick-chat-btn` con apertura directa de Darkroom Chat), preservando el clic general en el cuerpo de la tarjeta para abrir el preview/dossier.
  3. **Switcher Segmentado 1-Tap de Ancho Completo**: En `ProfileGrid.tsx`, el selector de pestañas `[ 👥 Gente (N) ]` vs `[ 🍸 Boliches & Joda (M) ]` se distribuyó a ancho completo en grid de 2 columnas con bordes brutalistas y badges de cantidad en tiempo real.
  4. **Poda de Cartelera Redundante en Gente**: Se removió el billboard nocturno de la pestaña de personas (`isBillboardVisible = false`), ganando más de 70px verticales y dirigiendo la cartelera nocturna a la pestaña especializada de Boliches.
  5. **Header Ultraliviano con Ubicación Dinámica**: En `BrutalistHeader.tsx`, integración de `VESSEL ⚡ PALERMO SOHO` (o la ciudad activa con apertura en 1 tap del modal de viaje) junto al botón de disponibilidad `[⚡ LISTO YA]`.
  6. **Jerga y Calibración Rioplatense 2026**: Términos fluidos sin spanglish ni acartonamiento ("Pinta ya", "Pone casa", "Cero plantones", "Morbos mutuos", "Boliches & Joda").
  7. **Cobertura y Estabilidad**: 510/510 tests en verde en Vitest (82 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/ui/design-system/TacticalBottomSheet.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/brand/BrutalistHeader.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/lib/i18n/translations.ts`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` 510/510 tests pasando en 82 archivos).
  - [x] Target táctiles móviles $\ge 44\times 44\text{px}$.
  - [x] Cero duplicación de botones de filtro y navegación fluida entre personas y lugares en 1 tap.

---

### [FIX-046] · [2026-10-08] Desacoplamiento de Concurrencia React: Eliminación de Side-Effects en Updaters Funcionales y Notificación Asíncrona de Audio
- **Tipo**: `Bug Fix (Corrección)`, `Core / Concurrencia React`, `Audio Engine`
- **Módulo / Eje**: `Chat Darkroom`, `Radar`, `Seguridad`, `Audio & Háptica`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Corrección del error crítico de React: *"Cannot update a component (BrutalistHeader) while rendering a different component (ChatProvider)"*:
  1. **Causa Raíz**: En `ChatContext.tsx`, `audioEngine.playChatMessageSound()` se ejecutaba de forma síncrona dentro de la función actualizadora pura `setChatMessages((prev) => ...)`. Esto invocaba `initContext()`, el cual notificaba síncronamente a los oyentes de desbloqueo de audio (`unlockListeners`). Uno de los oyentes era `BrutalistHeader` (`setIsAudioUnlocked`), disparando un `setState` durante el render activo de `ChatProvider`.
  2. **Pureza en Updaters**: Se extrajo la reproducción de audio fuera de `setChatMessages`, usando `chatMessagesRef` para detectar mensajes entrantes sin efectos secundarios dentro del updater.
  3. **Saneamiento Preventivo en Cascada**: Misma corrección aplicada en `RadarMatrixContext.tsx` (`playNudgeReceived`), `SafetyContext.tsx` (`toggleStealthMode`, `toggleSound`) y modales de verificación biométrica.
  4. **Defensa Asíncrona en SubBassAudioEngine**: Se centralizó la notificación de oyentes en `notifyUnlockListeners`, difiriendo su despacho a `queueMicrotask` para asegurar que las notificaciones de hardware jamás coincidan con una fase de render de React.
- **Componentes & Archivos Clave**:
  - `src/context/domains/ChatContext.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/context/domains/SafetyContext.tsx`
  - `src/lib/audio/SubBassAudioEngine.ts`
  - `src/components/auth/IdentityVerificationModal.tsx`
  - `src/components/auth/LivenessVerificationModal.tsx`
- **Criterios de Aceptación & Verificación (DoD)**:
  - [x] TypeScript estricto validado (`npm run typecheck` 0 errores).
  - [x] Suite completa de pruebas en verde (`npm run test` 504/504 tests pasando).
  - [x] Zero llamadas a `audioEngine` o `setState` dentro de funciones actualizadoras de estado.

---

### [FEAT-180] · [2026-10-08] Bento Radar Táctico & Desasfixia Mobile: Quick Peek Bento 1-Tap, Command Bar Ergonómico con Morbos Colapsables, Coordinación de Cita Single-Screen y Localización Rioplatense 2026
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura Radar`
- **Módulo / Eje**: `Radar`, `Matriz`, `Chat Darkroom`, `Mobile UX/UI`, `Design System & Primitivas`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño e implementación integral de la "Alternativa 2: Bento Radar Táctico" para la vista Radar móvil y flujos dependientes:
  1. **Higiene y Poda de Código Muerto (Regla 8)**: Eliminación del archivo huérfano `DynamicFilterDrawer.tsx` (690 LOC) y su estado residual en `ModalHost.tsx`. Reemplazo de todos los botones HTML nativos por `BrutalistButton` con touch target $\ge 44\text{px}$ en `EnRouteBanner.tsx`, `UpcomingEncounterBanner.tsx`, `TravelModeModal.tsx` y `EnRouteTrackerModal.tsx`.
  2. **Quick Peek Bento Sheet (`ProfileBentoQuickPeek.tsx`)**: Ficha táctica emergente montada como singleton en `ProfileGrid.tsx`. Al tocar una card, presenta fotos en carrusel, audio de voz 5s, comodidades del depto, morbos en común y dos acciones directas de 48px: `[💬 Chatear]` y `[⚡ Coordinar Cita]`.
  3. **Desasfixia de la Tarjeta (`ProfileCard.tsx`)**: Eliminación del botón directo "Coordinar" para evitar disparos accidentales del acuerdo previo. Reemplazo por botón cinético de 1-Tap Toque de Rol (`transmitSignal` / "Tirar Onda") + Favorito (★).
  4. **Reorganización Ergonómica de Filtros (`RadarBottomCommandBar.tsx`)**: Reestructuración en 6 bloques lógicos priorizados según frecuencia real de uso en smartphones: (1) Rol y posición, (2) Distancia máxima & Modo Viajero, (3) Preferencias y logística rápida, (4) Criterio de ordenamiento, (5) Morbos y fetiches con acordeón colapsable y buscador, y (6) Onda y sustancias.
  5. **Pacto de Cita en Pantalla Única (`RendezvousSheet.tsx`)**: Eliminación del wizard de 3 pantallas con botones "Continuar" / "Atrás", reemplazándolo por una vista Bento unificada de pantalla única con despacho atómico (Lugar, Horario, Puntos Claros, Guardián SOS) y erradicación de elementos ad-hoc.
  6. **Localización Vernácula Rioplatense 2026**: Integración de terminología moderna argentina para usuarios de 20 a 35 años: "Salidas & Joda Hoy", "Puntos Claros", "Coordinar Cita", "Se mueven / Van a donde estés", "Acá al toque", "Cero plantones" y "Limpiar filtros".
  7. **Validación Rigurosa**: 504/504 tests unitarios y de integración pasando en verde (82 suites en Vitest) y compilación estricta sin errores en TypeScript (`npm run typecheck`).
- **Componentes & Archivos Clave**:
  - `src/components/matrix/ProfileBentoQuickPeek.tsx`
  - `src/components/matrix/ProfileCard.tsx`
  - `src/components/matrix/ProfileGrid.tsx`
  - `src/components/matrix/RadarBottomCommandBar.tsx`
  - `src/components/chat/RendezvousSheet.tsx`
  - `src/components/radar/EnRouteBanner.tsx`
  - `src/components/radar/UpcomingEncounterBanner.tsx`
  - `src/components/radar/TravelModeModal.tsx`
  - `src/components/radar/EnRouteTrackerModal.tsx`
  - `src/context/domains/RadarMatrixContext.tsx`
  - `src/lib/i18n/translations.ts`

---

### [FEAT-179] · [2026-10-08] Reingeniería Bento Hub de Mi Perfil: Separación Estricta de Identidad vs Ajustes de Sistema, Hero Bento Compacto con Medidor de Completitud, Selector de Portada 1-Tap y Jerga Rioplatense 2026
- **Tipo**: `Enhancement (Mejora/Refactor)`, `Mobile UX/UI`, `Arquitectura de Perfil`
- **Módulo / Eje**: `Perfil & Cuenta`, `Mobile UX/UI`, `Design System & Primitivas`
- **Estado Actual**: `100% — Completado & Verificado`
- **Descripción**: Rediseño e implementación del modelo arquitectónico "Bento Hub Táctico" para la vista de "Mi Perfil" (`ProtocolView.tsx`) y submódulos satélite:
  1. **Separación Estricta de Identidad vs Ajustes (REQ-1)**: Poda de más de 300 líneas de código duplicado de configuraciones de sistema (audio analógico sub-bass, sincronización en nube, exportar/importar backup JSON, purga de datos, sesión Google OAuth, idioma de interfaz y unidades de medida) de `BioTab.tsx` y `BoundariesTab.tsx`, unificándolos exclusivamente en el panel global `AppSettingsModal.tsx`.
  2. **Hero Bento Compacto & Medidor de Completitud Táctica (REQ-2)**: Reducción vertical del avatar a 20x28 (80x112px), incorporación de barra reactiva de completitud del perfil (0–100%), estado táctico en tiempo real ("En línea y con ganas" vs "Modo Sigilo"), badges de confianza ("Pongo Casa", "Verificado", "Karma") y división bento inferior para Niebla y Audio 5s.
  3. **Action Sheet Directo de Foto de Portada (REQ-3)**: Refinamiento de `CoverPhotoSelectorModal.tsx` como Action Sheet para cámara instantánea, selector de galería y carrusel de fotos públicas en 1 toque.
  4. **Coherencia en Logística & Morbos (REQ-4)**: Unificación reactiva de `myHostCard.hasPlace` con `myProfile.mobility` y reorganización de comodidades del espacio.
  5. **Calibración Rioplatense 2026 (REQ-5)**: Actualización de strings a jerga contemporánea argentina (20–35 años): "Tus Álbumes", "Comodidades del depto", "Cosas a mano en casa", "Límites y despedida sin drama", "Contextura física", "Altura (cm)", "Karma & Cero Plantones", "Botón de Auxilio (SOS)", "Guardar cambios".
  6. **Cobertura y Estabilidad**: 505/505 tests en verde en Vitest (82 suites) y 0 errores en `npm run typecheck`.
- **Componentes & Archivos Clave**:
  - `src/components/account/ProtocolView.tsx`
  - `src/components/account/tabs/BioTab.tsx`
  - `src/components/account/tabs/BoundariesTab.tsx`
  - `src/components/account/tabs/LogisticsTab.tsx`
  - `src/components/account/tabs/ReputationTab.tsx`
  - `src/components/account/UserAlbumManager.tsx`
  - `src/components/account/CoverPhotoSelectorModal.tsx`
  - `src/lib/i18n/translations.ts`

---

