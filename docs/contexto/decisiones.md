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

## ⚡ Decisiones Activas del Sprint Actual (Noviembre–Diciembre 2026)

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
