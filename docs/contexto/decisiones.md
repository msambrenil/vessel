# Registro de Decisiones de Arquitectura y Diseño (ADR) — VESSEL (Activo)

Historial cronológico de las decisiones técnicas y de producto vigentes en el ecosistema **VESSEL**.

> [!IMPORTANT]
> **Regla de Guarda Estructural**: Si un requerimiento o ajuste implica un cambio importante (arquitectura, paleta semántica, cambio de framework o borrado de archivos), se DEBE solicitar autorización explícita al usuario antes de ejecutarlo y registrarlo en este documento.

> [!NOTE]
> **Archivo Histórico Completo**: El registro histórico íntegro con más de 120 decisiones arquitectónicas previas (ADR-001 a ADR-123) está preservado en [decisiones-historicas.md](./historico/decisiones-historicas.md).

---

## 🏛️ Decisiones Fundacionales del Sistema

### [ADR-001] · [2026-08-23 14:14] Arquitectura Base y Posicionamiento de Marca
- **Decisión**: Estética berlinesa brutalista de lujo con Next.js 16 (App Router), React 19, Tailwind CSS v4 y Web Audio API para simulación sonora sub-bass (45-80Hz).
- **Motivación**: Crear una experiencia sensorial, táctil e íntima radicalmente distinta de las apps masivas.

### [ADR-002] · [2026-08-23 14:19] Estrategia Cross-Platform & PWA
- **Decisión**: Prototipado web responsive optimizado para PWA con arquitectura adaptable y Service Worker con política Network-First y purga de caché forzada.
- **Motivación**: Máxima velocidad de iteración con base de código compartible hacia tiendas móviles.

### [ADR-004] · [2026-08-23 14:35] Motor de Síntesis Sub-Bass y Estados Corporales
- **Decisión**: Implementación de estados reactivos (`open`, `occupied`, `dormant`) con modulación acústica Web Audio API (`SubBassAudioEngine`) y microinteracciones *Hold-to-Fill*.
- **Motivación**: Comunicación no verbal instantánea y feedback háptico carnal.

### [ADR-007] · [2026-08-23 15:39] Cuotas de Álbumes en Plan Gratuito vs VESSEL UNLIMITED
- **Decisión**: Restricción estricta de 1 galería pública y 1 álbum con llave (privado) para cuentas gratuitas vía `UserAlbumManager`; 99 perfiles libres en matriz.
- **Motivación**: Modelo de sostenibilidad y propuesta de valor de suscripción Premium.

### [ADR-008] · [2026-08-23 15:52] Verificación de Identidad y Avatares Estilizados
- **Decisión**: Protocolo Anti-Bot con OAuth cruzado, liveness 3D facial y opción de avatares artísticos para proteger la privacidad facial pública.
- **Motivación**: Eliminar perfiles falsos sin obligar a exponer el rostro al público general.

### [ADR-010] · [2026-08-23 16:17] Diario de Citas (Date Diary) y Calendario
- **Decisión**: Bitácora personal 100% privada local-first con evaluación de química, satisfacción, seguimiento de vínculos y recordatorios preventivos de PrEP (cada 90 días).
- **Motivación**: Reflexión íntima, autocuidado y salud sexual.

### [ADR-011] · [2026-08-23 16:34] Indexación Google S2 y Motor de Ahorro de Batería
- **Decisión**: Discretización espacial en celdas de ~152m (Google S2 / Geohash 7) y `BatteryStateEngine` de 4 modos dinámicos.
- **Motivación**: Escudo anti-triangulación y optimización del consumo de batería.

### [ADR-016] · [2026-08-23 20:00] Arquitectura i18n y Configuración Global
- **Decisión**: Soporte nativo para Español Rioplatense (`es`) e Inglés (`en`), sistema métrico/imperial y Cloud Sync E2E.
- **Motivación**: Expansión internacional y adaptabilidad del usuario.

---

## ⚡ Decisiones Activas del Sprint Actual (Octubre 2026)

### [ADR-124] · [2026-10-04 14:35] Rediseño de Flujos Centrado en el Usuario (De-Grindrización de VESSEL: Radar de Sintonía, Tríada de Compatibilidad y Doble Consentimiento Action-First)
- **Decisión**:
  1. Reemplazo de StatusToggle por IntentHubSelector con 4 modos operativos excluyentes (`now`, `nightlife`, `kink`, `stealth`) y gatillo 'Listo YA' (45 min, sub-bass 55Hz).
  2. Racimos de Intención en la Matriz (`ProfileGrid.tsx`) eliminando la cuadrícula euclidiana monótona.
  3. Tríada de Compatibilidad en Tarjeta de Perfil (`ProfileCard.tsx`): micro-ficha de hospedaje, badges de Pre-Flight y botón primario 'Sintonizar'.
  4. Doble Consentimiento Obligatorio en Zumbidos/Pulsos (`PulseCard.tsx`) y fijación de dinámicas acordadas en chat.
- **Motivación**: Superar el modelo mental de compras por dopamina visual heredado de Grindr, priorizando encuentros seguros y sin fricción.

### [ADR-125] · [2026-10-04 15:20] Rediseño Táctico Zen (Progressive Disclosure Radical) & Vernáculo Rioplatense Queer 2026
- **Decisión**:
  1. Progressive Disclosure en 3 Niveles: Nivel 1 (Radar y Tarjeta Zen con exactamente 1 botón de acción), Nivel 2 (Dossier Profundo en modal), Nivel 3 (Pacto previo en chat).
  2. Cabecera Zen con cápsula de usuario de 44px (`BrutalistHeader.tsx`).
  3. Localización Rioplatense Queer 2026 en todo el sistema ("Zumbidos", "Agenda", "Radar", "Pone Lugar", "0% Fantasmas", "Morbos y Fetiches").
- **Motivación**: Erradicar la sobrecarga sensorial e informativa y conectar auténticamente con la comunidad LGBT+ argentina.

### [ADR-126] · [2026-10-06 23:20] Centro Táctico Unificado de Filtros Fullscreen (Cero Scroll Horizontal) y Estandarización de Biblioteca Atómica UX
- **Decisión**:
  1. Ventana Flotante de Filtros 100% Fullscreen (`TacticalBottomSheet.tsx`) con scroll estrictamente vertical y sticky header/footer.
  2. Erradicación total de `overflow-x-auto` en la barra de comandos y estructuración en 7 bloques numerados.
  3. Estandarización obligatoria en biblioteca de componentes (`@/components/ui/`): creación de `SegmentedTabGroup`, extensión de `BrutalistButton` y `TacticalBadge`.
- **Motivación**: Consistencia ergonómica y eliminación de fricción táctil en pantallas móviles.

### [ADR-127] · [2026-10-07 00:30] Refinamiento Ergonómico, Desenrollado de Filtros de Primer Nivel y Aislamiento de Gestos Táctiles en App Shell 2.0
- **Decisión**:
  1. Aislamiento estricto de swipe-down de cierre confinado exclusivamente a la manija de arrastre; scroll vertical interno 100% libre de interferencias.
  2. Poda del botón redundante "Avanzados" y títulos de bloques claros en lenguaje común.
  3. Rediseño del criterio de orden a ancho completo con `SortSegmentedControl.tsx` y desenrollado de morbos, sustancias y distancia sin acordeón colapsable.
- **Motivación**: Respetar las leyes de Fitts y Hick en dispositivos móviles de 360-414px.

### [ADR-128] · [2026-10-07 01:45] Estandarización de la Vista Toques: Primitivas UI, Respuesta In-Place sin Bouncing, Guarda Antiborrado y Vernáculo Rioplatense 2026
- **Decisión**:
  1. Estandarización 100% en biblioteca (`@/components/ui/`): selector con `SegmentedTabGroup`, botones `BrutalistButton`, insignias `TacticalBadge`.
  2. Erradicación de bouncing UX: respuesta in-place en la tarjeta con síntesis sub-bass (60Hz) sin expulsar forzosamente al usuario al chat.
  3. Guarda de seguridad antiborrado con `BrutalistModal` para `clearAllReadPulses`.
  4. Vernáculo rioplatense 2026 ("Devolver toque ⚡", "Coordinar cita", "Paso, che").
- **Motivación**: Cumplir la Regla 8 y agilizar el triage de toques con una sola mano.

### [ADR-129] · [2026-10-07 02:15] Reingeniería Modular de la Vista Chat: Descomposición de Monolito, Estandarización en Biblioteca UI y Localización Rioplatense 2026
- **Decisión**:
  1. Descomposición del monolito `DarkroomChatModal.tsx` en 5 submódulos atómicos testeables (`ChatHeader`, `ChatTacticalMenu`, `ChatMessageItem`, `ChatMessageStream`, `ChatQuickActionBar`, `ChatInputBar`).
  2. Erradicación de nested interactive controls (separación de botón de avatar de botón de chat para accesibilidad WCAG).
  3. Estandarización con `SegmentedTabGroup`, `TacticalAvatar`, `BrutalistButton`.
  4. Localización rioplatense 2026 ("Cierre tranqui ✌️ (Cero ghosting)", "Tienen lugar 🏠", "Foto de 1 sola vista").
- **Motivación**: Eliminar cuellos de botella de re-render en tipeo en dispositivos móviles y modularizar la arquitectura de chat.

### [ADR-130] · [2026-10-07 02:28] Estandarización Integral de la Ventana de Asistente de Encuentro (RendezvousSheet), Modo Express (1 Toque) y Persistencia SOS Local
- **Decisión**:
  1. Estandarización 100% en biblioteca UI (`SegmentedTabGroup`, `TacticalAvatar`, `BrutalistButton`, `BrutalistInput`).
  2. Incorporación de "Modo Express (1 Toque)" para agendar cita inmediata (+30m) sin pasar por 3 pasos si los datos ya están configurados.
  3. Eliminación de PIN SOS hardcodeado; persistencia local del contacto SOS y PIN en el dispositivo (zero re-typing).
- **Motivación**: Elevar la seguridad física y agilizar la coordinación espontánea de encuentros.

