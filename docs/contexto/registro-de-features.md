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

| **FEAT-197** | 2026-10-10 | `SystemVersionTab.tsx`, `ItsExposureModal.tsx`, `UserPlansFeed.tsx`, `systemControlService.ts`, `nocheVivaService.ts`, `NocheVivaContext.tsx`, `DiaryHealthSection.tsx`, `admin.ts`, `vessel.ts`, `LegalFeatureFlagsAndControls.test.tsx` | Controles de Admin & Marco Legal: Aviso Anónimo de ITS y Eventos Comerciales B2B: Implementación de interruptores en tiempo real para ambas características en `/admin`, desgloses legales detallados en el panel (Ley 25.326 Hábeas Data, Ley 24.240 Defensa del Consumidor, Ley 26.370 No Discriminación, RG 5329 ARCA/AFIP y habilitaciones AGC/ReBA), modo de pausa regulatoria en modal de ITS con canalización a CeSACs/Hospitales/Doxy-PEP, y filtrado selectivo de eventos comerciales en Noche Viva con insignia verificada y compra de entradas | **100%** ✅ |
| **FEAT-196** | 2026-10-10 | `freeTierLimits.ts`, `ProfileGrid.tsx`, `UnlimitedPaywallModal.tsx`, `SignalContext.tsx`, `SignalOrb.tsx`, `SettingsContext.tsx`, `LogisticsContext.tsx`, `PassesAndMonetization.test.tsx` | Visión de Primeros Principios — Fase 7 (Monetización Redefinida: Pase Noche 24h, Pase Finde 72h, Destello de Señal & Retiro de Cuota 99): Eliminación del bloqueo artificial de 99 perfiles en la grilla y Marea local, monetización por alcance satelital (>1.0 km) y bóvedas, nuevos pases flexibles (Pase Noche 24 hs por $1.99, Pase Finde 72 hs por $2.99, Destello de Señal 30 min por $0.99 con halo dorado en el Orbe), y suite de 624 tests en verde | **100%** ✅ |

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
