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

| **FEAT-217** | 2026-10-11 | `BrutalistModal.tsx`, `TacticalPactSheet.tsx`, `globals.css`, `SafetySheet.tsx`, `LogisticsSheet.tsx`, `PhotosSheet.tsx`, `KinksSheet.tsx`, `VibePhysicalSheet.tsx`, `DesireMapConfigSheet.tsx`, `PlanCreatorSheet.tsx`, `SignalCreatorSheet.tsx` | Erradicación Causa Raíz de Desborde y Recorte en Modales (Portalización Universal, Blindaje Stacking Context & Scroll-Locking): (1) `BrutalistModal` portalizado directamente a `document.body` mediante `createPortal`, erradicando el atrapamiento en stacking contexts de ancestros con `backdrop-filter: blur(...)` (ej. el `<header>` de `AppShell` que cortaba la mitad superior de `SafetySheet` y `LogisticsSheet`); (2) Overlay blindado con `overflow-hidden` y `overscroll-none` impidiendo que el fondo scrollee y empuje las cabeceras fuera de la pantalla; (3) Inyección estricta de `min-h-0` en el cuerpo flex de los modales para activar el scroll interno nativo; (4) Eliminación de contenedores redundantes `overflow-y-auto max-h-[75vh]` y padding espurio en las 6 hojas de perfil; (5) Corrección en `TacticalPactSheet` y `globals.css`: remoción de `overflow-y-auto` en el overlay y sustitución de `height: auto` en desktop por `86dvh` rígido con scroll interno garantizado; (6) 106 suites (674 tests) al 100% en verde y 0 errores de TypeScript | **100%** ✅ |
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