### [ADR-131] · [2026-10-07 02:35] Invariante de Versionado Obligatorio al Subir a Main, Purga Forzada de Caché en Clientes y Telemetría en Admin
- **Decisión**:
  1. Invariante formal: actualización mandatoria de versión del sistema (`systemVersion.ts`, `sw.js`, `package.json` vía `npm run version:sync`) en cada push a `main`.
  2. Forzado inmediato en navegadores: comparación de versión y `buildTimestamp` con invalidación de CacheStorage y reload reactivo.
  3. Telemetría en `/admin` en pestaña "Versión & Despliegues".
- **Motivación**: Garantizar que ningún usuario navegue código obsoleto o desincronizado con el backend.

### [ADR-132] · [2026-10-07 02:45] Rediseño Táctico Unificado de 'Mi Perfil' (Alternativa B), Live Hero Card y Primitivas BrutalistSwitch y BrutalistSelect
- **Decisión**:
  1. Arquitectura táctica unificada: eliminación de selector "Fácil vs Avanzado", integración con Live Hero Card WYSIWYG.
  2. 4 solapas tácticas directas (`BioTab`, `AlbumsTab`, `LogisticsTab`, `BoundariesTab`).
  3. Creación de nuevas primitivas oficiales `BrutalistSwitch.tsx` y `BrutalistSelect.tsx` (Regla #8).
- **Motivación**: Eliminar saltos cognitivos y previsualizar en tiempo real el perfil propio.

### [ADR-133] · [2026-10-07 03:00] Integración Inline de '¿Cómo es mi casa?' y Reingeniería Táctica del Gestor de Álbumes (Alternativa 1)
- **Decisión**:
  1. Integración in-place de la logística de vivienda en `LogisticsTab.tsx` eliminando `HostCardModal`.
  2. Supresión definitiva de banda sonora y clima acústico por sobrecarga innecesaria.
  3. Erradicación del término confuso "bóveda" por "Fotos & Álbumes" y "Álbum con Llave 🔑".
  4. Selector de filtrado con `SegmentedTabGroup` en `UserAlbumManager.tsx`.
- **Motivación**: Cargar la logística hogareña sin ventanas emergentes y clarificar la privacidad de álbumes.

### [ADR-134] · [2026-10-07 14:40] Reubicación de Configuración de la App en Píldora Superior y Desacoplamiento de Modales con React Portal (z-[70])
- **Decisión**:
  1. Integración de Configuración de la App en el menú de usuario de `BrutalistHeader.tsx`.
  2. Desacoplamiento estructural de modales con `createPortal(..., document.body)` a `z-[70]`, erradicando el atrapamiento en Stacking Context de animaciones CSS.
- **Motivación**: Resolver el bug de modales tapados por solapas fijas y centralizar la configuración.

### [ADR-136] · [2026-10-07 15:35] Integración Nativa de Ajustes de Sesión y App en Pestañas de Mi Perfil y Agrupación de Controles Beta/Prueba en Píldora Superior
- **Decisión**:
  1. Erradicación de modales fragmentados; opciones reubicadas naturalmente en `BioTab.tsx` (preferencias de idioma y unidades) y `BoundariesTab.tsx` (sesión, audio, nube, backups).
  2. Creación de `TestEnvironmentMenuSection.tsx` en la píldora superior para aislar controles de prueba de la experiencia de usuario final.
- **Motivación**: Eliminar ventanas emergentes para la gestión del perfil propio.

### [ADR-137] · [2026-10-07 16:45] Auditoría Integral Mobile-First: Poda de Código Muerto, Optimización de Rendimiento O(1), Estandarización de Primitivas UI y Saneamiento de Tokens
- **Decisión**:
  1. Eliminación física de `EasyProfileCardView.tsx` (637 LOC huérfanas) y blindaje de timer parásito en cabecera.
  2. Optimización de búsqueda en `ProfileGrid.tsx` precomputando mapa de perfiles en $O(1)$.
  3. Estandarización con `BrutalistButton` y `BrutalistInput` en modales restantes; targets táctiles $\ge 44\text{px}$.
  4. Saneamiento de tokens hex arbitrarios por `bg-obsidian-surface`.
- **Motivación**: Garantizar 60 FPS y consumo mínimo de batería en dispositivos móviles de gama de entrada en Argentina.

### [ADR-138] · [2026-10-07 17:45] Jerarquía Estricta de Stacking Context: Elevación de DarkroomChatModal (z-[60]) y Estandarización de Capa de Modales (z-[70])
- **Decisión**:
  1. `DarkroomChatModal.tsx` y `ProfileDetailModal.tsx` elevados a `z-[60]` para cubrir `BrutalistHeader` (`z-50`), revelando `ChatHeader` sin solapamiento.
  2. Diálogos y modales secundarios estandarizados en `z-[70]`.
- **Motivación**: Corregir la oclusión visual de la cabecera de chat provocada por colisión de stacking context.

### [ADR-139] · [2026-10-07 19:00] Refactor Modular Ergonómico In-Place de Mi Perfil (Alternativa A) y Cumplimiento Estricto de Invariante 8
- **Decisión**:
  1. Captura directa de foto de portada en 1 tap con `CoverPhotoSelectorModal.tsx` (`capture="user"`).
  2. Sincronización bidireccional entre `myProfile.mobility` y `myHostCard.hasPlace` entre pestañas `BioTab` y `LogisticsTab`.
  3. Erradicación del 100% de controles ad-hoc en los 8 submódulos de Mi Perfil hacia la biblioteca común (`BrutalistButton`, `BrutalistSwitch`, `SegmentedTabGroup`).
  4. Microcopias rioplatenses 2026 ("Modo Cuidado SOS", "Pongo casa", "Álbum señuelo").
- **Motivación**: Eliminar fricciones en la edición de perfil en mobile y garantizar la estandarización absoluta con la biblioteca del design system.

### [ADR-140] · [2026-10-08 00:45] Reingeniería Bento Hub Táctico de Mi Perfil: Desacoplamiento Estricto de Ajustes de Sistema, Hero Bento Compacto con Medidor de Completitud y Action Sheet de Portada (FEAT-179)
- **Decisión**:
  1. Separación rigurosa de dominios: erradicación total de configuraciones de sistema (audio analógico sub-bass, sincronización en la nube, backups JSON, purga de datos, sesión Google, idioma y unidades de medida) de las solapas de `BioTab.tsx` y `BoundariesTab.tsx`. Todos estos controles quedan centralizados exclusivamente en `AppSettingsModal.tsx`.
  2. Hero Bento Compacto en `ProtocolView.tsx`: reducción ergonómica del avatar (80x112px en mobile), medidor reactivo de completitud táctica de perfil (0–100%), indicador de estado en tiempo real ("En línea y con ganas" vs "Modo Sigilo") y contenedor bento con división táctica para Niebla y Vibe de Voz 5s.
  3. Action Sheet Directo para Portada (`CoverPhotoSelectorModal.tsx`): captura en 1 tap con cámara (`capture="user"`), carga desde galería WebP y selección directa de fotos públicas existentes sin salir del modal ni conmutar a la solapa de fotos.
  4. Actualización del lenguaje a Rioplatense contemporáneo 2026 enfocado en usuarios de 20 a 35 años ("Tus Álbumes", "Comodidades del depto", "Cosas a mano en casa", "Límites y despedida sin drama", "Karma & Cero Plantones", "Botón de Auxilio (SOS)").
- **Motivación**: Eliminar la sobrecarga cognitiva y duplicación de código en la edición del perfil de usuario, garantizar objetivos táctiles $\ge 44\text{px}$ en el Thumb Zone y brindar una experiencia fluida sin bifurcaciones innecesarias.

### [ADR-141] · [2026-10-08 02:15] Reingeniería Bento Radar Táctico Mobile (Alternativa 2 - Opción A: Bento Puro): Tarjeta Limpia, Cabecera Compacta a 36px con Scroll, Billboard Colapsable y Coordinación Single-Screen (FEAT-180)
- **Decisión**:
  1. Grilla y Bento Quick Peek (`ProfileBentoQuickPeek.tsx`): Poda integral de la franja pesada de botones inferiores (`TIRAR ONDA` y favoritos) en la tarjeta (`ProfileCard.tsx`) para erradicar toques accidentales y maximizar la visibilidad de la foto. El tap en cualquier parte de la tarjeta abre el Quick Peek flotante con fotos HD, reproductor `VoiceVibePlayer`, logística de hospedaje, morbos compartidos y botones de acción tácticos (`Chatear`, `Coordinar Cita`, `Tirar Onda` y `Guardar Favorito`). Botón sutil de favoritos integrado en la esquina superior derecha junto a `TelemetryPill`.
  2. Cabecera Compacta a 36px con Scroll (`BrutalistHeader.tsx` & `page.tsx`): Al hacer scroll hacia abajo, la cabecera se compacta dinámicamente a 36px mostrando `BENTO RADAR // [ZONA]` y acceso rápido a filtros `[ ⚡ Filtros (N) ]`, liberando el 90% del viewport para los perfiles.
  3. Barra Superior del Radar y Bento Billboard Colapsable (`ProfileGrid.tsx`): Montaje en primer nivel del sub-header de zona con trigger de filtros y el cartel interactivo colapsable `🍸 SALIDAS & JODA HOY: [Evento] (Darkroom activo)` con acceso a la agenda y botón de cierre táctico.
  4. Barra de Comandos del Radar (`RadarBottomCommandBar.tsx`): Sincronización bidireccional con `isFilterDrawerOpen` para apertura atómica desde cualquier disparador, y reordenamiento en 6 bloques jerárquicos con catálogo de morbos colapsable (-600px de scroll).
  5. Coordinación de Cita Single-Screen (`RendezvousSheet.tsx`): Sustitución del wizard secuencial de 3 pasos por un formulario Bento táctico en pantalla única (Lugar, Horario, Puntos Claros, Guardián SOS) con botón de despacho atómico ("Confirmar y Blindar Encuentro 🔥" / "Mandar Propuesta de Cita ⚡").
  6. Higiene, Regla 8 y Localización: Poda de 690 LOC de `DynamicFilterDrawer.tsx`, migración total a `BrutalistButton` ($\ge 44\text{px}$) y homogeneización en español rioplatense contemporáneo 2026.
- **Motivación**: Erradicar los cuellos de botella de fricción y el scroll infinito en mobile, evitar toques involuntarios, acelerar la coordinación segura de encuentros y consolidar la biblioteca de diseño con lenguaje rioplatense contemporáneo.

### [ADR-142] · [2026-10-09 19:25] Mandato de Arquitectura 2026: Hooks Atómicos Granulares, Rutas Reales de App Router y Offloading del Main Thread (FEAT-185)
- **Decisión**:
  1. **Erradicación Definitiva de `useVessel`**: Prohibición de monolitos en Context API. Todo componente debe consumir exclusivamente hooks atómicos por dominio (`useAuth`, `useRadarMatrix`, `useChat`, etc.). Componentes densos (`ProfileCard`) desacoplados con props memorizadas (`PureProfileCard`).
  2. **App Router Real de Next.js 16**: Sustitución de vistas SPA encapsuladas en `useState(activeView)` por rutas reales (`/radar`, `/pulses`, `/chat`, `/diary`, `/account`) bajo `AppShell.tsx`, con navegación vía `useRouter().push()` y `startViewTransition` nativo, habilitando deep-linking e historial del navegador.
  3. **Protección del Main Thread y Optimización de Assets**:
     - Formatos AVIF/WebP adaptativos en Next Image con fallback seguro en desarrollo local.
     - Web Workers dedicados (`proximityWorkerClient.ts`) para cálculos masivos Haversine y proximidad del radar en background.
     - Desacople de I/O pesada y sincronizaciones desde `localStorage` hacia IndexedDB (`offlineMutationQueue.ts`), protegiendo la métrica INP y la síntesis acústica de `SubBassAudioEngine`.
### [ADR-143] · [2026-10-09 20:30] Síntesis AudioWorklet en Hilo de Audio, Háptica Contextual y Aceleración de Pruebas con `vmThreads` (FEAT-186)
- **Decisión**:
  1. **AudioWorklet de Síntesis Sub-Bass**: Migración de la generación de ondas senoidales analógicas (45-80Hz) hacia un hilo de renderizado de audio dedicado (`SubBassWorkletProcessor` en `public/audio-processors/sub-bass-processor.js`), desacoplando el motor sonoro del bucle de eventos de JavaScript y garantizando cero jitter auditivo en scroll rápido. Fallback transparente a osciladores nativos en entornos sin soporte.
  2. **Envelopes Hápticos Contextuales**: Sincronización de vibración táctil con la fase ascendente del oscilador sub-bass según tipo de evento: Pulso Leve `[12]`, Cita Inminente `[20, 40, 20]` y Alerta de Seguridad `[40, 60, 80]`.
  3. **Aceleración de Vitest vía `vmThreads`**: Configuración de `pool: 'vmThreads'` en `vitest.config.mts`, permitiendo aislar suites de pruebas mediante contextos de máquinas virtuales de Node y reutilizar la inicialización de Happy-DOM. La suite completa (537 tests en 87 archivos) se redujo de ~12.0s a **3.8s** sin advertencias de entorno.
  4. **Retención de Webpack en Dev**: Preservación explícita de `next dev --webpack` en `package.json` tras comprobar que el motor Rust de Turbopack en Next.js 16 colisiona con `@tailwindcss/postcss` v4 (Error Conocido #19).
### [ADR-144] · [2026-10-09 23:00] Desacoplamiento de ModalHost, Dominio Canónico de Movilidad y Blindaje Multidimensional v2.7.0 (FEAT-188)
- **Decisión**:
  1. **Sub-hosts de Modales Desacoplados por Dominio**: Reemplazo de la suscripción monolítica de 7 contextos en `ModalHost.tsx` por 7 sub-hosts memoizados (`RadarModalHost`, `ChatModalHost`, `AuthModalHost`, `SafetyModalHost`, `LogisticsModalHost`, `SettingsModalHost`, `DiaryModalHost`). Cada sub-host solo escucha a su propio contexto, aislando las mutaciones de alta frecuencia (mensajes de chat o ticks de geolocalización) del resto del árbol de overlays.
  2. **Módulo Canónico de Movilidad (`src/lib/geo/mobility.ts`)**: Introducción de `CanonicalMobilityKey` ("host_only" | "travel_only" | "host_and_travel" | "club_cruising" | "unspecified") y funciones puras (`normalizeMobilityKey`, `hasHostingCapability`, `canTravel`, `isInClubOrCruising`), eliminando expresiones regulares ad-hoc y divergencias entre componentes.
  3. **Blindaje de Seguridad y Erradicación de Fugas**: Validación estricta de `request.auth.token.email_verified == true` en `isAdmin()` (`firestore.rules`), eliminación de `process.env.NEXT_PUBLIC_ADMIN_PASSCODE` para impedir filtraciones en bundles de cliente, y tipado estricto en restauraciones de agenda (`ProfileDossier`).
  4. **Protección del Main Thread y Semántica Accesible**: Eliminación de `framer-motion` en `ProfileCard.tsx` (reemplazado por CSS transforms), delegado del cálculo Haversine a Web Worker en segundo plano, títulos semánticos `<h3>` en perfiles para lectores de pantalla y desasfixia de `user-select: text` para párrafos, notas y mensajes en `globals.css`.
- **Motivación**: Cumplir con la totalidad de los hallazgos y prioridades (P0 a P3) de la Auditoría Técnica Multidimensional de VESSEL (v2.7.0), erradicando re-renders parásitos en la grilla y garantizando una base de código robusta, accesible y testeada al 100%.

### [ADR-145] · [2026-10-10 23:10] Retiro de Cuota Artificial de 99 Perfiles, Pases Flexibles y Destello de Señal (FEAT-196)
- **Decisión**:
  1. **Retiro del Muro de 99 Perfiles en Radar Local**: Eliminación del bloqueo artificial de perfiles a partir del número 100 en la grilla y la Marea (`FREE_TIER_LIMITS.isGridQuotaEnforced = false`). Los usuarios en plan Free pueden navegar libremente los perfiles cercanos (< 1.0 km) sin tarjetas promocionales intrusivas ni desenfoques forzados.
  2. **Monetización por Alcance Satelital y Bóvedas**: La propuesta de valor de membresía se concentra en: (a) Desbloqueo de perfiles remotos (> 1.0 km) y chat directo satelital sin esperar toques de regreso, (b) Bóvedas temáticas privadas ilimitadas y auditoría de accesos en vivo, (c) Modo Sigilo quirúrgico (incógnito total), (d) Modo Viajero (teleportación 48h antes de viajar).
  3. **Pases Flexibles de Corta Duración**:
     - **Pase Noche (24 hs, $1.99)**: Actualizado de 12 a 24 horas continuas para salidas nocturnas completas.
     - **Pase Finde (72 hs, $2.99)**: Actualizado de 48 a 72 horas para cubrir viernes a domingo ininterrumpidamente.
     - **VESSEL UNLIMITED Mensual ($9.99/mes)** y **Pasaporte Anual ($59.99/año)**.
  4. **Destello de Señal (Boost 30m, $0.99)**: Micro-compra individual para destacar la Señal comunitaria por 30 minutos con distintivo ámbar `⚡BOOST` en el Orbe central y feedback háptico sub-bass a 80 Hz.
- **Motivación**: Cumplir con la visión de producto desde primeros principios: eliminar mecánicas artificiales hostiles de retención visual heredadas de Grindr, asegurando que la app sea útil y disfrutable para usuarios gratuitos locales mientras se monetiza por conveniencia, alcance satelital y privacidad avanzada.

### [ADR-146] · [2026-10-23 00:05] Consolidación Integral del Plan Maestro UX/UI: Navegación Canónica de 3 Nodos, Hilos Centralizado, Gestos Desambiguados y Scroll Lock Blindado (FEAT-222)
- **Decisión**:
  1. **Navegación Inferior de 3 Nodos Estrictos**: Preservación canónica de `CIUDAD` (`/radar`), `EL ORBE` (`SignalOrb`) e `HILOS` (`/chat`), con badge dinámico combinado de mensajes y toques entrantes. Se prohíbe añadir un cuarto acceso inferior para perfil.
  2. **Consolidación de Agenda y Pulsos en Hilos**: Integración de las vistas `Pulsos` (`PulsesView`) y `Agenda Privada` (`PactsAndAgendaView`) como sub-pestañas superiores directas dentro de `DarkroomListView`, enlazando las rutas `/pulses` y `/diary` a estas vistas sin romper el deep-linking.
  3. **Mi Perfil en Header Superior**: Centralización de la gestión del perfil en la píldora de usuario de la cabecera (`BrutalistHeader` -> `MyProfileBentoHub`), con selector de disponibilidad corporal (`Abierto`, `En Cita`, `Sigiloso`) y uploader de cámara local en `IdentityVerificationModal`.
  4. **Desasfixia de Chat y Pacto Táctico 1-Tap**: Poda del menú redundante `Action Hub` en `DarkroomChatModal` y colapso de banners dobles, canalizando la coordinación en `TacticalPactSheet` con emisión de Tarjeta de Pacto con PIN de 4 dígitos, registro en Agenda y gatillo rápido "🚗 En Camino".
  5. **Gestos Desambiguados en La Marea y Ergonomía Impeccable**: Distinción estricta de *Tap* (<220ms -> perfil), *Hold* (>200ms -> desenfoque sin abrir modal) y *Swipe* en `TideFeedView`; erradicación de 300 bucles de `animate-bounce` en grilla; touch targets $\ge 44\times 44\text{px}$ y blindaje de scroll leaks en modales apilados con contador de referencias (`lockBodyScroll` / `unlockBodyScroll`) en `BrutalistModal`.
- **Motivación**: Culminar el Plan Maestro de simplificación y ergonomía mobile de VESSEL, alineando el funcionamiento con los más altos estándares de la industria móvil y asegurando una experiencia táctil fluida, limpia y libre de inconsistencias.

### [ADR-147] · [2026-10-23 12:20] Evolución Arquitectónica hacia Modern Stealth Luxury (Opción 1) y Navegación Thumb-First de 4 Nodos (FEAT-223)
- **Decisión**:
  1. **Transición a Modern Stealth Luxury (Inspiración Linear + Spotify + Arc)**: Sustitución de la estética brutalista rígida sobrecargada por un diseño ultra-limpio, artesanal y moderno. Superficies azabache puras (`#08080A`), micro-bordes milimétricos `rgba(255,255,255,0.08)`, tipografía depurada sin mayúsculas gritonas y un único acento ultravioleta refinado (`#8B5CF6`). Erradicación de auras neón paradas y resplandores chillones que compiten con las fotos.
  2. **Evolución a Barra de Navegación de 4 Nodos (`StealthNav`)**:
     - Acceso 1: **Radar / Descubrir** (`/radar`).
     - Acceso 2: **Señal / ECO** (`/pulses`).
     - Acceso 3: **Hilos / Chat** (`/chat`).
     - Acceso 4: **Mi Perfil** (`/account`).
     - *Motivación ergonómica:* Resuelve la fricción crítica de alcanzar la esquina superior derecha en dispositivos de pantalla grande (6.7"), garantizando acceso 100% *Thumb-First* a la gestión del perfil, fotos, bóveda y ajustes.
  3. **Desintoxicación Visual de Tarjetas (`ProfileCard`)**: Reducción de los 7 badges superpuestos a solo 2 datos esenciales (Distancia discretizada S2 `~150m` y Estado de disponibilidad Listo Ya). Los detalles de Kinks, Biografía y Salud se trasladan a una hoja inferior táctica fluida (*Quick Peek Sheet*).
  4. **Navegación Móvil Real en Chat**: Migración del chat desde un modal en pantalla completa (`DarkroomChatModal`) montado sobre `body` a una ruta/pantalla real con transiciones de vista nativas (`View Transitions`), restaurando el funcionamiento natural del gesto/botón Atrás del navegador y del sistema operativo.
  5. **Simplificación del Diario de Citas**: Reemplazo del formulario monolítico de 71KB por un micro-flujo progresivo en 2 pasos de 10 segundos, optimizando la tasa de completitud y el autocuidado preventivo.
- **Motivación**: Aprobación directa del usuario para implementar la Opción 1 (Modern Stealth Luxury), elevando la experiencia de usuario y la calidad visual de VESSEL al nivel de las mejores aplicaciones de consumo del mercado.

### [ADR-148] · [2026-10-23 16:30] Contención Segura de Modales en Viewport Móvil, Fusión Arquitectónica Marea-Radar e Integración de UI/UX Pro Max (FEAT-224)
- **Decisión**:
  1. **Contención Segura de Modales en Viewport (`Safe Viewport Modals`)**:
     - *Erradicación del Backdrop Scroll Trap*: Los contenedores backdrop de modales y drawers deben ser estrictamente `overflow-hidden overscroll-none` y portales a `document.body` (`createPortal`). Esto elimina la anomalía donde un swipe o scroll sobre la pantalla arrastra el fondo exterior desplazando la tarjeta modal a coordenadas `top` negativas inalcanzables fuera del viewport.
     - *Inyección de Altura Máxima Dinámica*: Se reemplazan las clases arbitrarias de Tailwind con comas (`max-h-[min(90dvh,calc(...))]`) que fallan silenciosamente en tiempo de compilación por la inyección de estilo en línea inmutable `maxHeight: min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))` en `BrutalistModal`, `QuickShareQrModal`, `ProfileBentoQuickPeek`, `SignalCreatorSheet`, `PlanCreatorSheet`, `TacticalPactSheet`, `TacticalBottomSheet`, `AlbumDetailModal` y `PlacesGrid`.
     - *Cabecera y Pie Fijos con Cierre Accesible*: Cabecera anclada (`sticky top-0 shrink-0 z-20`) con botón de cierre accesible de 44×44px (`aria-label="Cerrar"`), pie de acción fijo (`sticky bottom-0 shrink-0`) y scroll vertical confinado exclusivamente al cuerpo intermedio (`overflow-y-auto overscroll-contain`).
  2. **Fusión Arquitectónica de La Marea y El Radar en `/radar`**:
     - Unificación de vistas en `/radar`: Erradicación de la pantalla fragmentada y aislada de La Marea. Se integra el nuevo componente `TideStoriesCarousel.tsx` en la cabecera de la grilla de perfiles (`ProfileGrid.tsx`).
     - Experiencia inspirada en Instagram Stories / Telegram: Carrusel horizontal táctil con aros de pulso activo según la intención (`open`, `occupied`, `dormant`), badges de intención inmediata, distancia discretizada S2 y botón primario "+ Tu Eco" para emitir presencia efímera sin salir del mapa.
     - El tap en cualquier historia activa dispara directamente la hoja inferior táctica `ProfileBentoQuickPeek`, manteniendo al usuario en el contexto geoespacial de la ciudad sin recargas de pantalla ni disrupciones de navegación.
  3. **Integración Mandatoria de la Skill `ui-ux-pro-max`**:
     - Adopción de la inteligencia de diseño de `.agents/skills/ui-ux-pro-max/` como estándar normativo para toda la aplicación.
     - Readecuación de componentes y flujos hacia modelos mentales contemporáneos y familiares (Stories efímeras de Instagram, velocidad y privacidad efímera de Telegram, y refinamiento Modern Stealth Luxury de Spotify/Linear).
- **Motivación**: Resolver de raíz el desborde y pérdida de controles en ventanas modales en pantallas móviles (Mi QR, La Onda, Tu Casa, Morbos, etc.) y eliminar la fricción cognitiva entre Marea y Radar, simplificando la arquitectura de información de VESSEL hacia una experiencia ágil, coherente y ergonómica.

### [ADR-149] · [2026-10-23 17:10] Armonización Normativa Canónica (4 Nodos Thumb-First) y Fase 1 de Mantenimiento Periódico
- **Decisión**:
  1. **Armonización de Reglas de Negocio con Sistema de Diseño**: Actualizada la Sección 14 de `REGLAS_DE_NEGOCIO.md` para erradicar la contradicción con `DESIGN.md`, `antigravity_global_rules.md`, `GEMINI.md` y `BrutalistNav.tsx`. Se formaliza de manera canónica la barra de navegación de 4 nodos Thumb-First (`[CIUDAD, HILOS, EL ORBE, MI PERFIL]`) y su sincronización complementaria con la cabecera superior.
  2. **Ejecución de Fase 1 (Higiene, Poda & Salud de Código)**:
     - *Erradicación de Timers Parásitos en Reposo*: Blindaje de temporizadores con verificación de `document.hidden` y escucha reactiva en `visibilitychange` en `SignalContext.tsx`, `EcoContext.tsx` y `AdminHeader.tsx`, protegiendo CPU y consumo de batería en segundo plano.
     - *Poda de Archivos Basura*: Eliminación de archivos temporales huérfanos de 0 bytes (`202610221316.md`, `Sin título.md`).
     - *Verificación de Integridad*: 0 errores de TypeScript (`npm run typecheck`), 0 advertencias/errores de linter (`npm run lint`) y 100% de la suite de pruebas en verde (106 suites, 675/675 tests pasando en Vitest).
- **Motivación**: Cumplir con la cadencia de mantenimiento periódico normativo y asegurar coherencia absoluta entre las reglas de negocio, la arquitectura del sistema y la experiencia de usuario en producción.

### [ADR-150] · [2026-10-23 17:30] Auditoría UX/UI, Ergonomía Mobile & Primitivas (Fase 2 de Mantenimiento Periódico)
- **Decisión**:
  1. **Blindaje de Targets Táctiles Thumb-First (≥ 44×44px)**:
     - Erradicación de botones sub-dimensionados (< 44px) en toda la aplicación: botones de cierre (`SignalCreatorSheet`, `PlanCreatorSheet`, `TacticalPactSheet`, `ChatMediaViewerModal`), controles de prueba de sonido (`HostCardModal`), adición de banderas (`ProfileDossierSection`), presets de filtros y botones de acción rápida.
     - Implementación estricta de áreas de contacto de 44×44px mínimo en modales, drawers y vistas de interacción para uso ergonómico con una sola mano.
  2. **Erradicación Total de Bordes Blancos Residuales (Modern Stealth Luxury)**:
     - Eliminación de trazos duros `border-white/*` en modales (`PlacesGrid`, `SignalCreatorSheet`, `SignalRadialMenu`, `PlanCreatorSheet`, `AppModeModal`), skeletons (`ProfileGridSkeleton`), botones de beta lab (`BetaFeedbackFab`, `BetaDiagnosticsModal`, `TestEnvironmentMenuSection`) e interruptores (`BrutalistSwitch`).
     - Reemplazo por elevación tonal pura (`bg-white/[0.04]` / `bg-[#0D0D12]`), sombras profundas y micro-divisores ultra-sutiles `border-white/[0.04]`.
  3. **Verificación de los 5 Estados Obligatorios & Accesibilidad WCAG AA**:
     - Validación de estados *Default, Hover, Active, Focus-Visible* y *Disabled* en primitivas y componentes de usuario.
     - 0 errores en `npm run typecheck`, 0 errores en `npm run lint` y 106 suites con 675/675 tests en verde.
- **Motivación**: Cumplir rigurosamente con la Fase 2 del protocolo de mantenimiento y garantizar que la experiencia táctil sea fluida, accesible y visualmente coherente con los principios Modern Stealth Luxury.

### [ADR-151] · [2026-10-23 17:35] Rediseño Estratégico desde Primeros Principios & Depuración de la Cabecera (FEAT-227)
- **Decisión**:
  1. **Aprobación del Plan Maestro de Rediseño 2026**: Aprobación formal por parte del usuario del plan de simplificación arquitectónica desde primeros principios (`auditoria_ux_ui_rediseño_vessel_2026.md`) inspirado en Telegram, Uber y Spotify.
  2. **Sincronización Normativa en Reglas de Negocio**: Actualizada la Sección 14 de `REGLAS_DE_NEGOCIO.md` para consagrar definitivamente la barra ergonómica de 4 nodos Thumb-First (`[CIUDAD, EL ORBE, HILOS, MI PERFIL]`) y desenterrar la gestión completa de perfil en la vista canónica de `/account`.
  3. **Depuración Quirúrgica de la Cabecera (`BrutalistHeader`)**:
     - Eliminación de la carga de sheets duplicados (`PhotosSheet`, `SafetySheet`, `LogisticsSheet`) en la cabecera, redirigiendo la edición integral de perfil a la ruta `/account` mediante transiciones de vista fluidas (`safeStartViewTransition`).
     - Alivio del DOM y de la memoria del cliente, preservando en el menú táctico de usuario únicamente los accesos operativos rápidos (Audio Sub-Bass, Pase QR, Verificación 3D, Unlimited, Auth, Beta Tester Lab y switch de estados corporales).
- **Motivación**: Erradicar la sobrecarga cognitiva y la duplicación de flujos de configuración entre la cabecera y el cuarto nodo de la barra inferior, logrando una arquitectura limpia, ergonómica y de carga instantánea.

### [ADR-152] · [2026-10-23 17:42] Unificación de Radar, Marea Viva y Gravitación de Señales Vivas (Fase 3 - FEAT-228)
- **Decisión**:
  1. **Consolidación del Canvas Continuo de la Ciudad en `/radar`**:
     - Fusión integral de La Marea Viva en la cabecera de la grilla de perfiles (`ProfileGrid.tsx`) a través de `TideStoriesCarousel.tsx`. El usuario explora perfiles y señales activas en un único lienzo continuo sin vistas fragmentadas.
     - Al interactuar con cualquier historia del carrusel, se despliega de forma inmediata la hoja táctica inferior `ProfileBentoQuickPeek`, permitiendo ver fotos, compatibilidad y abrir chat sin desorientar ni cambiar de página.
  2. **Gravitación de Señales Vivas en el Algoritmo de Visibilidad (`getPriorityTier`)**:
     - Modificado el motor de ordenamiento y jerarquía táctica de la grilla para que perfiles con señal activa en La Marea (`activeSignalsMap`) asciendan inmediatamente en el orden visual de la ciudad (Tier 2 o Tier 5 si es miembro), materializando el axioma de VESSEL: *Disponibilidad Energética sobre Distancia Geométrica*.
- **Motivación**: Eliminar la dicotomía confusa entre Grilla y Marea a pantalla completa, entregando un flujo de descubrimiento orgánico y veloz como Instagram Stories / BeReal.

### [ADR-153] · [2026-10-23 17:44] Consolidación Ergonómica de Mi Perfil en Bento Hub Canónico (Fase 4 - FEAT-229)
- **Decisión**:
  1. **Concentración Canónica de la Cuenta en `/account` (`ProtocolView.tsx`)**:
     - Consolidación del Bento Hub modular de 5 tarjetas tácticas con acceso en 1 tap a sus respectivos sheets (`PhotosSheet`, `VibePhysicalSheet`, `LogisticsSheet`, `KinksSheet`, `SafetySheet`), eliminando menús paralelos en el header.
     - Integración de la barra de disponibilidad rápida: conmutador instantáneo "¿LUGAR HOY?" (*Pongo Casa* vs *Voy Yo*) y activación de intenciones inmediatas en un solo toque sin ingresar a formularios densos.
  2. **Refinamiento Modern Stealth Luxury 100% Borderless**:
     - Erradicación de bordes residuales en botones de QR, preview y audio bio en `ProtocolView.tsx`, reemplazándolos por elevación tonal pura, micro-contrastes y sombras suaves `shadow-violet-soft`.
- **Motivación**: Brindar un centro de control de identidad y acuerdos ergonómico, unificado y sin fricción cognitiva.

### [ADR-154] · [2026-10-23 17:50] Coordinación Táctica de Encuentro en 1-Tap desde Chat (Fase 5 - FEAT-230)
- **Decisión**:
  1. **Conexión Directa del Action Hub de Chat con el Pacto Táctico**:
     - Vinculación del evento `onOpenActionHub` en `DarkroomChatModal.tsx` con el método canónico de apertura del Pacto: `openPactSheet(profileId, profile.codename)`.
     - Exposición inmediata del botón táctico de acción `+` en `ChatInputBar.tsx`, permitiendo disparar el flujo de encuentro en un solo toque desde el dock de mensajería sin recurrir a menús secundarios.
  2. **Coordinación Inmediata de Encuentros (Modelo Uber / Cero Ghosting)**:
     - Apertura del `TacticalPactSheet` directamente en el contexto de la conversación activa con selección de rol, PIN de seguridad anti-triangulación, coordenadas protegidas y condiciones sanitarias/preventivas acordadas.
  3. **Blindaje de Calidad & Ergonomía Thumb-First**:
     - Cobertura de pruebas unitarias en `ChatInputBar.test.tsx` verificando el disparo correcto del Action Hub.
     - 0 errores de TypeScript (`npm run typecheck`) y 106 suites con 676/676 pruebas en verde en Vitest.
- **Motivación**: Transformar la mensajería de VESSEL de un simple chat pasivo a un canal táctico y resolutivo de acuerdos claros, erradicando el ghosting y acelerando la concreción real y segura.

### [ADR-155] · [2026-10-23 17:55] Lanzamiento Mayor v2.10.0: Culminación del Rediseño Estratégico 2026 & Puerta de Calidad Final (Fase 6 - FEAT-231)
- **Decisión**:
  1. **Promoción de Versión Mayor a `v2.10.0`**:
     - Consagración del despliegue oficial de la versión `v2.10.0` en `systemVersion.ts` y registro en `SYSTEM_CHANGELOG`.
     - Sincronización automática de Service Worker (`public/sw.js` con identificador único byte-diff `v2.10.0-20261023-2055`) y `package.json` mediante `npm run version:sync`.
  2. **Puerta de Calidad Estricta (Quality Gate)**:
     - 0 errores en verificación estricta de tipos de TypeScript (`npm run typecheck`).
     - 106 suites de pruebas y 676/676 tests en verde (100% passing) en Vitest.
  3. **Invariante de Purga de Caché en Clientes**:
     - Garantía de que cualquier usuario que abra la app o reanude desde el background reciba la versión actualizada sin persistencia de scripts obsoletos en CacheStorage.
- **Motivación**: Sellar la ejecución completa de las 6 fases del plan de simplificación arquitectónica de VESSEL cumpliendo todas las invariantes de calidad y despliegue del sistema.

### [ADR-156] · [2026-10-24 02:20] Estandarización Universal del Sistema de Diseño: Obsidian Stealth Craft (FEAT-232)
- **Decisión**:
  1. **Consagración de Opción A (Obsidian Stealth Craft) como Sistema de Diseño Normativo**:
     - Eliminación total de bordes wireframe residuales (`border-white/*`, `border-neutral-*`) reemplazándolos por profundidad tonal pura de 5 niveles de Obsidian (`obsidian-deep: #040406`, `obsidian: #060608`, `obsidian-surface: #0D0D12`, `obsidian-card: #14141C`, `obsidian-hover: #1C1C26`).
     - Tipografía natural `Sentence-case` para lectura fluida, reservando `JetBrains Mono` con tracking espaciado exclusivamente para telemetría, contadores, estados de batería y tokens de seguridad/PIN.
     - Radio de bordes estandarizado a tres niveles: `rounded-[14px]` (controles y botones), `rounded-[20px]` (tarjetas e inputs tácticos) y `rounded-t-[28px]` (drawers y hojas tácticas).
  2. **Actualización y Expansión de la Biblioteca de Primitivas (`src/components/ui/`)**:
     - Refactorización de todos los componentes atómicos (`BrutalistButton`, `BrutalistInput`, `BrutalistSelect`, `BrutalistModal`, `FilterPill`, `TacticalAvatar`, etc.) bajo los tokens canónicos.
     - Creación de nuevas primitivas estándar: `StealthCard`, `StealthChoiceChip` y `StealthDrawer`.
     - Soporte polimórfico en `BrutalistButton` para tamaños estándar (`xs`, `sm`, `md`, `default`, `lg`, `compact`, `icon`).
  3. **Migración Universal en Vistas de la App**:
     - Estandarización en ProtocolView (`/account`), SendMediaModal, DarkroomChatModal, PactsAndAgendaView, TacticalPactSheet, TideFeedView (`/radar`), DateDiaryView, LoverDossierModal, UserManagementTab (`/admin`) y AuthModal (`/auth`).
  4. **Puerta de Calidad**:
     - 0 errores en `npm run typecheck` y 100% de la suite de pruebas unitarias/integración en verde (107 suites, 688 tests pasando).
- **Motivación**: Erradicar inconsistencias visuales y componentes ad-hoc, ofreciendo una experiencia táctil, sigilosa y de lujo moderno inspirada en Linear, Uber Black y Spotify adaptada a los 20 arquetipos de VESSEL.

### [ADR-157] · [2026-10-24 04:30] Culminación de Estandarización Universal Obsidian Stealth Craft (FEAT-235)
- **Decisión**:
  1. **Cierre de Estandarización de 5 Lotes (Batches 1 a 5)**:
     - **Batch 1 (Identidad, Perfil & Auth)**: 14 componentes migrados a primitivas canónicas.
     - **Batch 2 (Diario & Salud)**: 12 componentes estandarizados hacia Obsidian Stealth Craft.
     - **Batch 3 (Chat, Hilos & Pactos)**: 13 componentes de mensajería táctica con targets táctiles >=44px.
     - **Batch 4 (Descubrimiento & Radar)**: 9 componentes migrados a elevación tonal y hairline borders.
     - **Batch 5 (Consola de Administración & Infraestructura)**: 11 componentes migrados (AdminHeader, AdminNav, AdminAuthGuard, AuditLogsTab, BetaManagementTab, DashboardOverviewTab, StaffManagementTab, ModerationTab, MembershipsTab, KinksManagementTab, HotspotsManagementTab, SystemVersionTab y UserManagementTab), eliminando el 100% de botones HTML crudos y reemplazando bordes wireframe por hairline `border-white/[0.04]`.
  2. **Defensa Acústica en Primitivas**:
     - Incorporado encadenamiento opcional defensivo (`audioEngine.playPulse?.()`, etc.) en `BrutalistButton.tsx` para garantizar que la UI permanezca resiliente e inmune ante entornos de prueba o mocks parciales.
  3. **Validación Exhaustiva**:
     - Verificación estricta de tipos de TypeScript (`npm run typecheck`): 0 errores.
     - Ejecución de la suite completa en Vitest: 107 archivos de test y 688/688 pruebas en verde (100% passing).
- **Motivación**: Garantizar coherencia estética y arquitectónica militar en cada rincón de la aplicación VESSEL, consolidando un software de calidad artesanal digno de producción.

### [ADR-158] · [2026-10-28 14:45] Erradicación Total del "Modo Prueba" & Unificación Arquitectónica en Firestore Real-Time (FEAT-236)
- **Decisión**:
  1. **Unificación Total del Runtime & Cero Bifurcaciones**:
     - Erradicación definitiva de la bifurcación condicional (`appMode === "test"` vs `"real"`) que mantenía dos aplicaciones paralelas en el cliente.
     - Unificación de almacenamiento local en `localStorageSync.ts`, eliminando los prefijos `test_` y `real_`.
  2. **Motor de Demostración en Base de Datos (Seed Engine - `seedService.ts`)**:
     - Los perfiles de prueba ya no se cargan estáticamente en la memoria del cliente; ahora se siembran y purgan de forma atómica directamente en Firestore (`vessel_profiles`), marcados con `{ isDemo: true }`.
     - Controles de "Sembrar Demos" y "Purgar Demos" expuestos en la consola de Admin (`/admin` ➔ "Usuarios" y "Versión & Despliegues").
  3. **Depuración de UI, Modales y Bypasses de Seguridad**:
     - Eliminación de `AppModeModal.tsx`.
     - Depuración de `BetaVipGateScreen.tsx`, retirando accesos directos de Sandbox y llamadas a `setAppMode("test")`.
     - Erradicación del bypass de $0 en `UnlimitedPaywallModal.tsx`; todas las suscripciones procesan su flujo de checkout y recibo digital.
     - Consolidación del guardián `AdminAuthGuard.tsx` con autenticación y telemetría de Firestore.
  4. **Alineación de Suites de Pruebas & Calidad**:
     - Migración de fixtures en pruebas unitarias e integradas para operar sobre el entorno unificado.
     - Cobertura completa de `seedService.test.ts`.
     - 0 errores en `npm run typecheck`, 0 advertencias/errores en `npm run lint` y 107 suites (691/691 tests) en verde (100% passing) en Vitest.
- **Motivación**: Garantizar una arquitectura limpia, robusta y con una sola fuente de verdad, erradicando código duplicado y asegurando que la experiencia en desarrollo, testing y producción use la misma infraestructura.

### [ADR-159] · [2026-10-28 17:15] Arquitectura Zero-Modal Integral: Navegación de 5 Nodos, Subrutas Nativas Next.js 16 y Cabecera Stealth 48px (v2.11.0)
- **Decisión**:
  1. **Navegación de 5 Nodos Thumb-First (`BrutalistNav.tsx`)**: Estructuración del dock flotante suspendido en 5 destinos canónicos: `[Radar (/radar), Hilos (/chat), Noche (/nightlife), Agenda (/diary), Perfil (/account)]`.
  2. **Subrutas Dinámicas de Alta Frecuencia**: Creación de `/radar/[id]` para el dossier de perfil a pantalla completa y `/chat/[id]` para el Darkroom conversacional nativo.
  3. **Centro Táctico de Filtros**: Pantalla completa dedicada en `/radar/filters`, eliminando sheets sobrecargados.
  4. **Centro de Identidad**: Subrutas `/account/photos`, `/account/vibe`, `/account/kinks`, `/account/logistics`, `/account/security`, `/account/settings`, `/account/qr`.
  5. **Salud y Cuidado**: Subruta nativa `/safety` para reducción de daños y salud preventiva.
- **Motivación**: Eliminar el context trap de modales apilados en navegadores móviles y aprovechar el historial nativo del navegador con View Transitions.

### [ADR-160] · [2026-10-28 17:55] Simplicidad Absoluta, Poda de Features Obsoletas y Consolidación Zero-Modal (v2.12.0)
- **Decisión**:
  1. **Poda de Features Obsoletas**: Erradicación completa de `EcoDailyModal`, `MorningReflectionModal`, `SignalRadialMenu`, `ProfileBentoQuickPeek` y carruseles de stories tipo red social genérica en el Radar.
  2. **Redirección de Rutas Duplicadas**: Redirección automática de `/pulses` hacia `/chat`.
  3. **Desmontaje Masivo de ModalHost**: Erradicación de sub-hosts para Chat, Radar, Salud, Ajustes, QR, Noche Viva, Eco y Círculo.
- **Motivación**: Aligerar el bundle inicial, eliminar deuda técnica acumulada de prototipos antiguos y evitar confusión cognitiva en el usuario.

### [ADR-161] · [2026-10-28 21:25] Enviar ECO con Telemetría en Radar & Erradicación Definitiva del 100% de Modales Secundarias (v2.13.0)
- **Decisión**:
  1. **Barra de Telemetría ECO en Radar**: Reintegración de la emisión y telemetría de presencia efímera directamente en `ProfileGrid.tsx` mediante el botón táctico `Enviar ECO` / `● ECO (Xm)` con cuenta regresiva en vivo y ruta dedicada `/radar/echo`.
  2. **Filtros 1-Tap**: Carrusel táctico con píldoras de 1 toque (`⚡ Pinta ya`, `🏠 Pone casa`, `✨ Morbos mutuos`, `⭐ Favoritos`, `🛡️ Verificados`).
  3. **Subrutas Nativas Transaccionales**:
     - Chat: `/chat/[id]/pact` (Pacto táctico) y `/chat/[id]/boundaries` (Límites personales).
     - Logística: `/radar/en-route` y `/chat/[id]/en-route` (En camino), y `/radar/travel` (Modo viajero).
     - Lugares: `/radar/places/new` (Alta de hotspots).
     - Identidad: `/account/verify` (Verificación biométrica), `/auth` (Acceso) y `/onboarding/intent`.
     - Agenda: `/diary/exposure` (Calculadora ITS), `/diary/backup` (Cifrado AES-256) y `/diary/wrapped` (Resumen anual).
- **Motivación**: Completar la migración hacia una arquitectura 100% basada en páginas nativas de Next.js 16 App Router con soporte de deep-linking e inmunidad ante scroll-traps en iOS y Android.

### [ADR-162] · [2026-10-29 21:15] Adopción Normativa de High-End Dark Glassmorphism (Liquid Obsidian Glass & Ultra-Luxe UX)
- **Decisión**:
  1. **Definición del Sistema de Diseño Oficial**: Consolidación definitiva de **High-End Dark Glassmorphism (Liquid Obsidian Glass & Stealth Luxury)** en [`DESIGN.md`](file:///Users/ojitos/Documents/vessel%20app/DESIGN.md) y todas las reglas del sistema.
  2. **Materialidad de Vidrio Oscuro de Lujo**: Láminas de cristal de zafiro azabache ahumado (`bg-[#060608]/90`, `bg-[#0D0D12]/80`, `bg-[#14141C]/75`) con difracción óptica calibrada (`backdrop-blur-2xl` a `3xl`).
  3. **Micro-Reflejos Especulares (Specular Highlights)**: Sustitución de bordes de alambre toscos por anillos milimétricos de refracción (`ring-1 ring-white/[0.08]` o `border-white/[0.06]`) que hacen que la aplicación se vea y se sienta costosa, táctil y de manufactura artesanal.
  4. **Sensación Visual y Háptica Ultra-Costosa**: Elevación flotante profunda (`shadow-[0_20px_60px_rgba(0,0,0,0.95)]`), acentos cinemáticos ultravioleta y retroalimentación háptica SubBass analógica (45-80Hz).
  5. **Aceleración por Hardware Obligatoria**: Uso mandatorio de `transform-gpu` y contención de capas para sostener 120 FPS fluidos sin drenar batería.
- **Motivación**: Dotar a VESSEL de una identidad visual inconfundible de lujo oscuro, distanciándose del software genérico barato y logrando un acabado digno de marcas de altísima gama (Apple VisionOS, Leica, Bang & Olufsen).

### [ADR-163] · [2026-10-30 01:30] Arquitectura Óptica Apple Liquid Glass v4.0, Jerarquía Material de 3 Capas, Concentricidad Matemática y Plan Maestro de Upgrade de Biblioteca UI
- **Decisión**:
  1. **Armonización Normativa con Apple Liquid Glass HIG**: Actualización de [`DESIGN.md`](file:///Users/ojitos/Documents/vessel%20app/DESIGN.md), [`.agents/rules/antigravity_global_rules.md`](file:///Users/ojitos/Documents/vessel%20app/.agents/rules/antigravity_global_rules.md) y [`docs/contexto/convenciones.md`](file:///Users/ojitos/Documents/vessel%20app/docs/contexto/convenciones.md) para eliminar contradicciones heredadas entre el antiguo modo plano sin bordes y el nuevo sistema óptico de cristal oscuro.
  2. **Jerarquía Material de 3 Capas**:
     - *Capa 0 (Lienzo OLED `#040406`/`#060608` & Fotografía)*: Contraste puro sin neblina.
     - *Capa 1 (Smoked Obsidian Satin)*: Tarjetas de contenido y pozos de formulario con bisel especular cenital sutil (`inset 0 1px 0 rgba(255,255,255,0.07)`) sin apilar `backdrop-blur` redundante.
     - *Capa 2 (Liquid Obsidian Lensing)*: Reservada a navegación flotante (`BrutalistHeader`, `BrutalistNav`), HUDs, lentes segmentadas deslizantes, píldoras flotantes y hojas/modales (`68%`–`78%` opacidad + `backdrop-filter: blur(24px–32px) saturate(180%)` + cáustica especular direccional cenital).
  3. **Concentricidad Matemática (`r_inner = r_outer - padding`) & Cero Emojis Estructurales**: Estandarización de radios anidados concéntricos, geometría de cápsulas táctiles (`≥44×44px` reales sin colisión de `hitSlop`), sustitución de emojis estructurales por iconografía vectorial `lucide-react` y degradación adaptativa para `prefers-reduced-transparency` y `BatteryStateEngine` crítico (`≤15%`).
- **Motivación**: Resolver la brecha entre la especificación teórica de glassmorphism y la implementación actual (donde 18 de las 20 primitivas permanecían opacas y planas, y el dock al 95% de opacidad anulaba la refracción), estableciendo la hoja de ruta integral para elevar la UX/UI de toda la aplicación a nivel flagship.


### [ADR-164] · [2026-10-31 18:35] Transformación Integral Apple Liquid Glass & Liquid Morph v5.0 con Apariencia Dual (Oscuro por Defecto + Claro Opción A + Aislamiento Cinema)
- **Decisión**:
  1. **Skill Normativa y Diseño v5.0**: Creación de `.agents/skills/apple-liquid-glass/SKILL.md` (traducción completa de las APIs de iOS 26 SwiftUI/UIKit/WidgetKit a React 19 + Tailwind CSS v4 + Framer Motion 13 + filtros ópticos SVG) y evolución de `DESIGN.md` a **v5.0**.
  2. **Motor Óptico de Apariencia Dual (`dark` default | `light` | `system`) + Excepción Cinema (`Opción A`)**:
     - Persistencia en `AppSettings.glassAppearance` (`"dark"` predeterminado) con script inline Zero-FOUC en `src/app/layout.tsx`, sincronización con `<meta name="color-scheme">` y transición suave con `safeStartViewTransition` desde `/account/settings` (`AppSettingsSection.tsx`).
     - Adaptación completa de todas las superficies `Operate`, `Read` y `Persuade` (`Radar`, `Hilos/Chat` incluyendo `/chat/[id]`, `Noche`, `Agenda`, `Perfil`, `Ajustes`, `Seguridad`, `Upgrade`, `Admin`, menús y hojas) entre cristal obsidiana (`#060608`) y cristal alabastro perlado (`#F2F4F8` + tinta grafito `#0F111A`).
     - Aislamiento `data-cinema-surface="true"` (`color-scheme: only dark`) en visores multimedia/cámara fullscreen (`ChatMediaViewerModal`, `AlbumDetailModal`, `LivenessVerificationModal`, `VesselWrappedModal`) y HUDs superpuestos directamente sobre fotografía (`ProfileCard`, `ProfileGlanceHero`, `EventDetailModal`, `ChatProfileDrawer`).
  3. **Expansión de Biblioteca UI a 28 Primitivas & Física Liquid Morph**:
     - Incorporación de 7 nuevas primitivas oficiales: `LiquidGlassFilters`, `GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`, `LiquidGlassDropdown` (reemplazando `<select>` nativos), `LiquidGlassPopoverMenu` y `ScrollEdgeGlassMask` (reemplazando scrims negros opacos `from-[#040406]`).
     - Actualización integral de las 21 primitivas existentes con tracking especular `.interactive()` (`--glass-px`, `--glass-py`), variante `glass-prominent`, eliminación de colisiones opacas (`bg-obsidian-surface/90` sobre `liquid-glass-sheet`) y soporte Dual-Theme WCAG 2.2 AA.
- **Motivación**: Replicar al máximo la física material y cinética del lenguaje Liquid Glass de Apple (iOS 26) en toda la plataforma web de VESSEL, ofreciendo tanto la atmósfera nocturna característica por defecto como una experiencia diurna luminosa de altísima legibilidad sin sacrificar contraste fotográfico ni rendimiento a 120 FPS.

### [ADR-165] · [2026-10-31 23:20] Rollout Completo Módulos 1-4 Apple Liquid Glass & Liquid Morph v5.1: Erradicación Universal de Bordes de Alambre y Lanzamiento v2.16.0
- **Decisión**:
  1. **Rollout Transversal por Módulos**:
     - *Módulo 1 (Shell & Radar)*: Agrupación en `<GlassEffectContainer namespace="radar-toolbar">` con `<LiquidMorphTransition>` en "Enviar ECO" y "Filtros". Limpieza de wireframes en carruseles y banners hacia `satin-surface-card border-0`.
     - *Módulo 2 (Chat & Hilos)*: Agrupación del cluster de adjuntos/audio/cámara con `<GlassEffectUnion unionId="chat-media-cluster">`, burbujas en `liquid-glass-prominent` (salientes) y `satin-surface-card border-0` (entrantes), reemplazo de bordes opacos por `border-glass-rim`.
     - *Módulo 3 (Noche & Agenda)*: Fusión molecular en RSVP/Check-in con `<GlassEffectUnion>`, filtros de planes espontáneos con `<GlassEffectContainer>`, y elevación de héroes de citas y bento KPIs.
     - *Módulo 4 (Perfil, Admin, Pulses, Auth, Account)*: Fusión molecular en header actions y body state switcher de `MyProfileBentoHub.tsx`, erradicación universal de `bg-obsidian-surface` y wireframes en los 11 paneles administrativos en favor de `satin-surface-card border-0`, `satin-well-input` y `LiquidGlassDropdown`.
  2. **Erradicación Universal de Wireframe Borders**: Erradicación del 100% de los bordes toscos de alambre `border-white/[0.04]` y `border-white/25` en todas las pantallas operativas, sustituyéndolos por profundidad tonal pura, biseles cenitales de 1 capa y `border-glass-rim` adaptativo.
  3. **Release y Sincronización v2.16.0**: Bump mayor a `v2.16.0` con sincronización de Service Worker (`public/sw.js`), `package.json`, purga forzada de caché y validación de 748 tests pasando en verde (100%).
- **Motivación**: Culminar la transformación estética y sensorial de VESSEL llevando la experiencia de usuario a la cima del arte de Apple iOS 26 Liquid Glass en todas las pantallas y flujos del producto sin dejar componentes heredados.

### [ADR-166] · [2026-11-02 00:15] Poda Quirúrgica de Código Muerto, Activación de Voice Vibe en ModalHost y Erradicación de Código Fantasma
- **Decisión**:
  1. **Poda de 19 Componentes y Archivos Huérfanos (~214 KB)**: Eliminación física de archivos en desuso generados en transiciones de sprint previas:
     - Radar: `TideFeedView.tsx`, `TideStoriesCarousel.tsx`, `SignalOrb.tsx`, `EcoCardInline.tsx`.
     - Chat: `PactsAndAgendaView.tsx`, `ChatProfileDrawer.tsx`, `PermanentCircleView.tsx`, `PulsesHorizontalRail.tsx`.
     - Perfil & Logística: `MyProfileBentoHub.tsx`, `HostCardModal.tsx`.
     - Noche, Beta & Mocks: `EventDetailModal.tsx`, `ContextPresetSelector.tsx`, `TestEnvironmentMenuSection.tsx`, `BetaFeedbackFab.tsx`, `PulsesListSkeleton.tsx`, `useModalBackHandler.ts`, `mockDiaryEntries.ts`, `mockMyTestimonials.ts`, `/pulses/page.tsx`.
  2. **Activación de Componentes Valiosos**:
     - `VoiceVibeRecorderModal.tsx`: Montado en `ModalHost` bajo `LogisticsModalHost`, conectándolo de forma real con el disparador de grabación de `ProtocolView`.
     - `CityPulseHeatMap.tsx`: Conectado a la pestaña "Mapa de calor" en `NightlifeView.tsx`.
  3. **Saneamiento de Contextos de Dominio y Tipos**: Purgados métodos y flags zombi en `LogisticsContext` (`isHostCardModalOpen`, etc.) y modelos descartados en `src/types/vessel.ts` (`CompatibilitySummary`, `StyledAvatar`, `SafetyBeaconState`, `AppDisguiseMode`, `AppDisguiseConfig`, `VaultAuditLog`, `HostAmbientVibeInfo`, `WingmanPair`) y `src/types/admin.ts`.
  4. **Eliminación de Dependencia Huérfana**: Retiro de `clsx` de `package.json` por uso universal de `twMerge` y template literals nativos.
- **Motivación**: Cumplir con la Fase 1 del protocolo de mantenimiento periódico y el criterio Ponytail: erradicar deuda técnica invisible, reducir la superficie de ataque y asegurar que no existan componentes ni estados zombi sin propósito operativo en el árbol.

### [ADR-167] · [2026-11-29 18:17] Rediseño Integral VESSEL v6.0: Editorial Warmth (Lino & Terciopelo) + Clean iOS 26 Sans-Serif & Identidad Vectorial
- **Decisión**:
  1. **Desbloqueo Real de Apariencia Dual (`light` | `dark` | `system`)**: Habilitación completa del motor adaptativo en `SettingsContext.tsx` y `layout.tsx` (Zero-FOUC) con `"system"` como valor predeterminado, selector de 1 toque en `BrutalistHeader.tsx` y selector de 3 vías (`Claro`, `Oscuro`, `Auto`) en `AppSettingsSection.tsx`.
  2. **Paleta Editorial Warmth v6.0**:
     - **Modo Claro (`light`)**: Lino cálido `#FAF7F2`, superficies blancas `#FFFFFF`, tinta Espresso `#181512`, acento Terracota `#E05A47` (`--vessel-accent-ink: #B83B2A`), Salvia `#2E7D5B` y Ámbar Cobre `#C47424`.
     - **Modo Oscuro (`dark`)**: Terciopelo Espresso `#161311`, tarjetas Cacao `#241F1C`, tinta Marfil `#F5F0EA` (cero halación ocular), acento Coral Ámbar `#EC6B56`.
     - **Aislamiento Cinema**: Re-calibrado a Cacao profundo `#120F0E` en `data-cinema-surface="true"`.
  3. **Disciplina Tipográfica 100% Clean Sans-Serif (Opción 4)**: Unificación en SF Pro / Inter con `tabular-nums` para métricas, edades y distancias; eliminación de `font-mono uppercase` en controles, tarjetas y cabeceras.
  4. **Nueva Marca Vectorial & Desasfixia de `ProfileCard`**: Reemplazo del antiguo PNG neón rojo por logotipo/isotipo vectorial SVG minimalista (`VesselLogo.tsx` y `public/icon.svg`); limpieza de scanlines, fondos de puntos violeta y botones pesados sobre fotos en `ProfileCard.tsx` (sustituidos por fila inferior compacta con acciones circulares de 1-tap con hit-slop de 44px).
- **Motivación**: Erradicar la percepción oscura, fría y anticuada de la estética Cyberpunk/Web3 previa, habilitar un uso discreto de día en vía pública/trabajo (Ignacio, Martín, Claudio, Gonzalo) y aportar calidez humana sin perder el refinamiento nocturno (Mateo, Santi, Lucas, Maxi).

### [ADR-168] · [2026-11-29 23:45] Simplificación Integral en 3 Olas: Foco Core (Radar + Mutual Kinks + Chat + Pacto), Salud Sexual Store-Safe y Feature Flags Admin (Noche Viva & Modo Dúo)
- **Decisión**:
  1. **Store Safety & Posicionamiento (`/safety`)**: Eliminar cualquier referencia, timer o tracker de drogas/sobredosis/hidratación de `SafetyContext` y `/safety`, preservando exclusivamente prevención sexual (`Doxy-PEP 72h`, `PrEP 90d`, aviso anónimo de exposición ETS) y teléfonos oficiales (`107` / `0800-222-3444`) accesibles desde una tarjeta discreta en `/account/security`.
  2. **Feature Flags Dinámicos por Defecto en `false`**: Delegar la visibilidad de `Noche Viva` (`nocheVivaEnabled`) y `Modo Dúo` (`duoModeEnabled`) a `SystemFeatureFlags` en `systemControlService.ts` + `SettingsContext`, reduciendo la barra de navegación inicial a 4 nodos (`Radar`, `Hilos`, `Agenda`, `Perfil`) hasta contar con densidad barrial real o activar la campaña desde `/admin`.
  3. **Agenda Simple en reemplazo del CRM Sexual (`/diary`)**: Sustituir dossiers individuales, Vault de amantes, Backup JSON y métricas complejas por una agenda liviana de 2 pestañas (`Próximos` + `Historial`) con calificación 1–5 estrellas, estado de repetición y nota privada colapsable.
  4. **Convergencia Core en Olas 1–2**: Unificar disponibilidad entre el Orbe/Señal y `BodyState`, simplificar `ProfileDetailModal` a scroll único priorizando `Mutual Kinks`, compactar `TacticalPactSheet` a 3 pasos, y depurar controles redundantes en cabecera, ajustes, filtros y menú táctico de chat.
- **Motivación**: Eliminar la sobrecarga cognitiva detectada en la auditoría de producto, evitar el riesgo de rechazo en App Store / Play Store y concentrar la experiencia en el núcleo diferenciador de VESSEL.

### [ADR-169] · [2026-11-30 00:08] Cierre Post-Auditoría: Radio Gratuito 10 km, Presencia Única, ModalHost Mínimo y Soft-Block de 3 Acciones
- **Decisión**:
  1. **Radio Libre de 10 km (`10000` m)**: Aumentar el umbral de distancia gratuita de 1 km a 10 km en código, copies UI, `adminService.ts` y `REGLAS_DE_NEGOCIO.md` para evitar fricción de lanzamiento en ciudades/barrios fuera de hiper-densidad céntrica.
  2. **Presencia Única en `src/lib/presence/availability.ts`**: Centralizar la lectura de disponibilidad inmediata (`Signal now_30m` + `onTheClock`) y sincronizar ambos flags + `myBodyState` al emitir o apagar señal en `SignalCreatorSheet.tsx`.
  3. **ModalHost Estricto de 4 Overlays**: Remover los 7 modales duplicados con subrutas (`IdentityVerificationModal`, `GenderInterestOnboardingModal`, `TravelModeModal`, `EnRouteTrackerModal`, `SignalCreatorSheet`, `TacticalPactSheet`, `CreateDiaryEntryModal`) y enrutar callers por App Router + `safeStartViewTransition`.
  4. **Límites 3-Tap**: Reemplazar la matriz de permisos personalizada en `BoundaryManagerModal.tsx` por 3 acciones de 1 toque (*Silenciar*, *Despedirse con buena onda*, *Bloquear*).
- **Motivación**: Reducir drásticamente el código duplicado, mejorar la retención temprana de nuevos usuarios con el radio de 10 km y cumplir la ergonomía mobile ≥44px con Apariencia Dual uniforme.

### [ADR-170] · [2026-11-30 00:40] Arquitectura Desktop Full-Width (Left Rail + Master-Detail Chat Split-View), Consolidación de Cuenta y Poda Store-Safe
- **Decisión**:
  1. **Desktop Full-Width Adaptativo (`max-w-[2200px]`) y Left Floating Rail**: Expandir el shell compartido (`AppShell`, `BrutalistHeader`, `SubrouteGlassHeader`) de anchos estrechos hacia un lienzo fluido de hasta `2200px`, transformando `BrutalistNav` en una barra lateral izquierda flotante en `lg:+` (`w-[84px]` / `xl:w-[208px]`) mientras mantiene el Dock inferior táctil en `<1024px`, con grilla de `ProfileGrid` de 2 a 6 columnas (`2xl:grid-cols-6`).
  2. **Master-Detail Split-View en `/chat` (`DesktopChatSplitShell`)**: Detectar `min-width: 1024px` sin FOUC ni hidratación rota para renderizar en escritorio una vista dividida de 2 paneles (`lg:`) o 3 paneles (`2xl:`, con tarjeta lateral del contacto, pacto activo y coincidencias mutuas), manteniendo sala/lista a pantalla completa en mobile.
  3. **Consolidación de Cuenta (`/account/vibe` + `/account/logistics` → "Mi Ficha & Lugar")**: Unificar `BioTab` + `LogisticsTab` en una vista de 2 columnas en escritorio bajo `/account/vibe`, redirigir `/account/logistics` con `router.replace("/account/vibe")` y reducir el hub de `ProtocolView` a 5 tarjetas Bento con tarjeta identitaria sticky en desktop.
  4. **Poda Store-Safe Final & Limpieza de Contextos Zombi**: Eliminar `SubstanceAtmosphereSelector`, `SubstanceAtmosphereBadge`, el bloque "Atmósfera y consumo" de `LogisticsTab`, los contextos/rutas zombi `ResonanceContext`, `CircleContext` y `/api/resonance/calculate`, y los componentes/modales huérfanos del viejo CRM de diario, testimonios y notas privadas, además de reforzar hit targets ≥44px y contención mobile `320px–430px`.
- **Motivación**: Aprovechar por completo las pantallas de escritorio sin desarmar la estética Liquid Glass ni romper la ergonomía Thumb-First en teléfonos compactos (320px), eliminando superficie muerta y cualquier rastro residual riesgoso para revisión en tiendas.

### [ADR-171] · [2026-11-30 01:15] Rediseño Integral Admin Full-Width (5 Fases) y Alias Privado en Tarjetas de Radar
- **Decisión**:
  1. **Poda de Coherencia Admin**: Eliminar Feature Flags muertos (`orbNavigationEnabled`, `ecoDailyPromptEnabled`, `desireResonanceEnabled`), alertas fantasma Duress/SOS en UI Admin, DevTools de cliente en `AdminHeader`, buscador de 6 ítems y KPI duplicado en `AdminNav`, y mock logs en modo `real` en `adminService.ts`.
  2. **Reconversión de `BetaManagementTab` a Invitaciones VIP reales**: Reemplazar la bandeja huérfana de bug reports por creación, listado (`DataTable`), copia 1-tap y revocación/activación en Firestore (`toggleVipInviteCodeStatus`).
  3. **Full-Width `max-w-[2200px]` + 100% UI Library + Apariencia Dual**: Incorporar `AdminPageHeader` y `FeatureFlagCard` en `src/components/ui/`, reemplazar modales caseros y `window.confirm()` por `<ConfirmDialog>`, toasts ad-hoc por `useToast()`, bloques legales en `<DisclosurePanel>` colapsado, y toggle de tema Claro/Oscuro en `AdminHeader`. Reordenar prioridades (Morbos antes que Lugares; Invitaciones VIP antes que Membresías).
  4. **Alias Privado en Radar (`ProfileCard`)**: Mostrar el apodo privado (`customAlias`) como título principal y el codename público en pequeño entre paréntesis `(CODENAME)`.
- **Motivación**: Alinear el panel administrativo con el alcance real del producto en VESSEL, volverlo legible tanto en Modo Claro como en Modo Oscuro en monitores amplios y personalizar la lectura rápida del Radar sin delatar notas privadas.

### [ADR-172] · [2026-11-30 22:50] Migración Integral de Next.js 16 a React 19 + Vite 8 + React Router v7 + Vercel Functions
- **Decisión**:
  1. **Runtime Frontend React 19 + Vite 8 + React Router v7**: Desinstalar `next`, `eslint-config-next` y `@tailwindcss/postcss`, adoptando `vite` + `@vitejs/plugin-react` + `@tailwindcss/vite` y `react-router` (`src/router.tsx`) sobre `index.html` + `src/main.tsx` + `src/App.tsx`, con `GlobalErrorBoundary` y `lazyComponent` (`React.lazy` + `<Suspense>`).
  2. **Adaptadores de Plataforma & Primitiva de Imágenes**: Centralizar la navegación en `src/lib/navigation/router.tsx`, variables de entorno en `src/lib/env.ts` (`VITE_*` con compatibilidad hacia `NEXT_PUBLIC_*` vía `envPrefix`), y reemplazar `next/image` por la primitiva común `<ResponsiveImage>` en `src/components/ui/ResponsiveImage.tsx`.
  3. **Vercel Functions Estándar en `/api/` & Configuración `vercel.json`**: Migrar `/api/admin/verify-passcode`, `/api/admin/session` y `/api/system/version` a Web Fetch API (`Request`/`Response`) bajo `/api/`, con middleware local dev integrado en `vite.config.mts`, headers de seguridad/caché y `rewrites` SPA en `vercel.json`, más caché de chunks `/assets/` en `public/sw.js`.
  4. **ESLint 9 con `@babel/eslint-parser` para TypeScript 7.0**: Reemplazar `typescript-eslint` (incompatible con TS 7.0) por `@babel/eslint-parser` + `@babel/preset-typescript` + `@babel/preset-react` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`, delegando el chequeo de tipos a `tsc --noEmit`.
- **Motivación**: La app operaba ~95% como SPA cliente pura sobre Firebase, Web Audio, Web Workers e IndexedDB. Pasar a Vite elimina los fallos de hidratación SSR y corrupción de `.next/`, reduce el build de producción a ~350ms con HMR instantáneo y mantiene el mismo hosting y Vercel Functions sin cambiar de plataforma.
- **Descartado**: Mantener Next.js solo por 3 API routes o reescribir el backend a Firebase Cloud Functions separadas.
