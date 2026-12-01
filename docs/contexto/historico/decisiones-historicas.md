# Registro de Decisiones de Arquitectura y Diseño (ADR)

Historial cronológico estricto de las decisiones técnicas y de producto adoptadas en el ecosistema **VESSEL**.

> [!IMPORTANT]
> **Regla de Guarda Estructural**: Si un requerimiento o ajuste implica un cambio importante (arquitectura, paleta semántica, cambio de framework o borrado de archivos), se DEBE solicitar autorización explícita al usuario antes de ejecutarlo y registrarlo en este documento.

---

## 📅 Registro Cronológico de Decisiones

### [ADR-001] · [2026-08-23 14:14] Arquitectura Base y Posicionamiento de Marca
- **Decisión**: Estética berlinesa brutalista de lujo con Next.js 15, Tailwind CSS y Web Audio API para simulación sonora sub-bass (45-80Hz).
- **Motivación**: Crear una experiencia sensorial, táctil e íntima radicalmente distinta de las apps masivas.

### [ADR-002] · [2026-08-23 14:19] Estrategia Cross-Platform
- **Decisión**: Prototipado inicial web responsive optimizado para PWA en Next.js 15, con arquitectura adaptable a Expo Universal (React Native).
- **Motivación**: Máxima velocidad de iteración con base de código compartible hacia tiendas móviles.

### [ADR-003] · [2026-08-23 14:29] Optimización de Skills
- **Decisión**: Depuración del catálogo de habilidades del agente a 459 herramientas clave, descartando 1.476 paquetes redundantes.
- **Motivación**: Optimización del presupuesto de tokens y velocidad de respuesta.

### [ADR-004] · [2026-08-23 14:35] Motor de Síntesis Sub-Bass y Estados Corporales
- **Decisión**: Implementación de estados reactivos (`open`, `occupied`, `dormant`) con modulación acústica Web Audio API y microinteracciones *Hold-to-Fill*.
- **Motivación**: Comunicación no verbal instantánea y feedback háptico.

### [ADR-005] · [2026-08-23 15:13] Rediseño UI Dark Luxury Editorial
- **Decisión**: Refinamiento hacia tarjetas de alto contraste en formato editorial 3:4/4:5 con tipografía suiza y diseño centrado en el usuario.
- **Motivación**: Elevar la percepción de exclusividad y sensualidad de la interfaz.

### [ADR-006] · [2026-08-23 15:28] Identidad Ampliada (𝕏, Edad, Yo Soy, Movilidad, VIH)
- **Decisión**: Integración de handle de 𝕏, visibilidad de edad, rol, movilidad y estado serológico VIH/PrEP en el perfil.
- **Motivación**: Transparencia y salud preventiva comunitaria.

### [ADR-007] · [2026-08-23 15:39] Cuotas de Álbumes en Plan Gratuito
- **Decisión**: Restricción estricta de 1 galería pública y 1 bóveda privada para cuentas gratuitas vía `UserAlbumManager`.
- **Motivación**: Modelo de sostenibilidad y valor de suscripción Premium.

### [ADR-008] · [2026-08-23 15:52] Verificación de Identidad y Avatares Estilizados
- **Decisión**: Protocolo Anti-Bot con OAuth cruzado y opción de avatares artísticos para proteger la privacidad facial pública.
- **Motivación**: Eliminar perfiles falsos sin obligar a exponer el rostro al público general.

### [ADR-009] · [2026-08-23 16:11] Testimonios con Doble Consentimiento
- **Decisión**: Solo perfiles con encuentro validado físicamente (Geofencing <50m o PIN) pueden dejar testimonios, moderados por el receptor.
- **Motivación**: Erradicar el acoso y garantizar reseñas verídicas.

### [ADR-010] · [2026-08-23 16:17] Diario de Citas (Date Diary) y Calendario
- **Decisión**: Bitácora personal 100% privada con evaluación de química, satisfacción y recordatorios preventivos de PrEP (cada 90 días).
- **Motivación**: Reflexión íntima, autocuidado y salud sexual.

### [ADR-011] · [2026-08-23 16:34] Indexación Google S2 y Motor de Ahorro de Batería
- **Decisión**: Discretización espacial en celdas de ~152m (Google S2 / Geohash 7) y `BatteryStateEngine` de 4 modos dinámicos.
- **Motivación**: Escudo anti-triangulación y optimización del consumo de batería.

### [ADR-012] · [2026-08-23 16:49] Modo Anti-Ghost y Cultura del Respeto
- **Decisión**: Respuestas amables de salida en 1 tap, cálculo de `RespectScore` (0-100%) y boost de visibilidad (+35%).
- **Motivación**: Fomentar interacciones éticas y erradicar el ghosteo.

### [ADR-013] · [2026-08-23 17:05] Desconexión Gradual (Soft-Block Architecture)
- **Decisión**: Sustitución del bloqueo binario por 4 protocolos flexibles (Pausa, Cierre Amable, Shadow Stealth, Cortafuegos).
- **Motivación**: Gestión asertiva de límites sin fricción hostil.

### [ADR-014] · [2026-08-23 19:28] Integración del Imagotipo Oficial Definitivo
- **Decisión**: Imagotipo 'Vessel' Neon Red con silueta anatómica carnal en la 'V' aplicado en toda la app y favicon PWA.
- **Motivación**: Identidad de marca unificada y memorable.

### [ADR-015] · [2026-08-23 19:38] Blindaje de Marca y Optimización Mobile
- **Decisión**: Erradicación de selectores de logo secundarios, uso de PNG transparentes y sincronización de padding inferior `pb-28` en `BrutalistNav`.
- **Motivación**: Consistencia visual sin artefactos gráficos.

### [ADR-016] · [2026-08-23 20:00] Arquitectura i18n y Configuración Global
- **Decisión**: Soporte nativo para Español Rioplatense (`es`) e Inglés (`en`), sistema métrico/imperial y Cloud Sync E2E.
- **Motivación**: Expansión internacional y adaptabilidad del usuario.

### [ADR-017] · [2026-08-23 21:03] Desacoplamiento de App Settings al Logo Oficial
- **Decisión**: Traslado de la configuración global a `AppSettingsModal` activado pulsando el Logo superior, purificando `ProtocolView` para el perfil.
- **Motivación**: Separación clara entre atributos de identidad y ajustes de sistema.

### [ADR-018] · [2026-08-27 13:05] Foto Obligatoria y Modo Niebla (Fog Mode)
- **Decisión**: Subida obligatoria de fotografía de perfil con opción de Modo Niebla (`blur: 6-7px` en cards/modal y `3-4px` en radar/chat) para privacidad facial suave.
- **Motivación**: Perfiles reales con protección visual voluntaria que preserva silueta y presencia.

### [ADR-019] · [2026-08-27 13:17] Usuario Activo en Primera Posición de la Matriz "Cerca"
- **Decisión**: Posicionamiento del usuario autenticado como la primera tarjeta (Card #1) en la vista "Cerca" (`grid`), con distintivo `⭐ TÚ`, borde resplandeciente ámbar y previsualización de su propio Modo Niebla.
- **Motivación**: Verificación inmediata de visibilidad, distancia y estado propio en la cuadrícula de contactos.

### [ADR-020] · [2026-08-27 13:24] Auditoría y Poda Inteligente de Habilidades (.agents/skills)
- **Decisión**: Poda del catálogo masivo importado (>1.980 skills) a un conjunto seleccionado de 106 habilidades de élite hiper-especializadas en el stack (Next.js 15, React 19, Tailwind, Web Audio, Mobile/HIG, Testing/TDD, Seguridad/Privacy-by-Design y Psicología de Producto).
- **Motivación**: Reducción drástica del ruido de contexto (>94%), optimización de tokens y aceleración de respuesta del agente.

### [ADR-021] · [2026-08-27 13:30] Auditoría Integral de Coherencia y Activación Automática de SDD & Engram
- **Decisión**: Verificación de coherencia absoluta en todo el sistema (modelos de tipos, reglas de negocio, sincronización entre `.agents/rules/` y `docs/contexto/`, tokens de diseño, i18n y Web Audio), formalizando la activación automática e incondicional del flujo SDD (Spec-Driven Development) y el protocolo de memoria persistente Engram (`mem_save`, `mem_context`, `mem_session_summary`) ante cada solicitud de usuario.
- **Motivación**: Blindar la integridad arquitectónica del producto y garantizar continuidad de contexto y rigor ingenieril en todas las interacciones futuras.

### [ADR-022] · [2026-08-27 13:38] Carga Universal de Fotos/Videos y Membresía VESSEL UNLIMITED
- **Decisión**: Implementación de soporte nativo de subida de fotos y videos desde cualquier dispositivo (celular/cámara y notebook/drag-and-drop), extensión de `AlbumPhoto` y `PrivateVaultItem` con `mediaType`, reproducción y temporizador efímero para videos. Formalización de la membresía oficial de pago **`VESSEL UNLIMITED`** con el lema *"Álbumes, bóvedas y señales ilimitadas."*, multi-bóvedas temáticas ilimitadas y llaves granulares, manteniendo la versión gratuita en 1 álbum público y 1 bóveda privada.
- **Motivación**: Flexibilidad de captura multimedia desde móviles y PCs, monetización transparente y propuesta de valor de alta conversión respetando la privacidad radical y experiencia sensorial de VESSEL.

### [ADR-023] · [2026-08-27 13:45] Capa de Persistencia Reactiva Cloud Firestore y Firebase Storage
- **Decisión**: Integración del SDK oficial de Firebase v11 con Cloud Firestore en modo nativo (`FIRESTORE_NATIVE`), persistencia offline multi-pestaña en `IndexedDB` (`persistentLocalCache`), autenticación anónima inmediata sin fricción y servicios desacoplados (`profileService`, `albumService`, `matrixService`, `chatService`). Los datos de salud del `Date Diary` se mantienen con persistencia local-first respetando la Regla de Negocio #7.
- **Motivación**: Reactividad instantánea en tiempo real (`onSnapshot`) para radar y darkroom chat, funcionamiento fluido sin conexión a internet y velocidad máxima de despliegue sin mantener servidores dedicados.

### [ADR-024] · [2026-08-29 22:25] Layout 100% Responsivo y Eliminación del Mock Frame Simulator
- **Decisión**: Eliminación del contenedor simulador `MobileFrame` (header con selector Mobile/Desktop, barra 9:41 y marco artificial) para renderizar la aplicación web de forma 100% nativa y responsiva (`max-w-4xl mx-auto`, columnas adaptativas `grid-cols-3` a `grid-cols-5`, navegación fija sincronizada).
- **Motivación**: Brindar la experiencia de usuario real de producción tanto en navegadores móviles (PWA) como en pantallas de tablet y escritorio, permitiendo que la UI responda fluidamente al viewport real sin marcos de prueba.

### [ADR-025] · [2026-08-29 22:46] Formalización de las 14 Bases de UX/UI, Arquetipos y Arquitectura
- **Decisión**: Consolidación y documentación exhaustiva de las 14 dimensiones de diseño de producto y frontend:
  1. Identidad: VESSEL (*El cuerpo como contenedor/receptáculo diseñado para ser llenado y habitado*).
  2. Arquetipos de usuario: Alex (Pasivo enfocado en rol claro), Marcus (Activo viajero en baja luz con CTAs grandes) y Liam (Kink/privacidad radical).
  3. Lenguaje natural estricto erradicando jerga técnica (`Cerca`, `Radar`, `Mensajes`, `Diario`, `Perfil`).
  4. Flujo SPA de 5 vistas en contenedor responsivo (`max-w-4xl`).
  5. Leyes de Gestalt (Proximidad, Semejanza, Scrim de Cierre) y datos de muestra representativos (6 perfiles).
  6. Relación esfuerzo-beneficio optimizada con selectores de 1 tap, feedback sub-bass (45-80Hz) y autoguardado híbrido.
  7. Paleta Dark Luxury con contraste WCAG AAA (`rawAmber` 9.8:1, `bloodNeon` 4.8:1, `emerald-400` 9.2:1).
  8. Tipografía suiza modular y badges monospace (`text-[9px]`).
  9. Operabilidad móvil al alcance del pulgar con touch targets de mínimo 44×44px.
  10. 5 estados obligatorios en todo componente UI (*Default, Hover, Active, Focus, Disabled*).
  11. Framework: Next.js 15.1.7 + React 19 + TypeScript 5.7+ + Tailwind CSS v3.4 + Web Audio API.
  12. Fronteras técnicas: cero librerías genéricas, cero telemetría externa, Date Diary 100% confidencial.
  13. Definition of Done (DoD) con justificación Why/How, verificación de tipos y sincronización con Engram.
  14. Gotchas prevenidos: hidratación segura de `localStorage` post-SSR en `useEffect`, safe-areas móviles y contraste garantizado sobre fotografías.
- **Motivación**: Alinear la ingeniería frontend con la investigación UX/UI y el prototipo de Figma para un desarrollo ágil y con calidad de producción.

### [ADR-026] · [2026-08-29 22:53] Importación de la Biblioteca de Habilidades Agentic Awesome Skills
- **Decisión**: Descarga e instalación de la biblioteca de habilidades `agentic-awesome-skills` dentro de `.agents/skills/`.
- **Motivación**: Dotar al agente del catálogo completo para posterior selección y filtrado.

### [ADR-027] · [2026-08-29 22:55] Auditoría y Poda Inteligente Contextual de Habilidades (.agents/skills)
- **Decisión**: Poda selectiva de 1.852 habilidades superfluas/incompatibles, conservando exactamente **152 habilidades de élite** organizadas en 7 ejes estratégicos alineados con el stack y reglas de VESSEL:
  1. *Frontend, UI Brutalista & Tailwind CSS* (`industrial-brutalist-ui`, `tailwind-design-system`, `high-end-visual-design`, `ui-*`, `anti-ui-slop`, `unslop`).
  2. *Accesibilidad Web & WCAG AA* (`ui-a11y`, `accesslint-*`, `screen-reader-testing`, `wcag-audit-patterns`).
  3. *Next.js 15, React 19 & TypeScript* (`nextjs-*`, `react-*`, `typescript-*`, `web-performance-optimization`).
  4. *Testing, TDD & Calidad* (`vitest-skill`, `playwright-skill`, `webapp-testing`, `tdd-*`, `clean-code*`).
  5. *Spec-Driven Development (SDD) & Arquitectura* (`spec-driven-development`, `senior-architect`, `agent-squad`, `diary`).
  6. *Privacidad Radical & Ciberseguridad* (`privacy-by-design`, `privacy-mask`, `security-audit`, `cred-omega`).
  7. *Psicología de Producto & Conversión* (`copywriting-psychologist`, `loss-aversion-designer`, `emotional-arc-designer`, `uxui-principles`).
### [ADR-028] · [2026-08-29 23:03] Refinamiento de Badges en ProfileCard y Estándar Impecable UI/UX Mobile/Desktop
- **Decisión**: Reestructuración del encabezado de insignias en `ProfileCard.tsx` pasando de un doble posicionamiento absoluto colisionante (`top-2` y `top-8`) a un contenedor único `flex-col gap-1.5` con micro-insignias compactas y flujo natural. Incorporación de soporte para iOS safe-area insets (`env(safe-area-inset-bottom)`) y botones con touch-target de mínimo 48px en `BrutalistNav.tsx`. Registro del mandato permanente de calidad UX/UI en Engram.
- **Motivación**: Eliminar solapamientos visuales de insignias (distancia vs hosting/energía) y truncamiento excesivo en pantallas angostas o vistas de 4 a 5 columnas en desktop, garantizando un acabado estético de lujo berlines sin fricción en mobile y desktop.

### [ADR-029] · [2026-08-29 23:09] Sistema de Transmisión de Interés Dinámico y Semántico por Rol
- **Decisión**: Creación del catálogo `src/data/roleActionCatalog.ts` para personalizar el icono y el texto de acción de interés según el rol del perfil objetivo:
  - **Pasivo / Receptivo (`Bottom`, `Vers Bottom`)**: Icono `🍑` (Durazno), acción *"Mandar Deseo Receptivo"*, confirmación *"Deseo enviado 🍑"*.
  - **Activo / Dominante (`Top`, `Vers Top`)**: Icono `🍆` (Berenjena), acción *"Mandar Pulso Activo"*, confirmación *"Pulso enviado 🍆"*.
  - **Versátil (`Versatile`)**: Icono `⚡` (Chispa / Rayo), acción *"Mandar Chispa Versátil"*, confirmación *"Chispa enviada ⚡"*.
  - **Side (`Side`)**: Icono `🫦` (Labios), acción *"Mandar Caricia Sensual"*, confirmación *"Caricia enviada 🫦"*.
  - **Enfoque Oral (`Oral Focus`)**: Icono `👅` (Lengua), acción *"Mandar Provocación Oral"*, confirmación *"Provocación enviada 👅"*.
  - **Dominante (`Dominant`)**: Icono `⛓️` (Cadenas), acción *"Mandar Señal de Dominio"*, confirmación *"Dominio enviado ⛓️"*.
  - **Sumiso (`Submissive`)**: Icono `🧎` (Rendición), acción *"Ofrecer Sumisión / Ofrenda"*, confirmación *"Ofrenda enviada 🧎"*.
  Integrado en `ProfileCard.tsx` (botón circular con glow reactivo), `FillMeter.tsx` (micro-interacción *Hold-to-Fill* con progresión y emoji dinámico), `ProfileDetailModal.tsx` y `RadarSweep.tsx`.
- **Motivación**: Aumentar la inmersión carnal y la expresividad del lenguaje corporal no verbal, permitiendo a los usuarios comunicar su intención exacta con un solo toque y una identidad visual adaptada a cada rol.

### [ADR-030] · [2026-08-29 23:19] Rediseño Minimalista Photo-First de ProfileCard
- **Decisión**: Rediseño integral de la tarjeta de perfil en `ProfileCard.tsx` para otorgar protagonismo absoluto a la fotografía del usuario:
  - **Eliminación de Sobre-Información**: Se erradicaron las filas intermedias de chips pesados (`TENGO SITIO`, `🔥 Fogoso`, `🌿 Suave`) y la línea inferior de bio/taglines extensos (`"The body is..."`, datos de género).
  - **Encabezado Flotante Ultraligero**: Fila única y no invasiva con píldora de distancia/estado corporal a la izquierda (`🟢 ~150m` o `⭐ TÚ`) y micro-iconos traslúcidos a la derecha (`🌫️`, `👻`, `✓`, `🔒`, `🔊`).
  - **Pie de Tarjeta Limpio**: Exclusivamente `Nombre + Edad` con badge de verificación, `Rol` en tono ámbar y el botón circular interactivo de reacción por rol (`🍑`, `🍆`, `⚡`, `🫦`, `👅`, `⛓️`, `🧎`).
  - Todo el detalle profundo (energías deseadas, fetiches, bio, testimonios y opciones avanzadas) se concentra en el modal de detalle (`ProfileDetailModal.tsx`).
- **Motivación**: Respuesta al requerimiento del usuario de evitar la sobrecarga visual e invasión sobre la foto en la cuadrícula principal, logrando una estética limpia, cinematográfica y moderna.

### [ADR-031] · [2026-08-30 00:26] Refinamiento de Tarjetas: Supresión de Distancia, Nombre Completo y Cápsula Inferior
- **Decisión**: Cuatro ajustes de precisión visual en `ProfileCard.tsx`:
  1. **Supresión de Distancia en la Tarjeta**: Se eliminó la píldora de distancia de la grilla; la distancia se consulta exclusivamente al acceder al perfil (`ProfileDetailModal.tsx`).
  2. **Nombre Completo sin Truncamiento**: El codename se muestra de forma íntegra con ajuste de línea natural (`break-words`), eliminando puntos suspensivos (`...`).
  3. **Insignia de Verificación en la Cápsula**: El icono de verificación de identidad (`ShieldCheck`) se incorporó dentro de la cápsula de cristal translúcido.
  4. **Reubicación de la Cápsula**: La cápsula de micro-indicadores se trasladó a la base de la tarjeta, posicionándose inmediatamente a la derecha del rol del usuario (`Top`, `Bottom`, `Versatile`, etc.), dejando la parte superior de la fotografía 100% despejada.
- **Motivación**: Maximizar la pureza visual superior de la fotografía, mejorar el reconocimiento de identidad y unificar todos los metadatos funcionales en un bloque inferior compacto y elegante.

### [ADR-032] · [2026-08-30 01:25] Adaptación Integral a Español Rioplatense Gay (20-35 Años) & Consistencia Lingüística
- **Decisión**: Adaptación profunda de todo el ecosistema textual, estados, modales, opciones y perfiles de VESSEL al español rioplatense auténtico de la comunidad gay joven (20-35 años, Buenos Aires / Río de la Plata):
  1. **Estados Corporales**: `"Pinta algo ya"` (Open), `"En una"` (Occupied), `"En Sigilo"` (Dormant/Stealth).
  2. **Traducción y Mapeo Dinámico de Roles (`getRoleDisplayLabel`)**: `Activo`, `Pasivo`, `Versátil`, `Dominante`, `Sumiso`, `Enfoque Oral`, `Side`.
  3. **Reacciones de Transmisión Dinámica**:
     - Activo (`🍆`): *"Pintó Activar // Mandar Pulso"*
     - Pasivo (`🍑`): *"Tirar Onda Receptiva // Morbo"*
     - Versátil (`⚡`): *"Mandar Chispa // Lo que pinte"*
     - Side (`🫦`): *"Mandar Mimos & Calentura"*
     - Enfoque Oral (`👅`): *"Tentar con un Buen Pete"*
     - Dominante (`⛓️`): *"Marcar Territorio // Dominar"*
     - Sumiso (`🧎`): *"Ofrecerse // Entregar"*
  4. **Micro-Copy y Filtros**: Términos como *chongos, morbo, previa, al palo, clavar el visto, depto/lugar, sin vueltas, cerramos con onda*.
  5. **Protocolos Anti-Ghosting & Salidas Amables**: Mensajes rápidos respetuosos (*"Sos un fuego total, pero hoy no tengo chispa..."*, *"Che, sigo de largo por hoy..."*, *"Re linda vibra, pero hoy ando buscando otra cosa..."*).
  6. **Perfiles Mock & Localización Cultural**: Biografías contextualizadas con barrios auténticos (Palermo, Colegiales) y opciones de movilidad claras (*"Tengo depto / lugar"*, *"Me muevo / voy"*, *"En boliche / darkroom / cruising"*).
- **Motivación**: Cumplir con el mandato de autenticidad cultural y conexión emocional con el target demográfico principal de la aplicación, manteniendo tipado estricto en TypeScript y compatibilidad total con el modo inglés (`en`).

### [ADR-033] · [2026-08-30 13:55] Refinamiento de Estado Corporal: "De incógnito" en Reemplazo de "En Sigilo"
- **Decisión**: Se reemplaza la denominación del tercer estado de disponibilidad corporal (`dormant`) de *"En Sigilo"* por *"De incógnito"* en toda la aplicación (barra de estado, filtros dinámicos, ficha de perfil y traducciones).
- **Motivación**: *"En Sigilo"* resultaba un término técnico/medieval poco natural en el habla cotidiana argentina. *"De incógnito"* conecta de forma inmediata y coloquial con la intención del usuario de navegar de forma invisible en el radar sin emitir señal ni ser detectado.

### [ADR-034] · [2026-08-30 14:05] Resiliencia de Renderizado, Error Boundaries y Externalización de Firebase en Next.js 15
- **Decisión**:
  1. Incorporación de `src/app/error.tsx`, `src/app/global-error.tsx` y `src/app/not-found.tsx` con arquitectura brutalista y auto-recuperación ante excepciones runtime y rutas inválidas.
  2. Inclusión de `serverExternalPackages: ["firebase"]` en `next.config.ts` para evitar fallos 500 por empaquetado de chunks inexistentes (`./vendor-chunks/@firebase.js`) en SSR.
  3. Protocolo de verificación estática segura con `npx tsc --noEmit` y linters, evitando ejecutar `next build` en caliente sobre servidores `next dev` en ejecución.
- **Motivación**: Eliminar permanentemente los bloqueos por pantalla en blanco y errores 404 por desincronización de caché, asegurando disponibilidad continua y auto-reparación ante fallos del cliente.

### [ADR-035] · [2026-08-30 14:35] Sistema de Autenticación Real de Usuarios (Firebase Auth) y Prevención de Cuentas Múltiples (Anti-Sybil)
- **Decisión**:
  1. Implementación de autenticación multimodal real mediante Firebase Auth SDK: Google 1-Click OAuth (`GoogleAuthProvider`), Email & Contraseña con recuperación de clave (`sendPasswordResetEmail`), y Modo Invitado / Exploración Anónima con vinculación de cuentas permanente (`linkWithPopup`, `linkWithCredential`) sin pérdida de datos.
  2. Integración de servicio de deduplicación de identidad física y política de cuenta única (*One Face = One Receptacle*):
     - Unicidad determinista por teléfono mediante hash SHA-256 (`vessel_unique_identities/phone_{hash}`).
     - Deduplicación biométrica facial (comparación de embeddings vectoriales con umbral Euclidiano < 0.38) para impedir que un usuario baneado o con cuenta activa cree perfiles duplicados.
     - Huella digital de dispositivo (`deviceFingerprint`) y lista negra criptográfica permanente (`vessel_blacklist`).
  3. Modal brutalista de acceso (`AuthModal.tsx`), gestión reactiva de sesión en `VesselContext.tsx` y visualización de estado de cuenta en `AppSettingsSection.tsx`.
- **Motivación**: Convertir a VESSEL en una aplicación web real de producción garantizando la seguridad física e interpersonal de la comunidad mediante la erradicación de perfiles falsos, evasores de bloqueos y ataques Sybil, respetando la privacidad radical y el cifrado Zero-Knowledge.

### [ADR-036] · [2026-08-30 17:55] Elección de Vercel como Plataforma Oficial de Despliegue en Producción y Protocolo de Variables
- **Decisión**:
  1. Se establece oficialmente a **Vercel** como la plataforma de despliegue e infraestructura en la nube para VESSEL, descartando Netlify debido a la compatibilidad nativa de día cero de Vercel con Next.js 15 App Router y React 19 (sin adaptadores intermedios ni riesgos de desincronización de caché en Server Components).
  2. Se protocolizan las 6 variables de entorno de producción (`NEXT_PUBLIC_FIREBASE_*`) y el procedimiento de vinculación de dominios autorizados en Firebase Console (`verssel-3438d`).
- **Motivación**: Maximizar la estabilidad del runtime en producción, velocidad de entrega continua (CI/CD) y compatibilidad perfecta con el stack tecnológico de VESSEL.

### [ADR-037] · [2026-08-30 18:35] Elevación Impeccable de la Vista Radar (Operate + Experience)
- **Decisión**:
  1. **Cuadrante Táctico Brutalista:** Integración de marcas de azimut 360° (000° N, 090° E, 180° S, 270° W), retícula de coordenadas, anillos concéntricos escalables y haz de barrido cónico con persistencia de fósforo.
  2. **Escala y Zoom Dinámico (500m / 1.5km / 5.0km):** Selector de 3 rangos de proximidad con recalibración en tiempo real de distancias, etiquetas y posiciones de nodos.
  3. **Filtros Rápidos Horizontales:** Píldoras de filtrado instantáneo en la cabecera del Radar (*Todos, Disponibles, Con Sitio, Anti-Ghost, Intensidad 3-4*) en sincronización con el contexto global.
  4. **Nodos Táctiles de 44px (WCAG AAA):** Hitbox táctil ergonómico (mínimo 44×44px), halos pulsantes semánticos según estado corporal, indicador de Modo Niebla difuminado y algoritmo de dispersión espacial anticolisión.
  5. **Dock Inspector Flotante (Glassmorphism):** Ficha de contacto al alcance del pulgar con metadatos completos, transmisión de señal con sonido Sub-Bass analógico y accesos de 1-tap a Chat y Perfil Completo.
  6. **Control de Sonar Acústico y Empty State:** Toggle de sonido de radar en cabecera y estado vacío táctico con retícula de búsqueda y botón de restablecer filtros.
- **Motivación**: Cumplir con los estándares de Impeccable Design System unificando los modos de superficie *Operate* (velocidad de escaneo y control táctil) y *Experience* (inmersión visual y acústica Sub-Bass).

### [ADR-038] · [2026-08-30 18:45] Blindaje Permanente contra Corrupción de Caché en Caliente (`next dev` vs `next build`)
- **Decisión**:
  1. Se implementa el script oficial `"typecheck": "tsc --noEmit"` en `package.json` como el único comando autorizado para verificación de tipos e integridad estática durante el ciclo de desarrollo activo.
  2. Se establece una **Guarda Estructural Inviolable** en `.agents/rules/antigravity_rules.md`, `.agents/rules/antigravity_global_rules.md`, `GEMINI.md` y `docs/contexto/flujo-de-trabajo.md`: queda terminantemente prohibido ejecutar `next build` o `npm run build` en caliente mientras el servidor de desarrollo `next dev` esté activo.
  3. Protocolo de recuperación automatizado: en caso de colisión accidental, purga forzada de `.next/` (`rm -rf .next`) y reinicio de `npm run dev`.
- **Motivación**: Erradicar definitivamente la pérdida de estilos Tailwind (FOUC / pantalla blanca con HTML crudo) y la congelación de eventos React (bloqueo de navegación e interactividad) provocados por la eliminación de chunks de desarrollo al compilar producción en caliente.

### [ADR-039] · [2026-08-30 19:00] Elevación Impeccable de la Vista Mensajes & Darkroom Chat (Operate + Experience)
- **Decisión**:
  1. **Bandeja de Entrada con Filtros Segmentados:** Píldoras interactivas en cabecera (*Todos, Conversaciones, Señales, Con Sitio*) con recuento dinámico y estado vacío táctico con enlace directo al Radar.
  2. **Tarjetas de Conversación con Halos Semánticos:** Diferenciación visual de avatar según estado corporal (*Open / Occupied / Dormant*), badges de verificación ID y Anti-Ghost, rol y previsualización tipográfica enriquecida de señales efímeras, PINs y mensajes.
  3. **Riel Hero de Contactos con Sitio Inmediato:** Bento horizontal de acceso directo en 1 toque.
  4. **Chat Efímero con Cinta Táctica (44px touch targets):** Acceso instantáneo a Rendezvous PIN, Salidas amables Anti-Ghost, Diario de citas, Gestión de límites / Soft-Block y Validación de encuentros.
  5. **Sensorial & Sub-Bass Audio Engine:** Retroalimentación acústica analógica (45-80Hz) integrada para envío de mensajes (`playPulse`), cambios de modo efímero (`playStateSwitch`), confirmación de PIN (`playSuccess`) y destrucción de mensajes (`playError`).
  6. **Chips de Respuestas Relámpago (Lightning Replies):** Barra de respuestas rápidas de 1 toque (*"⚡ Dale de una"*, *"📍 Pasame PIN"*, *"🔥 Estoy cerca"*, *"🏠 ¿Tenés sitio?"*, *"🍺 ¿Pinta previa?"*, *"👀 ¿Qué buscás?"*).
  7. **Tarjetas Tácticas de Rendezvous PIN & Burn-on-View:** Visualización con cronómetro de 15 min, doble consentimiento y botón de autodestrucción inmediata.
- **Motivación**: Convertir la experiencia de chat en una herramienta táctica y sensorial de alta velocidad (modo *Operate*) con inmersión brutalista y privacidad radical (modo *Experience*).

### [ADR-040] · [2026-08-30 19:10] Sistema de Envío Multimedia & Compartición de Álbumes en Darkroom Chat
- **Decisión**:
  1. **Selector Multimedia Táctico (`SendMediaModal.tsx`):**
     - Pestaña de subida directa desde el dispositivo / cámara (fotos y videos) con previsualización en tiempo real.
     - Pestaña de selección de Álbumes de usuario (`userAlbums`), permitiendo compartir álbumes completos (*Públicos o Bóveda Privada*) o seleccionar fotos específicas.
  2. **Matriz de Privacidad y Permanencia:**
     - **Permanente:** Permanece visible en el hilo de conversación.
     - **1 Sola Vista (View-Once / Burn):** Se entrega protegido; al ser visualizado en pantalla completa corre un cronómetro regresivo de 15 segundos y se destruye permanentemente al cerrarse.
     - **Desenfocada (Privacy Blur):** Renderizado con desenfoque de privacidad y botón de toque para revelar.
     - **Expiración Temporal:** Se auto-elimina a los 5 min, 15 min o 24 horas.
  3. **Visor Cinematográfico a Pantalla Completa (`ChatMediaViewerModal.tsx`):** Lightbox inmersivo con soporte para fotos en alta definición, reproducción de video nativa, temporizador de autodestrucción y navegación en carrusel para álbumes compartidos.
  4. **Previsualización en la Lista de Conversaciones:** Indicadores específicos para álbumes compartidos, fotos efímeras de vista única y contenido multimedia en `DarkroomListView.tsx`.
- **Motivación**: Proporcionar control total sobre la privacidad y permanencia del contenido visual íntimo en las interacciones directas, integrando los álbumes existentes de la Bóveda Privada con la experiencia efímera del Darkroom.

### [ADR-041] · [2026-08-30 19:20] Modo de Retención de Chat Configurable (Efímero vs Permanente Guardado)
- **Decisión**:
  1. **Banner Táctico Interactivo en Cabecera de Chat:** Reemplazo del aviso estático por un selector táctil de 1 toque que permite alternar inmediatamente entre:
     - **`🔒 Canal Cifrado Efímero`:** Auto-purga de mensajes al finalizar la sesión.
     - **`💾 Canal Permanente (Historial Guardado)`:** Persistencia cifrada en `localStorage` (`STORAGE_KEYS.CHAT_MESSAGES`) disponible para todas las sesiones futuras.
  2. **Control Granular y Global:** Soporte para configuración por perfil (`perChatRetention`) y configuración global predeterminada en `AppSettings.chatRetentionMode`.
  3. **Acción Rápida de Limpieza / Purga:** Botón táctico de vaciado de historial en la cinta de acciones del chat (`Trash2`) con confirmación de seguridad.
  4. **Persistencia Reactiva e Hidratación Segura:** Guardado automático de mensajes en almacenamiento local (`STORAGE_KEYS.CHAT_MESSAGES`) e hidratación post-montaje sin desfases SSR.
- **Motivación**: Brindar a los usuarios la libertad de decidir qué conversaciones desean conservar para el futuro (chongos habituales, planes acordados) y cuáles mantener en privacidad efímera radical sin rastro.

### [ADR-042] · [2026-08-30 19:27] Rediseño Impeccable UI/UX de Selección & Envío Multimedia en Chat
- **Decisión**:
  1. **Conmutador Segmentado Táctil:** Selector de pestañas de vidrio oscuro (`bg-obsidian-deep/90 border border-white/10`) con resplandor ámbar (`shadow-amber-glow`) y retroalimentación acústica Sub-Bass.
  2. **Dropzone & Tarjetas de Muestra Refinadas:**
     - Dropzone de archivos con micro-badge táctico y acceso directo a cámara.
     - Presets de fotos de prueba rápida en relación de aspecto editorial 3:4 con viñeta cinematográfica y badges claros (`ESTUDIO`, `SILUETA`, `RAW`).
  3. **Matriz de Privacidad Cuatricromática:** Diferenciación semántica inmediata de los 4 modos (*Permanente: Esmeralda, 1 Sola Vista: Neón Sangre, Desenfocada: Púrpura Táctico, Expiración: Cian*).
  4. **Ergonomía Touch-First & Visor Inmersivo:** Touch targets de 44px mínimo, barra de pie sticky con CTA de alto contraste y visor lightbox cinematográfico con temporizador regresivo de autodestrucción.
- **Motivación**: Transformar el flujo de envío de fotos y álbumes íntimos en una experiencia táctil, fluida y con carácter *Brutalist Dark Luxury*.

### [ADR-043] · [2026-08-30 19:40] Rediseño Impeccable UI/UX de la Vista "Diario" (Date Diary)
- **Decisión**:
  1. **Cabecera & Conmutador Segmentado:** Cabecera con badge `[AES-256 VAULT]` y conmutador táctil con contadores reactivos en tiempo real (`Calendario`, `Cronología (N)`, `Estadísticas (★ N.N)`).
  2. **Calendario Táctil & Agenda Enriquecida (`SmartCalendarGrid.tsx`):**
     - Celdas de días con diseño de micro-tarjetas, bordes redondeados y tres indicadores semánticos (*Cita Programada: Neón Sangre pulsante, Encuentro Pasado: Ámbar, Salud/PrEP: Esmeralda*).
     - Tarjetas de agenda con avatar, rol de perfil, ubicación, métricas de satisfacción y notas cifradas con desenfoque de privacidad.
  3. **Cronología Editorial & Filtros Táctiles (`DiaryTimeline.tsx`):** Barra de búsqueda instantánea y filtros rápidos (*Todas*, *Concretadas*, *Agendadas*, *Top 5★*).
  4. **Bento Grid de Estadísticas & Salud (`DiaryInsights.tsx`):** Métricas destacadas en tipografía mono brutalista, barras de distribución y gestión de screening PrEP.
- **Motivación**: Convertir la bitácora personal en una herramienta de registro íntimo, privado, seguro y con la más alta calidad visual y de interacción sensorial.

### [ADR-044] · [2026-08-30 19:48] Rediseño Impeccable UI/UX de la Vista "Mi Perfil" (Protocolo & Identidad)
- **Decisión**:
  1. **Reorganización Modular en 4 Sub-Pestañas Naturales:**
     - `Ficha & Bio`: Edición ergonómica de datos corporales, identidad, vibes, deseos, intenciones y límites con botón flotante/sticky de guardado.
     - `Álbumes & Bóveda`: Gestión de galerías públicas y multi-bóvedas privadas con control de cuotas.
     - `Reputación & Seguridad`: Verificación de identidad digital, protocolo anti-ghost y moderación de testimonios.
     - `Límites & Niebla`: Gestión de desconexión gradual y telemetría de privacidad facial.
  2. **Hero Header Refinado:** Avatar cinematográfico con marco brutalista, estado en vivo de transmisión corporal (*Open Now / Stealth*), badges de verificación ZK y control táctil directo de Modo Niebla.
  3. **Eliminación de Redundancias:** Se removió la tarjeta duplicada de enlace al diario de citas, reduciendo la fricción y el scroll innecesario.
  4. **Ergonomía Sensorial & Acústica:** Touch targets de 44px+ y retroalimentación sonora Sub-Bass al conmutar sub-pestañas, alternar toggles y guardar modificaciones.
- **Motivación**: Erradicar el scroll monolítico desordenado de más de 3000px y proporcionar un centro de mando íntimo, intuitivo, elegante y coherente.

### [ADR-045] · [2026-08-30 20:08] Depuración y Optimización de Customizations (Skills y Reglas)
- **Decisión**:
  1. **Purga de 36 Skills Incompatibles y Redundantes:** Eliminación de skills para lenguajes ajenos (`go-testing`, `webapp-testing` en Python), herramientas externas irrelevantes (`docker-expert`, `varlock`, `cred-omega`, `spec-to-code-compliance`, `unslop`, `diary`, `secrets-management`, `vitest-skill`) y duplicados masivos de code review, debugging y diseño genérico.
  2. **Consolidación de Skills Esenciales:** Retención de 37 habilidades estratégicas altamente optimizadas para el stack Next.js 15, React 19, TypeScript, Tailwind, Brutalist Design y Web Audio API.
  3. **Unificación de Reglas Operativas:** Eliminación del archivo redundante `.agents/rules/antigravity_rules.md`, manteniendo como autoridad única `.agents/rules/antigravity_global_rules.md`.
- **Motivación**: Resolver el aviso crítico de *Customization token budget exceeded* (22.106 tokens / 110.5%), reduciendo el consumo a <55% del presupuesto para garantizar que ninguna habilidad sea truncada o excluida del contexto.

### [ADR-046] · [2026-08-30 20:18] Resolución Integral de Hallazgos de Auditoría Técnica & Optimización
- **Decisión**:
  1. **Blindaje de Reglas de Seguridad en Firestore (`firestore.rules`):**
     - Eliminación del wildcard permisivo global `match /{document=**}`.
     - Restricción estricta de chats (`vessel_chats/{chatId}`) y mensajes para lectura y escritura exclusiva de los participantes autenticados.
     - Protección de `vessel_profiles` para escritura exclusiva del propietario (`request.auth.uid == profileId`).
     - Aislamiento de identidades biométricas (`vessel_unique_identities`) para lectura privada exclusiva del usuario.
  2. **Deduplicación Biométrica Facial Indexada $O(1)$ con Locality-Sensitive Hashing (`identityDeduplicationService.ts`):**
     - Erradicación de la descarga masiva $O(N)$ de vectores de todos los usuarios al navegador (`getDocs`).
     - Implementación de buckets discretizados y hashes criptográficos deterministas (`generateBiometricBucketHashes`) para indexación directa y privada en Firestore.
  3. **Paridad Total de Internacionalización i18n (`translations.ts`):**
     - Incorporación de `chat.signalSentCount` en el diccionario en inglés (`TRANSLATIONS.en.chat`), alcanzando 100% de paridad estricta (375 claves idénticas entre `es` y `en`).
  4. **Corrección del Contador de No Leídos en Navegación (`BrutalistNav.tsx`, `DarkroomChatModal.tsx`, `types/vessel.ts`):**
     - Adición del campo `isRead` a `ChatMessage` y cálculo exclusivo de mensajes entrantes no leídos de terceros (`m.senderId !== "me" && !m.isRead`).
     - Activación automática de `markMessagesAsRead(profileId)` al abrir la conversación en el modal y renderizado de badges tácticos por fila en `DarkroomListView.tsx`.
  5. **Sincronización Bidireccional de Chat en Tiempo Real (`VesselContext.tsx`):**
     - Conexión activa de `subscribeToChatMessages` ante conversaciones abiertas.
     - Despacho optimista a la nube (`sendCloudMessage`, `burnCloudMessage`) integrado con persistencia local.
  6. **Resiliencia ante Límites de Cuota Local (`localStorageSync.ts`):**
     - Detección de `QuotaExceededError` con poda automática LRU de mensajes efímeros y quemados antiguos.

### [ADR-047] · [2026-08-30 20:55] Clarificación UX de Punto de Encuentro & Integración de Privacidad de Ubicación en Mi Perfil
- **Decisión**:
  1. **Clarificación Terminológica de "Rendezvous" a "Punto de Encuentro" / "PIN de Encuentro":**
     - Reemplazo del anglicismo/galicismo confuso "Rendezvous" en botones de tarjetas de perfil (`ProfileDetailModal.tsx`), mensajes de chat (`VesselContext.tsx`, `DarkroomChatModal.tsx`), gestión de testimonios (`PendingTestimonialsManager.tsx`, `WriteTestimonialModal.tsx`) e internacionalización (`translations.ts`).
     - Nueva redacción en español: *"Punto de Encuentro"* / *"PIN de Encuentro Seguro"*; en inglés: *"Meeting Point"* / *"Secure Meeting Point"*.
  2. **Eliminación del Chip de Batería/Celda Geoespacial de la Cabecera Principal (`BrutalistHeader.tsx`):**
     - Se retiró el botón con ícono de batería y celda Google S2 de la barra superior de la página de inicio para simplificar la interfaz principal.
  3. **Integración Dedicada en "Mi Perfil" con Lenguaje 100% Claro y Humano (`LocationPrivacySection.tsx`, `ProtocolView.tsx`):**
     - Creación de la sección *"Privacidad de Ubicación & Anti-Rastreo"* y *"GPS & Ahorro Inteligente de Batería"* dentro de la pestaña de Límites de Mi Perfil.
     - Erradicación de jerga matemática críptica (Google S2, curvas de Hilbert, Haversine) reemplazándola por explicaciones pedagógicas sobre cómo se protegen las coordenadas exactas redondeándolas en rangos seguros (<50m, ~150m, ~300m, ~1km) y cómo optimizar la batería con el modo Eco-Saver.
- **Motivación**: Maximizar la claridad y accesibilidad de la experiencia de usuario (UX), asegurando que todas las opciones de privacidad y consumo energético sean transparentes, comprensibles y estén ubicadas en la sección adecuada del perfil.

### [ADR-048] · [2026-09-01 13:55] Herramientas de Testing y Acceso Rápido de Autenticación Local
- **Decisión**:
  1. **Presets de Prueba de 1-Tap (`TEST_PERSONAS` en `AuthModal.tsx`):**
     - Incorporación de 3 arquetipos de prueba rápida (**Alex** `Top`, **Marcus** `Versatile`, **Liam** `Bottom`) con autocompletado y fallback de auto-registro transparente en Firebase Auth al primer clic.
  2. **Chip Táctico de Sesión en la Cabecera (`BrutalistHeader.tsx`):**
     - Indicador en vivo de estado de cuenta (**Invitado** en ámbar vs **Conectado** con email en esmeralda) con acceso directo en 1 toque para alternar cuentas, ingresar o vincular la sesión.
  3. **Paridad de Traducción i18n (`translations.ts`):**
     - Nuevas claves `header.guestSession`, `header.activeSession`, `header.authTooltip`, `auth.quickTestTitle` y `auth.quickTestSub` en español e inglés.
- **Motivación**: Permitir al equipo de desarrollo y producto probar e iterar con máxima velocidad todos los roles, flujos de autenticación, chat multi-usuario y límites de cuenta en el entorno de desarrollo local (`localhost:3001`).

### [ADR-049] · [2026-09-01 14:32] Edición y Actualización Reactiva del Nombre de Usuario / Codename
- **Decisión**:
  1. **Campo Dedicado en Ficha & Bio (`ProtocolView.tsx`):**
     - Incorporación del campo de edición de **Nombre de Usuario / Codename** como el primer elemento interactivo del formulario con botón de borrado rápido (`X`), formateo automático en mayúsculas y feedback visual en tiempo real.
  2. **Acceso Rápido desde el Hero Banner:**
     - Botón `✏️ Editar` junto al nombre principal en la vista de Mi Perfil para saltar de inmediato a la edición del alias.
  3. **Reactividad Inmediata en Tarjetas de la Matriz y Radar:**
     - Integración con el ciclo de vida `updateMyProfile` y `myFullProfile` en `VesselContext.tsx`, persistiendo el cambio en almacenamiento local y Cloud Firestore (`vessel_users`), actualizando instantáneamente la tarjeta `⭐ VOS / TÚ` en la vista Cerca (`ProfileGrid.tsx`) y en el Radar (`RadarSweep.tsx`).
- **Motivación**: Brindar control total y dinámico al usuario sobre su alias público e identidad visual en la grilla y el radar sin requerir reiniciar sesión ni pasar por formularios de registro externos.

### [ADR-050] · [2026-09-01 14:42] Edición Directa de Perfiles de Prueba y Presets de Testing
- **Decisión**:
  1. **Editor Inline en Hero Banner de Mi Perfil (`ProtocolView.tsx`):**
     - Al presionar `✏️ Editar` o hacer clic sobre el nombre, se activa instantáneamente un editor de texto en línea con foco automático, tecla `Enter` y botón `✓ Listo` para guardar en 1 toque.
  2. **Modal Brutalista de Edición de Perfiles de Prueba (`EditMockProfileModal.tsx` + `ProfileDetailModal.tsx`):**
     - Botón de edición `✏️` en el detalle de cualquier perfil para modificar Nombre / Codename, Rol, Edad, Lugar/Movilidad, Estado Corporal (`open`, `occupied`, `dormant`), Modo Niebla y Foto de perfil.
     - Persistencia reactiva con `updateProfile` en `STORAGE_KEYS.CUSTOM_PROFILES`.
  3. **Edición y Personalización de Presets de Autenticación (`AuthModal.tsx`):**
     - Botón `✏️` en cada preset rápido (Alex, Marcus, Liam) con editor inline para cambiar Nombre, Codename y Rol, guardando en `STORAGE_KEYS.TEST_PERSONAS` con opción de restaurar a valores originales.
- **Motivación**: Resolver la inercia visual al editar nombres y dotar al entorno de desarrollo local de control total sobre los perfiles simulados y presets de prueba.

### [ADR-051] · [2026-09-01 14:50] Gestión y Auto-Asignación de Foto de Portada / Avatar desde Álbumes
- **Decisión**:
  1. **Regla de Auto-Asignación Unitaria (`VesselContext.tsx`):**
     - Si el usuario cuenta con exactamente 1 foto en sus álbumes, esa foto se asigna automáticamente como su foto de portada (`avatarUrl`) sin requerir acción manual.
     - Si se elimina una foto y queda 1 sola, se reasigna automáticamente como la nueva portada.
  2. **Elección Manual de Portada en Álbumes (`AlbumDetailModal.tsx` & `UserAlbumManager.tsx`):**
     - Si existen 2 o más fotos, cada foto incluye el botón interactivo `⭐ Elegir como Portada` y la foto activa exhibe la insignia `⭐ PORTADA ACTUAL`.
     - Panel de gestión rápida en la cabecera de la sub-pestaña Álbumes para conmutar la portada en 1 toque.
  3. **Selector Rápido de Portada desde el Avatar Hero (`CoverPhotoSelectorModal.tsx` + `ProtocolView.tsx`):**
     - Al tocar el botón de la cámara o la foto de perfil en Mi Perfil, se abre un modal con carga de fotos desde dispositivo, galería de fotos existentes en sus álbumes y presets demostrativos.
- **Motivación**: Cumplir con la regla de negocio de portadas de usuario, facilitando la personalización visual de la tarjeta en la grilla y el radar desde los álbumes multimedia.

### [ADR-052] · [2026-09-02 14:15] Estandarización Universal del Término "Pulso" y Nueva Vista en la Barra Inferior (PulsesView)
- **Decisión**:
  1. **Estandarización Universal del Término a "Pulso" (`roleActionCatalog.ts` & `translations.ts`):**
     - Se unifica la acción de interacción rápida de 1-tap en todas las tarjetas de perfil y vistas bajo el término estándar **"Mandar Pulso"** (*"Send Pulse"*), estado **"Pulso enviado"** (*"Pulse sent"*) y tooltip **"Mandar pulso a {name}"**, eliminando la divergencia confusa previa donde variaba según el rol (*"onda receptiva"*, *"pintó activar"*, *"chispa"*, *"mimos"*, *"tentar"*, etc.).
     - Se preserva la rica iconografía visual diferenciada por rol (🍑, 🍆, ⚡, 🫦, 👅, ⛓️, 🧎) en el botón redondo inferior derecho.
  2. **Nueva Opción en la Barra Inferior (`BrutalistNav.tsx`):**
     - La barra de navegación pasa de 5 a 6 columnas: `[Cerca] [Radar] [Pulsos] [Mensajes] [Diario] [Mi Perfil]`.
     - Pestaña **"Pulsos"** identificada con el ícono bio-telemétrico `Activity` de Lucide y badge numérico pulsante para pulsos no leídos.
  3. **Nueva Vista Especializada (`PulsesView.tsx`):**
     - Sub-pestañas: **"Recibidos"** (lista de perfiles que te enviaron un pulso, distancia discretizada, tiempo relativo en jerga rioplatense, botón para devolver el pulso en 1-tap con sonido Sub-Bass 75Hz y botón para abrir chat directo) y **"Enviados"** (para auditar a quiénes les enviaste pulso y cuántos).
  4. **Modelo de Datos y Persistencia (`VesselContext.tsx`):**
     - Interfaces `ActiveNavView` y `ReceivedPulse` con persistencia en `localStorage` (`STORAGE_KEYS.RECEIVED_PULSES`), inicialización con datos simulados realistas y funciones `returnPulse`, `markPulsesAsRead` y `clearPulse`.
- **Motivación**: Brindar una experiencia clara, reconocible y predecible a los usuarios de apps de citas (equivalente a los *Taps* de Grindr o el *Flash* de The Blowers) adaptada al ADN acústico y brutalista de VESSEL.

### [ADR-053] · [2026-09-02 14:30] Optimización Integral de Rendimiento React, Code-Splitting Dinámico, Descubribilidad de Configuración y Refinamiento A11y
- **Decisión**:
  1. **Memoización del Proveedor de Contexto (`VesselContext.tsx`):**
     - Se encapsuló `filteredProfiles` y la totalidad del objeto `contextValue` en `useMemo`, eliminando la creación de referencias de objeto efímeras en cada ciclo de render.
     - Se previene la cascada de re-renderizado global que forzaba a recalcular las tarjetas de perfiles, radares y menús ante eventos periódicos de telemetría de batería o mutaciones locales.
     - Sincronización reactiva del atributo `html lang` en `document.documentElement` con `appSettings.language`.
  2. **Code-Splitting Dinámico de Vistas y Modales (`page.tsx`):**
     - Migración de vistas secundarias (`RadarSweep`, `PulsesView`, `DarkroomListView`, `ProtocolView`, `DateDiaryView`) y modales pesados (`ProfileDetailModal`, `DarkroomChatModal`, `IdentityVerificationModal`, `AuthModal`, `CreateDiaryEntryModal`, `GeoBatteryModal`, `AppSettingsModal`) a `next/dynamic` con `{ ssr: false }`.
     - Reducción drástica del bundle JavaScript inicial entregado al cliente, acelerando LCP y TBT.
  3. **Descubribilidad Ergonómica de Configuración del Sistema (`ProtocolView.tsx`):**
     - Inclusión de acceso táctico directo a la Configuración del Sistema (`AppSettingsModal`) en la cabecera del Hero Banner y mediante un banner al pie de la vista de "Mi Perfil", resolviendo el anti-patrón de ocultamiento donde solo se podía acceder tocando el logotipo.
  4. **Modernización de Configuración de Imágenes (`next.config.ts`):**
     - Reemplazo de la propiedad deprecada `images.domains` por la especificación moderna `images.remotePatterns` de Next.js 14+.
  5. **Refinamiento de Accesibilidad (A11y WCAG 2.1 AA):**
     - Adición de `role="dialog"`, `aria-modal="true"` y `aria-label` descriptivos en los modales de Chat, Detalle de Perfil, Autenticación y Configuración.
     - Habilitación de escalabilidad de zoom en `src/app/layout.tsx` (`userScalable: true`, `maximumScale: 3`) en cumplimiento con WCAG 1.4.4.
  6. **Erradicación de Tipos `: any` Residuales:**
     - Tipado estricto en `ProfileGridProps` (`VesselProfile`), `localStorageSync.ts` (`ChatMessage`), y `BatteryStateEngine.ts` (`Navigator & { getBattery }`).
### [ADR-054] · [2026-09-02 18:30] Implementación Integral de la Suite Táctica de 12 Características en 5 Ejes con Diseño Brutalista (Impeccable UI)
- **Decisión**:
  1. **Eje 1: Logística y Reducción de Fricción (Cero Dudas):**
     - **Ficha de Hospedaje Táctica (`HostCardModal.tsx` & `HostCardBadge.tsx`):** Elimina la fricción de "¿quién recibe?". Modela si el usuario tiene sitio, tipo de convivencia (`solo`, `roommates`, `partner_aware`, `hotel`), comodidades inmediatas (*ducha lista, toallas limpias, ascensor, aire acondicionado*) e insumos (*condones, lubricante, poppers, toallitas*). Renderizado en tarjetas de grilla (badge compacto) e interactivo en detalle de perfil con filtro reactivo en matriz.
     - **Pre-Flight Checklist Sexual (`PreFlightChecklistModal.tsx` & `PreFlightCard.tsx`):** Acuerdos explícitos de compatibilidad erótica en 3 taps antes de encontrarse: Ritmo (*Rápido & Carnal, Sensual & Pausado, Dominación, Cuddle*), prácticas específicas en sintonía (*Oral, Penetración, Masaje, Fetiche, Besos, Voyeur*), barreras/salud (*Bareback + PrEP U=U, PrEP + Doxy-PEP, Condones, Conversar*) y sustancias (*100% Sobrio, Un trago, 420*). Renderizado como tarjeta cifrada en el chat de Darkroom con distintivo *"Sintonía Fuego 🔥"*.
     - **Voice Vibe — Tono de Voz de 5s (`VoiceVibePlayer.tsx` & `VoiceVibeRecorderModal.tsx`):** Clip de audio efímero de exactamente 5 segundos para verificar tono, confianza y presencia real antes de coordinar. Grabador táctico con cuenta regresiva y reproductor analógico con modulación de onda y pulso sub-bass a 65 Hz.
     - **Modo "Voy en Camino" con Telemetría (`EnRouteTrackerModal.tsx` & `EnRouteBanner.tsx`):** Estimación de tiempo de llegada (ETA: 5, 10, 15, 30 min) compartida en el chat sin dar número ni WhatsApp. Banner persistente HUD superior y alerta sonora de puerta (*90 Hz*) al llegar a menos de 50 metros del anfitrión.
  2. **Eje 2: Seguridad Personal y Discreción Extrema (Paz Mental Real):**
     - **Guardián Silencioso & Dead-Man Switch (`SafetyBeaconModal.tsx` & `BeaconCountdownWidget.tsx`):** Monitoreo de sesión con temporizador regresivo (45, 90, 120 min), widget persistente en cabecera (*MM:SS*), alerta roja titilante al restar <10 min, extensión rápida (+30m/+60m) y desactivación por PIN. Si el tiempo expira, activa pulso de alarma a 45 Hz y alerta al contacto de auxilio. **Arquitectura estrictamente Local-First**: datos de contacto y encuentro nunca tocan servidores centrales.
     - **PIN de Coacción & Alerta Silenciosa (`DuressPinSettingsModal.tsx`):** Configuración de PIN seguro real vs PIN de coacción (ej. `9999`). Al ingresarlo bajo amenaza, aparenta desactivar el sistema, salta al señuelo y despacha la alerta silenciosa de emergencia.
     - **Icono Camaleón & Pantalla Señuelo / Bloc de Notas Brutalista (`CalculatorCoverScreen.tsx` & `AppDisguiseModal.tsx`):** Señuelo 100% creíble con interfaz monocromática de terminal/editor (`SCRATCHPAD.TXT // MONO-KERNEL`), menú superior, contador de líneas/caracteres y notas reales editables (rutina de gimnasio, recordatorios). Activación instantánea mediante **Flip-to-Cover** (giroscopio al poner teléfono boca abajo) o tecla `Escape`. Desbloqueo secreto por triple tap en logotipo o comando `:exit`.
     - **Verificación Liveness 3D Facial (`LivenessVerificationModal.tsx`):** Escaneo facial biométrico tridimensional con malla vectorial, validación de gestos dinámicos en vivo (parpadeo, giro de cabeza) y generación de prueba criptográfica ZK con insignia dorada.
  3. **Eje 3: Dinámicas del Encuentro y Post-Encuentro (Cultura & Respeto):**
     - **Protocolo de Salida (`ExitProtocolSelector.tsx` & `ExitProtocolBadge.tsx`):** Explicita de antemano la expectativa post-coital: *Fast Encounter* ⏱️ (puntual, sin sobremesa), *Chill & Cuddle* 🫂 (ducha y relax de 20-30 min), o *Sleepover* 🌙 (pasar la noche si hay química).
     - **Botiquín Clínico Doxy-PEP (`DoxyPepTrackerCard.tsx`):** Integrado en el Date Diary para seguimiento clínico de profilaxis bacteriana post-exposición (sífilis, clamidia, gonorrea) con cuenta regresiva de la ventana de 72 horas y registro de dosis 1 (24h) y dosis 2 de refuerzo.
     - **Salas de Sesión & Modo Dúo (`SessionRoomModal.tsx` & `DuoLinkModal.tsx`):** Salas privadas con aforo limitado (ej. 3/3 personas) para coordinación de tríos y dinámicas grupales; y vinculación de perfiles en Modo Dúo para parejas con insignia unificada `👥 DÚO` en matriz y radar.
  4. **Eje 4 & 5: Monetización VESSEL UNLIMITED & Cruising Táctico:**
     - **VESSEL UNLIMITED Paywall (`UnlimitedPaywallModal.tsx`):** Membresía oficial bajo el lema *"Álbumes, bóvedas y señales ilimitadas"* con 6 superpoderes: Travel Mode, Multi-Bóvedas Ilimitadas, Auditoría en Vivo, Stealth Pro, Filtros Quirúrgicos de Logística y Boost Dorado.
     - **Auditoría de Bóvedas en Vivo (`VaultAuditModal.tsx`):** Registro cronológico de aperturas de álbumes privados (quién vio tus fotos, hora exacta, duración en segundos) y botón para revocar la llave de acceso de inmediato.
     - **Radar de Teleportación (Travel Mode) (`TravelModeModal.tsx`):** Teleportación virtual de radar a ciudades estratégicas (*Buenos Aires, Berlín, Madrid, São Paulo, Nueva York, Londres*) para conectar 48 hs antes de viajar.
     - **Hotspots Tácticos Urbanos (`TacticalHotspotsOverlay.tsx` & `mockHotspots.ts`):** Mapeo en el Radar de recintos y espacios de cruising (*Niceto Darkroom, Sauna Le Dôme, Bunker San Telmo, Bosques de Palermo, UnderBar Feliza*) con contador en vivo de Vessels activos y check-in anónimo.
- **Motivación**: Dotar a VESSEL del conjunto de funcionalidades más avanzado, seguro, empático y ergonómicamente refinado del ecosistema de aplicaciones para hombres gay y personas queer, combinando practicidad logística, respeto sexual, seguridad física infalible y un modelo de monetización honesto de alto valor percibido.

### [ADR-055] · [2026-09-02 20:00] Suite Táctica Avanzada de Encuentros, Seguridad y Salud Sexual (DRM Blackout, On-The-Clock, Waypoint 2-Fases, Kink Matrix, Clima Sonoro, Pase Fin de Semana, Reducción de Daños & Alerta ITS)
- **Decisión**:
  1. **Protección Fotográfica Bimodal (DRM Blackout vs Marca de Agua Esteganográfica):**
     - En **Bóvedas Privadas (`PrivateVault.tsx`, `AlbumDetailModal.tsx`, `ChatMediaViewerModal.tsx`)**, se rechaza y bloquea radicalmente cualquier intento de captura de pantalla mediante interceptación a nivel de sistema operativo (`PrintScreen`, atajos `Cmd+Shift+3/4/5`, `Ctrl+Shift+I/S`), pérdida de foco de ventana (`blur`) y cambios de visibilidad (`visibilitychange`). Al detectarse, se superpone inmediatamente una cortina opaca negra `z-40` (`bg-black`) con el aviso: `⚠️ CAPTURA RECHAZADA // PROTOCOLO DRM VESSEL`.
     - En **Álbumes Públicos (`AlbumDetailModal.tsx`, `ChatMediaViewerModal.tsx`)**, se proyecta una micro-marca de agua digital dinámica esteganográfica e indeleble a -25° con `VESSEL // ID: [viewer/sender] // [Timestamp] // ANTI-DOXING` en modo `mix-blend-mode: overlay` para neutralizar tomas con un segundo teléfono celular físico.
  2. **Radar "On-The-Clock" (Listo YA):**
     - Estado efímero de alta urgencia (15 a 120 minutos) para usuarios con disponibilidad inmediata. Se sincroniza con el badge pulsante ámbar `⚡ LISTO YA` en tarjetas de grilla, botón con cuenta regresiva en vivo en la cabecera superior y un chip de filtro de 1-tap en la barra de filtros rápidos.
  3. **Waypoint Seguro en 2 Fases (Protocolo Anti-Emboscada):**
     - En `DarkroomChatModal.tsx`, al coordinar un encuentro el anfitrión envía un waypoint en dos fases independientes: Fase 1 (esquina pública de aproximación) y Fase 2 (piso, dpto y timbre exacto). La Fase 2 permanece cifrada y bloqueada hasta que el receptor arriba a la esquina y pulsa *"Ya estoy en la esquina"*, desbloqueando en ese instante la dirección precisa.
  4. **Kink Matrix Ciega (Doble Consentimiento Fetiche):**
     - Catálogo maestro de 21 prácticas y fetiches eróticos en `energyCatalog.ts` clasificados en tres estados (`me encanta`, `curioso`, `paso`). Sistema de sintonía ciega donde ningún usuario puede ver la lista del otro; el sistema únicamente revela los fetiches donde ambos marcaron coincidencia afirmativa (*"🔥 Sintonía Secreta"*).
  5. **Soundtrack de Hospedaje & Clima Sonoro Analógico:**
     - Integración en `SubBassAudioEngine.ts` de generadores acústicos en tiempo real con 5 frecuencias seleccionables por el anfitrión en su `HostCard` (Sub-Bass 50Hz, Dark Techno 128 BPM, Berlin Industrial, Sensual Downtempo 85 BPM, Ambient Chill) con botones de preescucha interactiva en la ficha y en el perfil.
  6. **Pase de Fin de Semana 48h ($2.99 USD):**
     - Inclusión en `UnlimitedPaywallModal.tsx` de un plan de micro-pago único de $2.99 USD orientado a usuarios que solo buscan el radar ampliado durante el fin de semana (viernes a domingo), sin necesidad de comprometerse a una suscripción mensual o anual.
  7. **Asistente de Reducción de Daños (Harm Reduction):**
     - Modal de cuidado mutuo y salud comunitaria (`HarmReductionModal.tsx`) libre de juicios morales para fiestas y encuentros prolongados: temporizador reactivo de hidratación cada 45 minutos con alertas sensoriales a 45 Hz, registro local confidencial de sustancias y dosis con marcas temporales, y guía de primeros auxilios (Posición Lateral de Seguridad y botón de llamada al 107/911 con recordatorio de amparo legal por secreto profesional médico).
  8. **Alerta Anónima de Exposición a ITS:**
     - Modal clínico comunitario (`ItsExposureModal.tsx`) conectado al `DateDiaryView.tsx` que permite a cualquier usuario notificar de forma 100% anónima a sus parejas sexuales recientes ante un diagnóstico de ITS (sífilis, gonorrea, clamidia, MPOX, hepatitis, etc.) con ventana temporal configurable, sin revelar jamás el nombre, perfil ni fecha exacta del remitente.
- **Motivación**: Maximizar la utilidad real en los encuentros físicos, la seguridad anti-extorsión, el cuidado de la salud física y comunitaria y la monetización accesible de VESSEL respetando escrupulosamente los estándares de diseño brutalista de la plataforma.

### [ADR-056] · [2026-09-02 20:15] Blindaje Anti-Captura Mac/Web Pre-Emptivo & Marca de Agua Esteganográfica Universal
- **Decisión**:
  1. **Superación de Limitaciones de Captura en macOS (`DrmBlackoutProtector.tsx`):**
     - Al analizar por qué `Cmd+Shift+4` o `Cmd+Shift+3` evadían la detección, se identificó que el subsistema WindowServer de macOS consume el atajo a nivel de kernel antes de emitir el evento del carácter `4` al navegador.
     - La solución adoptada es la **interceptación pre-emptiva de teclas modificadoras**: el listener en fase de captura evalúa `Meta` (Cmd), `Shift`, `Ctrl`, `Alt`, `PrintScreen` y banderas modificadoras. En el milisegundo en que los dedos tocan `Command` y `Shift` (antes de pulsar el `4`), se dispara instantáneamente el apagón a negro puro `z-50` (`bg-black`). La captura tomada por el SO captura únicamente un fotograma negro.
  2. **Paradigma 'Hold to Reveal' (Mantener Presionado para Revelar):**
     - Siguiendo el estándar de aplicaciones de alta seguridad como Confide, Snapchat y Telegram Web, las fotos y videos de bóvedas privadas y vista única requieren mantener presionado el puntero (`pointerdown`). Al soltar el dedo, perder el foco (`blur`), mover el ratón fuera (`mouseleave`) o pulsar cualquier tecla, el medio se oculta al instante.
  3. **Universalidad de la Marca de Agua Esteganográfica (`SteganographicWatermark.tsx`):**
     - Se integró la trama forense de 18 líneas a -25° con contraste dual claroscuro (`text-white/50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]`) en todo el ciclo de vida visual de fotos públicas: carrusel hero de `ProfileDetailModal`, miniaturas y visor de `AlbumDetailModal`, y fotos compartidas en `ChatMediaViewerModal`.
- **Motivación**: Asegurar una protección infalible contra extorsión, doxing y filtraciones fotográficas tanto por software de captura como por fotos físicas tomadas con un segundo dispositivo móvil.




### [ADR-057] · [2026-09-02 21:40] Rediseño Impeccable de ProfileCard: Proporción Áurea 2/3, Scrim 50% y Micro-HUD Táctico de 2 Líneas
- **Decisión**:
  1. **Aspect Ratio 2/3 Áureo (`aspect-[2/3]`):** Migración del formato cuadrado o rectangular previo a la proporción vertical clásica del retrato fotográfico.
  2. **Retracción del Scrim Degradé (`h-1/2` / 50%):** Eliminación del oscurecimiento excesivo previo que cubría casi toda la imagen; el 70%+ superior de la foto permanece completamente nítido y luminoso.
  3. **Micro-HUD de 2 Líneas Flotante:**
     - *Línea 1:* Codename en tipografía mono bold + edad + badge de verificación biométrica + cápsula interactiva anti-ghost / karma + chip de host inmediato + indicador de bóveda privada.
     - *Línea 2:* Rol sexual semántico (*Activo / Pasivo / Versátil*) + distancia discretizada (~152m) + estado de batería/disponibilidad.
  4. **Glanceability Táctica (Lectura <200ms):** El usuario puede evaluar anatomía, vibra y compatibilidad básica de un vistazo instantáneo sin tapar la identidad fotográfica.
- **Motivación**: Cumplir con los estándares de Impeccable UI, logrando la máxima visibilidad del rostro y torso del usuario al tiempo que se conserva la riqueza de telemetría táctica y respeto del sistema VESSEL.

### [ADR-058] · [2026-09-02 23:30] Suite Táctica VESSEL Nightlife, Cruces en la Pista (Missed Connections) y Matriz de Sustancias
- **Decisión**:
  1. **Cruces en la Pista // Missed Connections con Retención Efímera de 48 Horas:**
     - Registro local-first de perfiles que compartieron local y franja horaria en fiestas o boliches gay (Crobar, Amerika, Under Club, Feliza, etc.).
     - Ventana de 48 horas con cuenta regresiva en vivo y auto-poda estricta de cruces expirados para no acumular historiales perennes.
     - Envío de pulsos tácticos de reencuentro (`👁️ Te vi en la pista`) con nota opcional (ej: *"Estábamos al lado de la cabina"*) y acceso directo a chat.
  2. **Matriz de Sustancias y Atmósfera de Consumo (4 Niveles):**
     - Taxonomía App Store-proof de 4 estados: `sober` (Sobrio // Cero Sustancias), `social_drinks` (Tragos & Previa), `green_420` (420 Friendly), `party_play` (Party & Play // Sesión Chemsex consciente con reducción de daños).
     - Selector táctico en `ProtocolView`, insignia semántica en `ProfileDetailModal` y filtrado instantáneo en `DynamicFilterDrawer`.
  3. **Seguridad Nocturna y Baliza Óptica:**
     - Baliza estroboscópica de pantalla completa con 3 frecuencias (Ámbar 2.5Hz, Neón 5Hz, Carmesí Darkroom) para encontrarse físicamente en la multitud a oscuras.
     - Modo Wingman con PIN efímero de 4 dígitos para coordinar seguridad mutua con un amigo y estados sincronizados (`partying_together`, `separated_safely`, `on_hookup`, `needs_help`).
     - Alerta de Vaso Seguro con protocolo silencioso y marcado rápido a SAME (107) y 911.
     - Despacho de After-Hours y Pase de Fiesta ($1.99 USD x 12h) en el Paywall de VESSEL UNLIMITED.
- **Motivación**: Brindar la experiencia nocturna más segura, empática, fluida y orientada a la realidad comunitaria, erradicando la pérdida de contactos en la pista de baile y protegiendo la salud física y psicológica de los usuarios en eventos masivos.

### [ADR-059] · [2026-09-03 01:30] SPA de Presentación Ejecutiva y Demo Interactivo para Inversores en Archivo Único
- **Decisión**:
  1. **Empaquetado en Archivo Único Portátil (`presentation/index.html` y `public/investors/index.html`):**
     - Se implementó una SPA 100% autónoma, sin dependencias de compilación externa ni pasos de build de Node.js, estila con Tailwind CSS v3 vía CDN y Google Fonts (Inter + JetBrains Mono).
     - La SPA puede abrirse tanto directamente desde el explorador de archivos local (`file://.../index.html`) para presentaciones off-grid o reuniones cara a cara, como servirse a través de Next.js en `http://localhost:3001/investors/index.html`.
  2. **Perspectiva Dual de Venta (Usuario vs Inversor):**
     - Selector interactivo de vista que conmuta el análisis entre el valor de producto para el usuario (resolución del dolor, adicción táctica, utilidad real) y las métricas de negocio para inversores (unit economics, CAC, LTV/CAC 5.4x, K-factor viral de 0.72 y mitigación de responsabilidad civil).
  3. **Simulador de Smartphone Interactivo de 5 Pantallas:**
     - Bezel táctil realista de smartphone con conmutador dinámico de 5 vistas nucleares de VESSEL: Matriz 2/3 con Scrim 50%, Radar Polar 360° con haz de barrido concéntrico, Cruces en la Pista (Fiesta Rheo Crobar) con cuenta regresiva de 48h, Suite Táctica con Kink Matrix y Darkroom Chat con Waypoint en 2 Fases interactivo.
  4. **Catálogo Táctico de 52 Features & Inspector Modal:**
     - Clasificación en 8 categorías tácticas con buscador instantáneo debounced y ventana modal de inspección técnica para cada una de las 52 características implementadas en el sistema.
  5. **Calculadora Financiera Reactiva de ARR & Battlecard:**
     - 4 controles deslizantes dinámicos (MAU, conversión SaaS, micro-pases nocturnos y venues B2B) que recalculan en tiempo real MRR, ARR y ARPPU; junto con una matriz comparativa frente a Grindr, Scruff y Sniffies.
  6. **Branding Acústico Sub-Bass Integrado:**
     - Síntesis analógica de frecuencias bajas (45-80 Hz) utilizando la Web Audio API del navegador, permitiendo a los inversores experimentar físicamente la retroalimentación táctil de la aplicación sin librerías de audio pesadas.
- **Motivación**: Dotar a los fundadores y al equipo de una herramienta comercial y de levantamiento de capital de máxima categoría estética y técnica, capaz de cerrar rondas de inversión o adquisiciones estratégicas demostrando la superioridad operativa de VESSEL frente a los monopolios antiguos.

### [ADR-060] · [2026-09-03 13:40] Rediseño Impeccable de Ergonomía Táctica: Header Unificado, Matriz Cerca y BrutalistNav
- **Decisión**:
  1. **Cápsula de Identidad Unificada en BrutalistHeader:**
     - Se reemplazaron 6 botones individuales dispersos por una arquitectura de 3 zonas funcionales: Identidad de Marca (izquierda), Alertas Tácticas Sensibles (centro) y Cápsula de Usuario (derecha). La cápsula unifica Plan (`👑`), Verificación Biométrica (`🛡️`) y Estado de Sesión en una sola unidad táctil coherente, reduciendo la polución visual del header en un 50%.
  2. **StatusToggle Semántico y Reducido (38px):**
     - Se incorporó la micro-etiqueta `TU SEÑAL` para eliminar la confusión entre el estado corporal propio y los filtros de búsqueda de la grilla. Se rebajó la altura de 56px a 38px y se estructuró con roles ARIA accesibles (`role="radiogroup"` / `role="radio"`).
  3. **Píldoras de Filtro Rápido en Orden Natural de Acción:**
     - Reorganización cognitiva de izquierda a derecha: `✨ Todos` ➔ `⚡ Listos YA` ➔ `🟡 Disponibles` ➔ `🏠 Con Sitio` ➔ `🎉 Fiestas & Boliches` ➔ `👻 Anti-Ghost` ➔ `🔥 Intensidad 3-4` ➔ Roles (`👑 Activos`, `🔄 Versátiles`, `🍑 Pasivos`).
  4. **Micro-HUD en ProfileCard sin Colisiones con Touch Target de 44px:**
     - Los badges tácticos se limitan a 2-3 iconos con colapso `+N` interactivo que despliega un popover informativo de 8s, erradicando los solapamientos con el botón de reacción rápida. El botón de reacción cuenta con touch target ampliado de 44px (`p-1 -m-1`) y aislamiento de click (`e.stopPropagation()`).
  5. **BrutalistNav con Micro-Pill Neón y Geometría Precisa de Badges:**
      - Active indicator mediante píldora horizontal ámbar con brillo `rgba(229,169,60,0.9)`, micro-resplandor de fondo, tipografía monospace de alto contraste y posicionamiento matemático de insignias de notificación evitando cortes de texto o desalineaciones en PWA.
- **Motivación**: Garantizar una experiencia de usuario sobresaliente (UX Impeccable), fluidez de acción instantánea en pantallas compactas y una estética brutalista oscura de lujo que eleve la jerarquía visual de VESSEL.

### [ADR-061] · [2026-09-05 16:45] Rediseño Impeccable de Radar, Quick-HUD de 1-Tap y Desacoplamiento de Protocolo de Salida
- **Decisión**:
  1. **Solución a la Regresión de Layout por Clase Inválida de Tailwind (`w-13 h-13`):**
     - Se identificó que la clase `w-13 h-13` en el avatar del inspector provocaba que la foto se expandiera sin restricción a 800x1200px, disparando la altura del dock a 1.330px y ocultando la cabecera del perfil a `top: -706px`. Se reemplazó por la clase canónica `w-14 h-14` (56x56px, `rounded-2xl`), fijando dimensiones predecibles y fluidas.
  2. **Elevación y Desacoplamiento de la Píldora de Protocolo de Salida (`exitProtocol`):**
     - Se diseñó una fila dedicada de acuerdos tácticos donde la píldora de protocolo (`⏱️ PUNTUAL`, `🫂 CUDDLE`, `🌙 SLEEPOVER`) luce con borde ámbar brillante y tipografía mono de alto contraste, completamente aislada de la botonera inferior (cero colisiones).
  3. **Consolidación de la Barra Superior de Radar en 2 Filas Tácticas:**
     - *Fila 1 (Telemetría & Blindaje):* Compass giratorio + Título Radar + Celda Geohash S2 (`u33dc0`) + Conteo de señales + Toggle de silencio inmediato para sonar + Chip de Batería/GPS.
     - *Fila 2 (Segmented Zoom & Ribbon Táctico Deslizable):* Segmented Control de Escala (`500m`, `1.5km`, `5.0km`) + Ribbon horizontal fluido con acceso directo en 1 tap a `⚡ Baliza`, `✨ Todos`, `🟡 Disponibles`, `🏠 Con Sitio`, `👻 Anti-Ghost`, `🔥 Intensidad 3-4`, `✈️ Travel`, `🔥 Salas`, `🎉 Fiestas` y `⚙️ Filtros`.
  4. **Optimización Ergonómica de Taps en el Quick-HUD (Thumb Zone):**
     - *Acción 1:* `[Ver Ficha >]` (1 tap abre la ficha detallada).
     - *Acción 2:* `[🍆 Pulso]` con feedback sub-bass analógico (60Hz) que conmuta a `[✓ Enviado]` instantáneamente.
     - *Acción 3:* `[💬 Chat Directo]` (acción primaria en Raw Amber, 1 tap abre el chat efímero).
     - Touch targets mínimos garantizados de 44x44px con los 5 estados obligatorios.
- **Motivación**: Garantizar una experiencia sensorial sobresaliente, lectura ultrarrápida sin fricción cognitiva en entornos nocturnos y de cruising, y total ergonomía de uso con una sola mano.

### [ADR-062] · [2026-09-05 17:05] Rediseño Ergonómico e Inmunidad de Colisiones en la Ventana de Pulsos (PulsesView)
- **Decisión**:
  1. **Arquitectura Táctica de 3 Niveles en Tarjetas de Pulso:**
     - Se sustituyó la estructura horizontal comprimida (que provocaba solapamiento y estrangulamiento de contenido en pantallas móviles) por una distribución vertical de 3 zonas claramente delimitadas:
       - *Nivel 1 (Identidad, Avatar & Telemetría):* Avatar interactivo de 56×56px (`w-14 h-14 rounded-2xl`) con badge de verificación y modo niebla; Codename en negrita monospace, edad, rol resaltado en Raw Amber, distancia con discretización S2, badge de movilidad (`🏠 Tiene sitio` / `🚗 Se desplaza`), tiempo relativo y estado del pulso (`✓ DEVUELTO` / `🍆 Pulso entrante`) junto a badge de Karma Anti-Ghost (`👻 99%`).
       - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — Inmune a Colisiones):* Fila horizontal a ancho completo reservada exclusivamente para la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`) en ámbar de alto contraste (`bg-amber-500/15 border-amber-400/50 text-amber-200`) junto con el badge pulsante `⚡ YA` si el perfil se encuentra On-the-Clock. Ningún botón comparte espacio físico en esta fila, garantizando legibilidad instantánea sin solapamientos.
       - *Nivel 3 (Botonera Táctica Aislada en la Zona del Pulgar):* Barra de acciones físicas separada por `border-t border-white/10 mt-2.5 pt-2.5` con 3 botones de 44px mínimo de altura: `[Ficha >]` (apertura de expediente), `[Devolver Pulso / ✓ Devuelto]` (conmutador cinético con síntesis sub-bass a 60Hz) y `[💬 Chat]` (acceso directo al darkroom).
  2. **Consistencia Simétrica en Pestañas Recibidos y Enviados:**
     - Se aplicó la misma arquitectura de 3 zonas a la pestaña `ENVIADOS`, mostrando el protocolo del receptor, el contador de pulsos emitidos (`1 pulso enviado`), botón `[+1 Pulso]` con síntesis de audio y botón directo a chat.
  3. **Optimización de Taps (Speed-to-Action):**
     - Lectura del protocolo de salida reducida a **0 taps** (directamente visible en la tarjeta).
     - Devolución/envío de pulso en **1 tap** con feedback auditivo háptico y actualización reactiva de estado sin recargas.
     - Apertura de chat en **1 tap** directo desde la tarjeta.
  4. **Cumplimiento Impeccable UI:**
     - Touch targets mínimos garantizados de 44px.
     - Implementación de los 5 estados obligatorios (*Default, Hover, Active, Focus-visible, Disabled*).
- **Motivación**: Eliminar la colisión visual de botones con la información de acuerdos del encuentro, proveer máxima velocidad de decisión táctica y optimizar la experiencia en condiciones de poca luz o uso con una sola mano.

### [ADR-063] · [2026-09-05 18:05] Rediseño Impeccable de la Bandeja de Mensajes y Cabecera de Chat (DarkroomListView & DarkroomChatModal)
- **Decisión**:
  1. **Arquitectura de Tarjeta Táctica de 3 Niveles en la Bandeja de Mensajes (`DarkroomListView`):**
     - Se reemplazó la estructura de fila plana propensa a colisiones por una arquitectura jerárquica vertical en 3 niveles ergonómicos:
       - *Nivel 1 (Identidad, Telemetría & Último Mensaje):* Avatar de 56×56px (`w-14 h-14 rounded-2xl`) con halo reactivo de estado corporal (`open` en resplandor ámbar, `occupied` en neón sangre), badge de verificación 3D, codename en negrita monospace, edad, rol táctico, distancia discretizada Google S2, insignia de movilidad (`🏠 Tiene sitio` / `🚗 Se desplaza`), vista previa tipada del último mensaje (con iconos semánticos para PIN, mensajes efímeros/flame, multimedia y cierre con buena onda) y badge de Karma Anti-Ghost (`👻 99%`).
       - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — 100% Libre de Colisiones):* Fila completa e independiente para la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`) en tono ámbar brutalista (`bg-amber-500/15 border-amber-400/50 text-amber-200`) y badge pulsante `⚡ YA` si el usuario está On-the-Clock. Totalmente aislada de los botones, garantizando 0 taps para conocer las expectativas del encuentro y eliminando el solapamiento.
       - *Nivel 3 (Botonera Táctica en la Zona del Pulgar):* Fila inferior separada por un borde sutil (`border-t border-white/10 mt-2.5 pt-2.5`) con 3 controles táctiles de 44px de altura: `[Ficha >]` (apertura de expediente), `[🍆 Pulso / +N]` (transmisión cinética con síntesis de audio sub-bass a 60Hz y contador dinámico reactivo) y `[💬 Abrir Chat]` (botón primario en Raw Amber).
  2. **Integración de Acuerdos en la Cabecera de Chat Activo (`DarkroomChatModal`):**
     - Se incorporó la **Línea 4** de información estructurada en la cabecera del darkroom, exhibiendo la píldora compacta de protocolo de salida (`⏱️ PUNTUAL`, `🫂 CUDDLE`, `🌙 SLEEPOVER`) junto al badge de disponibilidad inmediata `⚡ YA (45m)`.
     - Esto garantiza que ambos usuarios mantengan claridad constante y mutua sobre las expectativas del encuentro mientras chatean, sin interferir ni colisionar con los controles tácticos de navegación (PIN, Pre-Flight, Guardián Silencioso, Menú Táctico).
  3. **Optimización de Taps (Speed-to-Action):**
     - **0 Taps:** Conocer el protocolo de salida del contacto y su disponibilidad inmediata directamente desde la bandeja.
     - **1 Tap:** Enviar un pulso cinético con audio sub-bass reactivo directamente desde la bandeja sin necesidad de entrar a la conversación.
     - **1 Tap:** Abrir el chat directo en el darkroom con historial y acuerdos visibles.
     - **1 Tap:** Consultar la ficha completa del perfil.
  4. **Cumplimiento de Estándares Impeccable UI:**
     - Touch targets mínimos garantizados de 44px con los 5 estados obligatorios (*Default, Hover, Active, Focus-visible, Disabled*).
     - Tipografía monospace brutalista de alta legibilidad en entornos oscuros o de fiesta.
     - Preservación íntegra de las 57 características del sistema (cero regresiones).
### [ADR-064] · [2026-09-06 17:30] Rediseño Impeccable del Diario de Citas, Desacople de Colisiones y Clearance en Ficha de Perfil (DateDiaryView, DiaryTimeline, SmartCalendarGrid & ProfileDetailModal)
- **Decisión**:
  1. **Resolución Definitiva de Colisión en la Ficha de Perfil (`ProfileDetailModal`):**
     - Se identificó la causa raíz del solapamiento reportado ("los 2 botones de abrir chat y enviar pulso quedan encima de la pildora con el protocolo y no me deja ver el protocolo"): en `ProfileDetailModal.tsx`, el pie de página flotante (`fixed bottom-0 z-30`) con backdrop blur tenía una barra de acciones de ~110px de altura efectiva, mientras que el contenedor de contenido tenía únicamente `pb-36`, provocando que al final del scroll las insignias inferiores (`ExitProtocolBadge`, selector de rol, dinámicas carnales y suite táctica) quedasen tapadas por el dock.
     - Se incrementó el padding inferior a `pb-52 sm:pb-44`, garantizando un margen de holgura total y despejado sobre la botonera flotante.
     - Se refactorizó `ExitProtocolBadge.tsx` con una variante táctica de alto contraste en gradiente ámbar (`bg-gradient-to-r from-amber-950/40 via-amber-900/20 border-amber-400/50 text-amber-200 shadow-amber-soft`), asegurando distinción absoluta frente a cualquier fondo oscuro u opaco.
  2. **Arquitectura Táctica de 3 Niveles en Tarjetas de Citas (`DiaryTimeline` y `SmartCalendarGrid`):**
     - Se rediseñaron las tarjetas de la bitácora cronológica y de la agenda diaria del calendario bajo la arquitectura ergonómica de 3 niveles de VESSEL:
       - *Nivel 1 (Identidad, Telemetría, Fecha/Hora & Estado):* Avatar táctico de 56×56px con halo online reactivo ámbar, badge de verificación 'V', codename, edad, rol táctico (`ACTIVO`/`PASIVO`/`VERSÁTIL`), badge de hospedaje (`🏠 LUGAR`), fecha y hora con iconos Raw Amber (`📅 2026-08-23 · 🕒 14:15`), ubicación con categoría y badge de estado (`★ Rating` en citas concluidas o `Programada` en citas futuras).
       - *Nivel 2 (Fila Dedicada de Protocolo & Acuerdos — 100% Inmune a Colisiones):* Fila horizontal completa dedicada exclusivamente a la píldora de **Protocolo de Salida** (`⏱️ PUNTUAL // Sin sobremesa`, `🫂 CUDDLE // Ducha & charla`, `🌙 SLEEPOVER // Si hay química`), badge de tipo de encuentro (`INTENSE CARNAL`) y badge On-The-Clock `⚡ YA (45m)`. Completamente separada e inmune a cualquier botón de acción.
       - *Nivel 3 (Botonera Táctica Aislada en Zona del Pulgar):* Fila inferior delimitada por `border-t border-white/10 mt-2.5 pt-2.5` con 3 botones de 44px de altura mínima:
         - `[Ficha >]`: Apertura inmediata del expediente completo del contacto en 1 solo tap (`onSelectProfile`).
         - `[🍆 Pulso / +N]`: Transmisión cinética de pulso con síntesis de audio sub-bass analógica (60Hz) y contador reactivo.
         - `[💬 Abrir Chat]`: Botón primario en Raw Amber para ingresar de forma directa a la conversación en Darkroom (`onOpenChat` conectado a `setActiveChatProfileId`).
         - Fila de utilidades de gestión en sub-nivel: `[✏️ Editar]` y `[🗑️ Borrar]`.
  3. **Optimización de Taps (Speed-to-Action):**
     - **0 Taps:** Conocer el protocolo de salida acordado y el tipo de encuentro directamente desde la bitácora sin entrar a la cita ni al perfil.
     - **1 Tap:** Abrir Darkroom Chat directo con el contacto de la cita (reducido de 4 taps y cambio manual de pantalla a 1 tap).
     - **1 Tap:** Enviar pulso de rol con sonido sub-bass directamente desde el diario (reducido de 3 taps a 1 tap).
     - **1 Tap:** Abrir la ficha completa del perfil (reducido de 2-3 taps a 1 tap).
  4. **Preservación Integral de Capacidades (58 Features):**
     - Se mantuvieron al 100% las notas confidenciales cifradas con toggle de revelado, desglose de satisfacción (Expectativa, Química, Límites, Repetir), etiquetas/tags de fetiches y prácticas, recordatorio de rutina de salud/PrEP con botón de resolución, botiquín táctico Doxy-PEP y filtros por estado y rating.
- **Motivación**: Resolver la colisión física y visual reportada entre los botones de acción y la píldora de protocolo, optimizar radicalmente la velocidad de acción y navegación del usuario en ambientes nocturnos/cruising y elevar el estándar de calidad visual Impeccable UI.

### [ADR-065] · [2026-09-06 19:10] Blindaje de Seguridad P0: Cierre de IDOR en Firestore, Anti-Spoofing y Hashing Criptográfico SHA-256 de PINs
- **Decisión**:
  1. **Saneamiento de Secretos y Control de Entorno:**
     - Se creó un `.gitignore` maestro en la raíz del proyecto para evitar la fuga accidental de credenciales, ignorando `.env*.local`, `.next/`, `node_modules/`, logs y artefactos temporales.
     - En `src/lib/firebase/config.ts`, se eliminaron todas las claves API, tokens de autenticación y App IDs hardcodeados que funcionaban como fallbacks inseguros. Se implementó una verificación de entorno en runtime que emite advertencias controladas en consola durante desarrollo si faltan las variables sin exponer secretos.
  2. **Cierre de Brechas Críticas en Reglas de Firestore (`firestore.rules`):**
     - *Cierre de IDOR en Expedientes Privados:* La colección `/vessel_users/{userId}` tenía `allow read: if true;`, lo que permitía a cualquier cliente autenticado o anónimo leer expedientes médicos, notas privadas de citas, límites eróticos de la Kink Matrix y datos sensibles de cualquier usuario. Se restringió estrictamente a `allow read, write: if isOwner(userId);`.
     - *Segregación de Perfil Público en Radar:* Se habilitó la colección `/vessel_profiles/{profileId}` con `allow read: if request.auth != null; allow write: if isOwner(profileId);` para alimentar el radar espacial y la grilla pública sin exponer datos privados.
     - *Anti-Spoofing en Mensajes de Chat:* Se suprimió la condición permisiva `request.resource.data.senderId == 'system'`, forzando que `senderId == request.auth.uid`. Se garantizó la inmutabilidad del timestamp y la integridad de remitente.
     - *Validación Oficial:* Las reglas fueron auditadas y validadas con el validador oficial de Firebase MCP Server (`firebase_validate_security_rules`), reportando cero errores de sintaxis y tipado.
  3. **Segregación Arquitectónica en Servicio de Perfiles (`profileService.ts`):**
     - Se implementó dual-write: los estados privados se persisten en `/vessel_users/{uid}`, mientras que el perfil público minimizado (codename, rol, bio pública, badge verificado, geohash aproximado) se sincroniza en `/vessel_profiles/{uid}`.
  4. **Motor Criptográfico Síncrono SHA-256 (`cryptoUtils.ts`, `VesselContext.tsx` y Modales):**
     - Se eliminó el backdoor de desarrollo que permitía desactivar el Guardián Silencioso con `"1234"` y el valor por defecto `"9999"`.
     - Se diseñó e implementó un motor criptográfico síncrono SHA-256 (`hashPin` con salt de aplicación y `timingSafeEqual` para prevenir ataques de canal lateral / timing attacks), manteniendo las firmas síncronas de la Context API de React sin provocar re-renders asíncronos ni race conditions.
     - Se conectaron `SafetyBeaconModal.tsx` y `DuressPinSettingsModal.tsx` mediante `updateSafetyBeaconPins` para sanitizar inputs, validar formato de 4 dígitos numéricos y garantizar que los PINs jamás viajen o se almacenen en texto plano.
- **Motivación**: Erradicar vulnerabilidades críticas (P0) identificadas durante la auditoría de anti-patrones de Vibe Coding, protegiendo la privacidad física y digital de los usuarios de VESSEL con estándares de seguridad de nivel bancario/militar.

### [ADR-066] · [2026-09-06 19:35] Descomposición del God Object (VesselContext) en 7 Sub-Providers de Dominio Especializado y Fachada Unificada (Composite Facade)
- **Decisión**:
  1. **Descomposición del Monolito de 4,785 Líneas en 7 Sub-Providers Especializados (`src/context/domains/`):**
     - Se identificó el mayor cuello de botella y deuda técnica de Vibe Coding del sistema: un archivo `VesselContext.tsx` de 4,785 líneas que concentraba 124 estados, 8 listeners de eventos y múltiples temporizadores `setInterval` de 5s, provocando re-renderizados continuos e innecesarios de los 76 componentes de la aplicación ante el más mínimo cambio de estado.
     - Se crearon 7 sub-proveedores independientes con interfaces tipadas estrictas y almacenamiento local-first aislado:
       - `SettingsContext.tsx` (~530 líneas): Idioma (`es`/`en`), sistema métrico/imperial, cuotas de álbumes (`FREE_TIER_LIMITS`), suscripciones (`VESSEL UNLIMITED`), pase de fin de semana y backup cifrado.
       - `AuthContext.tsx` (~515 líneas): Autenticación con Firebase Auth (Google, Email, Modo Invitado), perfil propio (`myProfile`), estado corporal (`myBodyState`), verificación de identidad facial 3D y liveness anti-catfish.
       - `SafetyContext.tsx` (~470 líneas): Guardián silencioso, dead-man switch, temporizadores de alarma (5s), acelerómetro móvil `DeviceOrientationEvent` (flip-to-cover a calculadora), tecla Escape, modo sigilo y asistente de reducción de daños (harm reduction).
       - `LogisticsContext.tsx` (~1,000 líneas): Hotspots tácticos urbanos, check-in/out anónimo, telemetría de batería (4 modos dinámicos), geolocalización S2/geohash 7, travel mode de teleportación, expectativa de salida (`ExitProtocol`), ficha de hospedaje, salas de sesión, modo dúo de pareja y suite de nightlife (RSVP, zonas, missed connections, wingman y alerta de vaso adulterado).
       - `RadarMatrixContext.tsx` (~730 líneas): Radar de proximidad, perfiles procesados y filtrados, señales de transmisión, pulsos cinéticos recibidos, kink matrix ciega (35 fetiches con detección de coincidencias secretas), soundtrack ambiental y temporizador On-The-Clock aislado.
       - `ChatContext.tsx` (~875 líneas): Suscripción en tiempo real a Firestore para chats activos, retención configurable (efímera burn-on-view vs persistente), intercambio seguro de ubicación en 2 fases, checklist sexual pre-flight y protocolos de límites graduales anti-ghost.
       - `DiaryContext.tsx` (~620 líneas): Bitácora personal cifrada de citas, calendario inteligente, gestión de testimonios consensuados con geocerca, botiquín Doxy-PEP (24h/72h), alertas anónimas de exposición a ITS y auditoría de accesos a bóvedas.
  2. **Patrón de Fachada Compuesta (`Composite Facade Pattern`) en `VesselContext.tsx`:**
     - Se reimplementó `VesselContext.tsx` reduciéndolo de 4,785 líneas a solo 138 líneas.
     - Se encapsuló la composición jerárquica acíclica de los 7 proveedores dentro de `VesselProvider`:
       `SettingsProvider -> AuthProvider -> SafetyProvider -> LogisticsProvider -> DiaryProvider -> ChatProvider -> RadarMatrixProvider -> VesselFacadeBridge`.
     - `VesselFacadeBridge` consolida los 7 hooks de dominio y los expone mediante `VesselContext.Provider` con un `useMemo` atómico.
     - `useVessel()` continúa funcionando exactamente igual que antes para los 76 componentes existentes, manteniendo una compatibilidad de API del 100% y cero necesidad de modificar importaciones o firmas.
     - Nuevos componentes pueden consumir directamente hooks granulares (`useAuth`, `useSafety`, `useLogistics`, `useRadarMatrix`, `useChat`, `useDiary`, `useSettings`) para maximizar el rendimiento y evitar re-renders innecesarios.
  3. **Aislamiento de Ciclos de Vida y Temporizadores:**
     - El intervalo de 5s para el Dead-Man Switch y los event listeners de orientación del dispositivo ahora se ejecutan exclusivamente dentro de `SafetyProvider`.
     - El intervalo de expiración de On-The-Clock se ejecuta únicamente dentro de `RadarMatrixProvider`.
     - Componentes ajenos (como el Diario, la Configuración o el Chat) ya no sufren ciclos de renderizado causados por estos temporizadores de fondo.
  4. **Criterios de Validación Cumplidos:**
     - Validación formal con TypeScript 5.7+ (`npm run typecheck`): 0 errores en todo el proyecto.
     - Inspección dinámica y visual en Chrome DevTools (Page 2, `http://localhost:3001/`): navegación interactiva y fluida a través de las vistas `Cerca`, `Radar`, `Pulsos`, `Mensajes`, `Diario`, `Mi Perfil` y los modales del sistema (Guardián Silencioso, Chat Darkroom).
- **Motivación**: Resolver el anti-patrón #1 de Vibe Coding (God Object monolítico e inmanejable), desacoplar la arquitectura de estado, mejorar drásticamente el rendimiento de renderizado y garantizar una base de código escalable y mantenible para el crecimiento futuro de VESSEL.

### [ADR-067] · [2026-09-06 20:30] Transición de Simulaciones a Backend Real (P2): Cloud Firestore, Storage, Presencia Multiusuario y Local-First Incondicional
- **Decisión**:
  1. **Pulsos Cinéticos Multiusuario y Persistencia (`pulseService.ts` -> `/vessel_pulses`):**
     - Se conectó la emisión, respuesta y recepción de pulsos cinéticos a Cloud Firestore en tiempo real con `subscribeToIncomingPulses`.
     - A diferencia de enfoques con TTL agresivo o borrado automático al cerrar sesión, se implementó persistencia continua en la nube hasta que el usuario receptor decida limpiarlos o responderlos, conforme a la instrucción directa de producto.
     - Se integró actualización optimista con síntesis acústica sub-bass analógica (45-80Hz) inmediata en el cliente.
  2. **Hotspots Tácticos Urbanos & Cruising (`hotspotService.ts` -> `/vessel_hotspots`):**
     - Se implementó una colección compartida en Firestore con suscripción en tiempo real (`subscribeToHotspots`) y seeding inicial automático y transparente.
     - El check-in y check-out anónimo se gestiona mediante transformaciones atómicas `increment(1)` e `increment(-1)` de Firestore, eliminando condiciones de carrera y permitiendo conteos de concurrencia exactos entre múltiples usuarios concurrentes.
     - El contexto local (`LogisticsContext.tsx`) preserva reactivamente el indicador `isCheckedIn` del usuario local sin pisar los contadores del servidor.
  3. **Gestor de Álbumes en la Nube y Almacenamiento Multimedia (`albumService.ts` y `userDataService.ts`):**
     - Se crearon servicios para la creación, consulta y eliminación de álbumes en `/vessel_users/{uid}/albums` y Cloud Storage para medios binarios.
     - Se implementó adición atómica de fotos/videos mediante `arrayUnion` de Firestore, previniendo sobreescrituras en cargas simultáneas.
     - En `syncCloudNow`, se reemplazó el temporizador simulado `setTimeout(resolve, 600)` por una llamada atómica real a `saveFullUserDataToCloud`, sincronizando álbumes y preferencias de usuario.
     - *Retención de Media Efímera (Burn-on-View):* Para fotos y audios con autodestrucción en el chat, se actualiza el documento de mensaje a `isBurned: true` y se elimina la referencia visual en el chat, pero se retiene el archivo físico en Cloud Storage. Esto permite que si el usuario vuelve a enviar la imagen, la carga sea instantánea desde caché sin re-subir bytes, optimizando ancho de banda y velocidad de entrega.
  4. **Testimonios de Encuentros Consensuados (`testimonialService.ts` -> `/vessel_testimonials`):**
     - Se conectó la bitácora de testimonios a Firestore, permitiendo a usuarios con encuentros verificados publicar reseñas y a los receptores aprobarlas, ocultarlas o rechazarlas en tiempo real.
  5. **Presencia en la Matriz e Hidratación Bidireccional (`matrixService.ts` y `AuthContext.tsx`):**
     - Publicación automática de coordenadas aproximadas, rol y estado corporal en `/vessel_profiles/{uid}`.
     - Hidratación reactiva del perfil propio y estado corporal mediante `subscribeToFullUserData` al autenticarse.
  6. **Invariante Local-First y Degradación Graciosa:**
     - Todas las operaciones de lectura y escritura inicializan con datos en `localStorage` (0ms Time-to-First-Byte), permitiendo a la app operar sin interrupciones ni pantallas en blanco en condiciones de baja conectividad o modo offline.
- **Motivación**: Cumplir la Fase 3 del plan de saneamiento arquitectónico (P2: Transición de Simulaciones a Backend Real), superando las limitaciones de Vibe Coding y preparando a VESSEL para su despliegue en producción multiusuario.

### [ADR-068] · [2026-09-06 20:55] Fase 4: Infraestructura de Calidad y Tests Automatizados (P3) con Vitest, happy-dom y Testing Library
- **Decisión**:
  1. **Selección del Runner y Entorno Sintético**:
     - Se adoptó **Vitest 4** con el entorno DOM ultraligero **`happy-dom`** y **`@testing-library/react`**, descartando Jest (overhead de transpilación Babel/ts-jest) y difiriendo Playwright para pruebas E2E en servidor de staging.
     - Tiempos de ejecución totales sub-segundo: **70 tests pasando en ~670ms**.
  2. **Configuración y Alias de Ruta**:
     - Configuración en `vitest.config.mts` mapeando `@/` a `./src` y habilitando transformación JSX automática con el compilador `oxc` de Vite/Vitest.
     - Scripts npm estandarizados: `npm test` (`vitest run`), `npm run test:watch`, `npm run test:coverage` y `npm run validate` (`tsc --noEmit && vitest run`).
  3. **Mocks de Hardware y Plataforma (`tests/setup.ts`)**:
     - Emulación de Web Audio API (`MockAudioContext`, nodos de ganancia, osciladores con rampas de frecuencia lineales y exponenciales, y filtros `biquadFilter`).
     - Mock global no invasivo de Firebase para aislar pruebas de contexto y asegurar determinismo sin depender de conectividad a la nube ni claves de API en CI.
  4. **Desacoplamiento de Lógica de Negocio (Domain-Driven Refactor)**:
     - Se extrajeron las constantes de cuota `FREE_TIER_LIMITS` desde el componente React `SettingsContext.tsx` hacia un módulo puro de TypeScript `src/lib/business/freeTierLimits.ts`, re-exportándolo en `SettingsContext` y `VesselContext` para mantener 100% de compatibilidad regresiva con los 76 componentes existentes.
  5. **Cobertura en Dos Capas (70 tests automatizados)**:
     - *Capa Unitaria (51 tests):*
       - `cryptoUtils.test.ts` (13 tests): NIST SHA-256, salts criptográficos, protección contra timing attacks (`timingSafeEqual`), y detección/corrección de bug real en normalización de casing de hashes.
       - `GeospatialEngine.test.ts` (10 tests): Geohash (precisión 5, 7, 8), bounding boxes, cálculo Haversine geodésico y niveles de discretización anti-triangulación.
       - `BatteryStateEngine.test.ts` (8 tests): 4 modos dinámicos (`foreground_active`, `eco_saver`, `passive_geofence`, `background_coarse`), frecuencias de muestreo (30s vs 300s vs 0s) y suscripciones.
       - `freeTierLimits.test.ts` (9 tests): Cuotas de 1 galería pública, 1 bóveda privada, 10 fotos por álbum, y bypass para usuarios Unlimited.
       - `translations.test.ts` (11 tests): Paridad profunda 1:1 entre diccionarios `es` y `en` (cero claves faltantes), validación de strings no vacíos y formateo de distancia métrico/imperial.
     - *Capa de Integración (19 tests):*
       - `SafetyContext.test.tsx` (7 tests): Armado/desarmado del Guardián Silencioso, validación de PIN, coacción (Duress) y alternancia de pantalla de camuflaje.
       - `LogisticsHotspots.test.tsx` (4 tests): Check-in optimista, check-out seguro sin decrecer bajo 0 y preservación de estado local.
       - `DiaryTestimonials.test.tsx` (8 tests): Ciclo de vida de testimonios consensuados, seguimiento preventivo Doxy-PEP (24h/72h) y CRUD de entradas de diario.
  6. **Invariante de Servidor Dev**:
     - Se mantiene la prohibición estricta de ejecutar `next build` en caliente mientras el servidor de desarrollo esté activo en el puerto 3001, validando la integridad mediante `npm run typecheck` (`tsc --noEmit`) y `npm test`.
- **Motivación**: Eliminar la deuda técnica crítica de "cero tests automatizados" detectada en la auditoría inicial de Vibe Coding, asegurando que las reglas de negocio, algoritmos criptográficos y de privacidad espacial nunca sufran regresiones silenciosas en producción.

### [ADR-069] · [2026-09-06 21:15] Fase 5: Estandarización de Design System & Primitivas UI Atómicas (P3): BrutalistButton, BrutalistModal, TacticalBadge, BrutalistInput y Descomposición del Visual Monolith ProtocolView
- **Decisión**:
  1. **Creación de la Biblioteca de Primitivas Atómicas (`src/components/ui/`)**:
     - `BrutalistButton.tsx`: Primitiva universal con 5 variantes semánticas (`primary`, `danger`, `secondary`, `ghost`, `outline`), garantía estricta de touch targets mínimos de 44px (`min-h-[44px]` y tamaño `icon` con `w-11 h-11 min-w-[44px] min-h-[44px]`), y cumplimiento incondicional de los 5 estados obligatorios del sistema (Default, Hover, Active:scale-[0.96], Focus-visible:ring-2, Disabled:opacity-40). Soporta retroalimentación acústica mediante `SubBassAudioEngine` (`pulse`, `subbass`, `vault`) y estados de carga con spinner SVG.
     - `TacticalBadge.tsx`: Insignia semántica táctica con backdrop blur y 5 variantes de color vinculadas a la paleta brutalista (`amber`, `blood`, `emerald`, `purple`, `neutral`), con indicador de pulso luminoso opcional (`animate-ping`).
     - `BrutalistModal.tsx`: Shell modal accesible con `role="dialog"`, bloqueo reactivo de scroll en body, escucha global de tecla Escape, botón de cierre táctil ergonómico de 44x44px y cierre por clic en backdrop.
     - `BrutalistInput.tsx`: Campo de formulario accesible con altura táctil mínima de 44px, estados visuales coherentes, anillo de foco `ring-rawAmber`, soporte de iconos tácticos e indicadores de error.
  2. **Modularización del Monolito Visual `ProtocolView.tsx`**:
     - Se redujo el archivo de 1.761 líneas a ~360 líneas limpias, extrayendo las sub-pestañas monolíticas hacia componentes independientes bajo `src/components/account/tabs/`:
       - `BioTab.tsx`: Formulario de datos corporales, identidad, deseos, intenciones y radar on-the-clock.
       - `AlbumsTab.tsx`: Gestor de galerías públicas y privadas (`UserAlbumManager`).
       - `KinksTab.tsx`: Matriz ciega de afinidad sexual confidencial (`KinkMatrix`).
       - `ReputationTab.tsx`: Verificación de identidad digital, protocolo anti-ghost y testimonios consensuados.
       - `BoundariesTab.tsx`: Gestión de privacidad de ubicación, anti-triangulación y protocolos de desconexión gradual.
     - Se corrigió el espaciado en la cabecera editorial (`pr-12 sm:pr-28`), previniendo solapamientos en pantallas móviles entre el botón flotante de Configuración y el selector de edición de nombre.
  3. **Estandarización de Modales Secundarios**:
     - `SafetyBeaconModal.tsx`: Migrado a `BrutalistModal` y `BrutalistButton`, inputs ergonómicos de 44px y voseo rioplatense ("Intentá nuevamente").
     - `DuoLinkModal.tsx`: Migrado a `BrutalistModal` y `BrutalistButton`, reemplazo de tuteo neutro ("TÚ", "Vincula") por voseo rioplatense estricto ("VOS", "Vinculá").
     - `SpikedDrinkAlertModal.tsx`: Botón de cierre ampliado de 32px a 44x44px accesible, botón de emisión de alerta con `BrutalistButton`, listeners de Escape y scroll lock.
     - `UnlimitedPaywallModal.tsx`: Botón de cierre de 44x44px, selectores de pase nocturno y membresías con altura táctil mínima de 44px, botones de acción `BrutalistButton` y voseo rioplatense ("Navegá", "Creá", "Conocé", "Mirá", "Cancelá", "Ya tenés").
  4. **Suites de Pruebas Unitarias para Componentes UI**:
     - Se implementaron 4 archivos de test en `tests/unit/ui/` (`BrutalistButton.test.tsx`, `BrutalistModal.test.tsx`, `TacticalBadge.test.tsx`, `BrutalistInput.test.tsx`), alcanzando un total de 12 suites y 90 tests automatizados (100% passing en 980ms).
- **Motivación**: Elevar la interfaz de VESSEL del nivel legado Tier 2 a Tier 1 Impeccable, erradicar el último monolito visual del cliente, asegurar la accesibilidad táctil en campo móvil con touch targets mínimos de 44px y afianzar la consistencia semántica, acústica y lingüística del producto.

### [ADR-070] · [2026-09-07 00:50] Alcance Táctico de 1.0 km y Modelo Híbrido de Monetización en Pestaña Cerca
- **Decisión**:
  1. **Radio Local Inmediato (<= 1.0 km / 1000m)**:
     - Preservar la experiencia gratuita al 100% para encuentros carnales locales inmediatos en un radio de hasta 1.0 km (Google S2 Cell Level 14 discretizado). Visualización nítida y apertura directa de Darkroom Chat sin restricciones.
  2. **Alcance Táctico Remoto (> 1.0 km)**:
     - **Intriga Táctica Visual**: En `ProfileCard` y `ProfileDetailModal`, la fotografía del perfil se renderiza con un filtro cinematográfico calibrado (`blur-[8px]` y trama de scanlines tácticas), protegiendo la identidad facial y despertando curiosidad erótica.
     - **Insignia Remota**: Badge ámbar con pulso luminoso en vivo `🛰️ REMOTO` y prefijo satelital en la distancia (`🛰️ 1.8 km`).
     - **Biografía Clasificada**: La declaración de perfil se reemplaza por barras de censura confidencial (`████████`) con invitación al upgrade.
     - **Pulsos Cinéticos Gratuitos**: El botón de pulso (1-tap) permanece 100% funcional y gratuito para enviar y recibir atracción a distancia.
     - **Desbloqueo de Chat por Sintonía Mutua**: Si ambos usuarios se enviaron o devolvieron un pulso recíproco (`hasMutualPulse`), el botón de chat se enciende con halo verde esmeralda (`🔥 Sintonía Mutua`) y permite chatear gratis sin pagar membresía.
     - **Acceso Inmediato VESSEL UNLIMITED (Skip the Line)**: Si no hay sintonía mutua, el botón de chat muestra un candado dorado táctico (`🔒`) que lanza el `UnlimitedPaywallModal` destacando el beneficio de Transmisión Satelital de Largo Alcance (>1 km). Los miembros con `VESSEL UNLIMITED` acceden a perfiles a cualquier distancia de forma 100% nítida y con chat inmediato.
- **Motivación**:
  Equilibrar la retención de usuarios cotidianos y el efecto red local (acción inmediata sin fricción) con un embudo de monetización basado en el deseo y la intriga táctica, incentivando el juego de pulsos mutuos y premiando la suscripción de pago con el superpoder de chatear de inmediato a cualquier distancia sin esperas.

### [ADR-071] · [2026-09-07 01:05] Unificación de Píldora de Telemetría Superior e Interfaz Contextual en ProfileCard
- **Decisión**:
  1. **Supresión del Badge Superior Izquierdo en Perfiles Distantes**:
     - Retirar el badge flotante `SEÑAL REMOTA` de `absolute top-2 left-2`, reservando la esquina superior izquierda exclusivamente para el badge propio del usuario (`⭐ VOS`) o el estado de urgencia inmediata (`⚡ YA` on-the-clock).
  2. **Consolidación en Píldora Superior Derecha**:
     - Unificar en un único elemento interactivo táctil la información de estado corporal (dot de color animado), ícono de satélite `🛰️`, distancia discretizada Google S2 y tag táctico `REMOTO`.
  3. **Popover Contextual de Telemetría (`isTelemetryOpen`)**:
     - Al presionar la píldora superior, desplegar un visor interno no intrusivo con auto-cierre a los 8 segundos y exclusión mutua con la cápsula de indicadores inferior (`isCapsuleOpen`), que detalla explícitamente el significado de los tres ejes:
       a) **Estado Corporal**: Dot cromático y significado ("Pinta algo ya" / "En una" / "De incógnito").
       b) **Distancia**: Cifra y explicación de la ofuscación espacial Google S2 (~152m) para evitar triangulación.
       c) **Alcance de Radar**: Detalle de señal local (encuentro libre) vs remota (>1.0 km, con pulsos libres y chat vía Sintonía Mutua o VESSEL UNLIMITED).
       d) **Alerta Sentinel**: Reporte preventivo si el perfil tiene marcas comunitarias.
- **Motivación**:
  Resolver la colisión geométrica y corte de texto en tarjetas estrechas (~140-180px) de grillas móviles de 2 o 3 columnas, y eliminar la opacidad o confusión cognitiva del usuario frente a íconos crípticos sin explicación accesible.

### [ADR-073] · [2026-09-08 01:15] Unicidad de Codenames, Borde Neón Fucsia Giratorio para Miembros Pagos, Gradiente Calibrado & Verificación en Cápsula
- **Decisión**:
  1. **Unicidad Canónica y Deduplicación de Alias**:
     - Centralizar la comprobación O(1) de unicidad en `identityDeduplicationService.ts` (`checkCodenameAvailability`, `claimCodename`, `releaseCodename`) con normalización en mayúsculas (`trim().toUpperCase()`) y almacenamiento de índices atómicos en `vessel_unique_identities`.
     - Exigir validación antes de crear cuentas en `registerWithEmail`, generar sufijos no colisionantes deterministas para Google Auth en `ensureUserDocInFirestore`, y bloquear apropiación indebida de nombres en la edición inline de `ProtocolView.tsx`.
     - Retroalimentación en tiempo real con debounce en `AuthModal.tsx` (`✓ DISPONIBLE` / `✕ NO DISPONIBLE`).
  2. **Borde Neón Fucsia Giratorio para Miembros Pagos (Border Beam)**:
     - Detectar perfiles con plan activo (`userPlan === 'unlimited'` / `'pro'`, `isUnlimited` o usuario local Unlimited).
     - Diseñar animación continua `spin-slow` (7s linear infinite) con conic-gradient multicromático fucsia neón (`#ff007f`, `#ff2a85`, `#e879f9`) implementada vía `mask-composite: exclude` en GPU, complementada con resplandor perimetral `border-fuchsia-500/50 shadow-[0_0_25px_rgba(255,0,127,0.3)] ring-1 ring-fuchsia-500/50`.
  3. **Gradiente Inferior Calibrado de Legibilidad**:
     - Ajustar la capa inferior en `ProfileCard.tsx` a `h-[46%] bg-gradient-to-t from-black via-black/92 via-55% to-transparent`.
     - Lograr contraste WCAG AAA para la tipografía sobre fotografías claras/blancas, conservando el 54% superior de la imagen completamente limpio, nítido y sin gradientes.
  4. **Métodos de Verificación en la Píldora de Protocolo**:
     - Extender `VerificationMethod` para soportar `"email"` y `"phone_sms"` además de biometría, documento y Google.
     - Mostrar chip de verificación de primera clase (`✓ MAIL`, `✓ SMS`, `✓ BIO`, `✓ ID`, `✓ GOOGLE`) dentro de la cápsula de protocolo, articulado junto al protocolo táctico (`⏱️ PUNTUAL`, `🫂 MIMOS`).
- **Motivación**:
### [ADR-074] · [2026-09-08 01:25] Animación Continua de Borde Neón Fucsia por GPU & Arquitectura Elástica Anti-Desborde en Píldora de Protocolo
- **Decisión**:
  1. **Independencia de Animación Rotativa en CSS Puro**:
     - Diagnóstico de congelamiento: Tailwind JIT no generaba `@keyframes spin-slow` si las clases de utilidad no se encontraban en el árbol de componentes escaneado del home.
     - Solución técnica: Declaración directa de `@keyframes border-beam-spin` en `globals.css` utilizando traslación geométrica centrada `transform: translate(-50%, -50%) rotate(0deg)` a `rotate(360deg)` sobre un elemento cuadrado `aspect-ratio: 1/1` de 250% del ancho. Animación a 8 segundos continuos lineales y GPU `will-change: transform`.
  2. **Arquitectura Elástica y Anti-Corte de la Píldora de Protocolo**:
     - Separación de responsabilidades: La píldora exterior colapsada en la tarjeta responde exclusivamente a las dos preguntas inmediatas de decisión (Intención: `⏱️ PUNTUAL` + Confianza: `✓ BIO`).
     - Contención espacial: Si coinciden Protocolo y Verificación (`hasBothPrimary`), los indicadores secundarios (AntiGhost, Kinks, Bóveda, Audio) se agrupan elásticamente en un contador numérico táctico `+N`, asegurando un ancho total menor a 125px que entra holgadamente en el ancho móvil de la tarjeta (~160px).
     - Se eliminó `flex-shrink-0` y se aplicó `max-w-full overflow-hidden` con `whitespace-nowrap` en todos los chips internos.
  3. **Reestructuración del Popover Táctico Interno**:
     - Al presionar la píldora, la ficha modal interna coloca en la parte superior la explicación humana completa del Protocolo de Encuentro seleccionado (qué esperar de la cita), seguida por el sello y método de verificación, membresía VIP, métricas de respeto Anti-Ghost y afinidad.
- **Motivación**:
  Eliminar el bug de recorte y desbordamiento visual de la píldora en tarjetas móviles, asegurando legibilidad sin sobrecargar la interfaz a simple vista, y garantizar que la rotación del borde neón nunca se detenga independientemente de la purga de estilos de Tailwind.

### [ADR-075] · [2026-09-08 11:28] Rediseño Integral de "Diario": Dashboard Táctico de Encuentros & Reputación Bilateral
- **Decisión**:
  1. **Re-rotulado y Renombramiento**:
     - Sustitución de la etiqueta y concepto "Diario" por **"Encuentros"** en Bottom Nav y **"Bitácora // Encuentros"** en cabecera táctica con icono `UserCheck`.
  2. **Eliminación de la Vista de Calendario y Sub-pestañas Fragmentadas**:
     - Retiro completo de `SmartCalendarGrid` (calendario mensual tradicional de oficina) y de las sub-pestañas fragmentadas (`calendar`, `timeline`, `insights`).
     - Creación de un Dashboard continuo con Bento Grid de 4 KPIs superiores (Total encuentros, Respect Karma, Calificación de usuarios sobre mí, Tasa de repetición/química).
  3. **Módulo "Valoraciones de la Comunidad Sobre Mí" (Doble Consentimiento)**:
     - Integración de testimonios recibidos con foto/avatar de quien evaluó y enlace directo a su perfil, estrellas, tags comunitarios otorgados y switch de visibilidad (`Público en perfil` vs `Privado`).
  4. **Feed Cronológico con Caras y Acceso Directo**:
     - Tarjetas de encuentros con foto grande (56px), semáforo de disponibilidad corporal (`open`/`occupied`/`dormant`), acceso 1-tap al expediente de perfil (`setSelectedProfile`), notas confidenciales protegidas por AES-256 y protocolos de salida.
  5. **Filtrado Avanzado por Fecha & Salud Preventiva**:
     - Presets táctiles en 1-tap (7d, 30d, año), selector de rango personalizado (`Desde`/`Hasta`), buscador en tiempo real, Botiquín Doxy-PEP integrado y exportador JSON local-first.
- **Motivación**:
  Alinear la experiencia de registro con el ADN brutalista y táctico de VESSEL, eliminando la fricción de interfaces tradicionales de oficina y transformando los encuentros en un centro de telemetría, reputación y seguridad comunitaria.

### [ADR-076] · [2026-09-08 11:42] Auditoría Impeccable UI & Prevención de Desborde en Cabecera de Encuentros
- **Decisión**:
  1. **Alineación Geométrica de Ancho Máximo**:
     - Incorporar la restricción `w-full max-w-4xl mx-auto` al contenedor raíz de `DateDiaryView.tsx` para garantizar coincidencia milimétrica con la cabecera del sistema (`BrutalistHeader`) y la barra inferior de navegación (`BrutalistNav`).
  2. **Cápsula Dock Táctica para Herramientas Secundarias**:
     - Agrupar los botones utilitarios (`Doxy-PEP`, `Alerta ITS` y `Exportar JSON`) en un dock de cápsula integrado (`bg-black/60 border border-white/10 backdrop-blur-md`) con divisores verticales de 1px e iconos vectoriales `HeartPulse`, `ShieldAlert` y `Download`.
  3. **Erradicación de Colisión y Desborde en Botón Principal**:
     - Reemplazar la directiva rígida `sm:flex-nowrap` por un diseño flexible y elástico (`flex-col xl:flex-row`), aislando el botón principal `+ DOCUMENTAR ENCUENTRO` con `whitespace-nowrap flex-shrink-0` y aplicando `overflow-hidden relative` en la tarjeta de cabecera.
  4. **Calibración Tipográfica de Telemetría (Impeccable UI)**:
     - Formatear la calificación recibida a 1 decimal estricto (`averageReceivedRating.toFixed(1)` -> `★ 5.0 / 5.0`), eliminando la visualización trunca `★ 5 / 5.0`.
  5. **Estilización Dark Luxury en Controles de Reseñas**:
     - Incorporar scroll horizontal sin barras (`overflow-x-auto no-scrollbar`) en el ribbon de tags y rediseñar los botones de visibilidad `[Ocultar] / [Hacer Público]` con bordes de alto contraste e iconos dinámicos `Eye` y `EyeOff`.
- **Motivación**:
  Cumplir rigurosamente con los estándares de diseño Impeccable UI, eliminando artefactos visuales de desbordamiento en anchos de pantalla estrechos o medianos y asegurando una presentación táctica de grado militar.

### [ADR-077] · [2026-09-08 12:15] Erradicación de Vista Radar por Redundancia Espacial con la Matriz & Poda de Código Muerto
- **Decisión**:
  1. **Depuración del Modelo de Navegación**:
     - Reducir `ActiveNavView` en `src/types/vessel.ts` a 5 vistas esenciales: `"grid" | "pulses" | "chat" | "diary" | "account"`.
  2. **Reconfiguración Ergonómica de Barra Inferior (`BrutalistNav.tsx`)**:
     - Migración de `grid-cols-6` a `grid-cols-5`, aumentando el área táctil de cada pestaña en un ~20%, optimizando la ergonomía en dispositivos móviles con una sola mano.
     - Retiro del ícono `Radio` y del badge de ping táctico de radar.
  3. **Purga de Archivos y Componentes Obsoletos**:
     - Eliminación física de `src/components/radar/RadarSweep.tsx` (~850 líneas, 46.4 KB) y `src/components/radar/TacticalHotspotsOverlay.tsx` (160 líneas, 6.5 KB), eliminando más de 52 KB de scripts y animaciones continuas de canvas/DOM innecesarias.
  4. **Limpieza Quirúrgica de Accesos Rápidos Redundantes**:
     - Eliminación del botón de radar en la barra de búsqueda de `ProfileGrid.tsx`.
     - Reemplazo de los accesos a radar en estados vacíos y cabeceras de `PulsesView.tsx` y `DarkroomListView.tsx` por accesos directos coherentes a la Matriz (`grid`) ("Explorar Cerca" / "Explorar Perfiles").
     - Retiro del import dinámico de `RadarSweep` y del bloque condicional en `src/app/page.tsx`.
  5. **Saneamiento Bilingüe en `translations.ts`**:
     - Supresión de las claves `nav.radar` y de los bloques completos `radar: { ... }` tanto en `es` como en `en`, manteniendo 100% de paridad y pasando todos los tests de i18n.
  6. **Preservación de Infraestructura Táctica de Movilidad**:
     - Se mantienen íntegros y operativos los componentes de seguridad y logística táctica en `src/components/radar/` (`EnRouteBanner.tsx`, `EnRouteTrackerModal.tsx`, `GeoBatteryModal.tsx`, `TravelModeModal.tsx`), requeridos para el seguimiento de citas en curso y ahorro de batería.
- **Motivación**:
  La Matriz de perfiles ya informa la distancia relativa y ofuscada por celdas Google S2 (~152m) de cada contacto en tiempo real. La pantalla de barrido circular de radar duplicaba esta funcionalidad, consumía recursos gráficos y sobrecargaba la barra de navegación con 6 opciones estrechas. Su eliminación otorga una interfaz más directa, liviana y táctil.

### [ADR-078] · [2026-09-08 12:30] Nueva Paleta Cromática Dark Luxury / Queer & Arquitectura Desacoplada del Header (Impeccable UI)
- **Decisión**:
  1. **Des-Grindrización Cromática Radical**:
     - Desplazar `rawAmber` (`#E5A93C`, amarillo ámbar similar a Grindr) como color primario del sistema.
     - Introducir **`electricViolet`** (`#8B5CF6`, glow `#A78BFA`, dim `#6D28D9`) como color primario de marca, selecciones activas, navegación y botones principales. El violeta eléctrico recupera la herencia queer/lavanda y la estética de club electrónico berlinés (Berghain/Dark Luxury), rompiendo todo vínculo visual con Grindr.
     - Preservar **`bloodNeon`** (`#E61937`) para el logo oficial de VESSEL, alertas críticas, PIN Rendezvous y estados de urgencia/sesión.
     - Introducir **`mintNeon`** (`#10B981`) para el estado Real, verificación 3D y estados disponibles.
     - Relegar tonos dorados a **`champagneGold`** (`#F59E0B`), de uso exclusivo para insignias y coronas de membresía VESSEL UNLIMITED.
  2. **Reestructuración de la Cabecera en 3 Bloques con Modelos Mentales Desacoplados**:
     - **Bloque 1 (Barra de Sistema & Seguridad - `BrutalistHeader`)**: Logo con resplandor + Badge TEST/REAL + Alertas críticas vivas bajo demanda (PIN / Guardián) + Cápsula de Usuario limpia (perfil, verificación, Unlimited) + Controles tácticos (Sonido / Sigilo). Se eliminó la congestión de 10 iconos apretados en mobile.
     - **Bloque 2 (Consola de Emisión Personal "Tu Señal" - `StatusToggle`)**: Rediseño integral como consola de cabina táctica con encabezado visible permanente `TU SEÑAL EN EL RADAR` con micro-led de emisión en vivo. El segmented control unifica `🟢 DISPONIBLE (Pinta algo ya)`, `🔴 EN UNA` y `🟣 INCÓGNITO`, integrando el interruptor `⚡ BOOST 60M` de visibilidad personal, eliminando la confusión donde los usuarios creían que era un filtro de búsqueda.
     - **Bloque 3 (Exploración y Filtros del Radar - `ProfileGrid`)**: Barra de búsqueda con placeholder descriptivo + botón de filtros avanzados con contador numérico + píldoras de filtrado rápido con prefijos y nombres explícitos de consulta a terceros (`✨ Todos`, `⚡ En Boost`, `🟢 Solo Disponibles`, `🏠 Con Lugar`, `🛡️ Solo Verificados`).
  3. **Actualización de Componentes Core**:
     - Adaptación de `BrutalistButton.tsx`, `BrutalistNav.tsx`, `BrutalistInput.tsx`, `TacticalBadge.tsx`, `ProfileCard.tsx` y `page.tsx` a la nueva jerarquía de tokens.
- **Motivación**:
  Eliminar el sesgo cognitivo de los usuarios que percibían a VESSEL como "un clon de Grindr con fondo negro" y erradicar la confusión recurrente donde los usuarios tocaban "Pinta algo ya" creyendo filtrar la lista cuando en realidad estaban alterando su propio estado corporal ante toda la red.

### [ADR-079] · [2026-09-08 14:15] Purga Total de Clases Residuales rawAmber y Estandarización de Contraste Accesible WCAG AAA (Dark Luxury / Berlin Queer)
- **Decisión**:
  1. **Erradicación Exhaustiva de `rawAmber` en Todo el Árbol de Componentes**:
     - Se realizó una auditoría y saneamiento integral en más de 25 componentes y modales secundarios y administrativos que conservaban referencias duras a `rawAmber`, `shadow-amber-glow` o selectores residuales.
     - Componentes saneados: `SendMediaModal.tsx`, `ChatMediaViewerModal.tsx`, `BoundaryManagerModal.tsx`, `app/admin/page.tsx`, `AdminHeader.tsx`, `AdminNav.tsx`, `DashboardOverviewTab.tsx`, `UserManagementTab.tsx`, `MembershipsTab.tsx`, `StaffManagementTab.tsx`, `AuditLogsTab.tsx`, `ModerationTab.tsx`, `NightlifeEventsModal.tsx`, `ClubFloorRadarModal.tsx`, `OpticalBeaconModal.tsx`, `AfterHoursModal.tsx`, `MissedConnectionsModal.tsx`, `EventDetailModal.tsx`, `SafetyBeaconModal.tsx`, `HarmReductionModal.tsx`, `DuressPinSettingsModal.tsx`, `ItsExposureModal.tsx`, `DiaryInsights.tsx`, `DiaryTimeline.tsx`, `DateDiaryView.tsx`, `ProfileCard.tsx`, `ProfileDetailModal.tsx`, `ExitProtocolBadge.tsx`, `GeoBatteryModal.tsx`, `AppSettingsModal.tsx`, `AppModeModal.tsx`, `TacticalBadge.tsx`, `dossierCatalog.ts` y `DynamicFilterDrawer.tsx`.
  2. **Invariante de Accesibilidad WCAG AAA y Cero `text-black` en Botones**:
     - Se prohíbe terminantemente `text-black` sobre fondos oscuros o de acento violeta (`electricViolet`). Todos los botones y pestañas primarias activas implementan `bg-electricViolet text-white font-bold` (o `font-black`) con sombra volumétrica `shadow-violet-soft`.
     - Elementos de alta luminancia (`mintNeon`, `cyan-500`) utilizan `text-obsidian-deep font-black`.
     - Calificaciones con estrellas: icono de estrella en `text-amber-400 fill-amber-400` acompañado de dígitos/etiquetas en `text-white font-bold`.
     - Baliza Óptica (`OpticalBeaconModal.tsx`): migrado el modo de destello nocturno de "ámbar" a "violeta" (`strobeMode: "violet"`) con `bg-electricViolet text-white`, manteniendo la coherencia de la cultura clubber berlinesa.
  3. **Verificación Estricta en Caliente**:
     - `npm run typecheck` (`npx tsc --noEmit`) verificado con 0 errores de TypeScript.
     - Preservación estricta de la regla de no ejecutar `npm run build` en caliente con el servidor de desarrollo activo.
- **Motivación**:
  Cerrar la brecha de inconsistencia visual detectada en modales tácticos y pantallas de administración para consolidar una experiencia de usuario 100% cohesionada bajo la estética Dark Luxury / Berlin Queer, eliminando vestigios amarillos y asegurando legibilidad óptica sin concesiones en cualquier condición de iluminación.

### [ADR-080] · [2026-09-08 14:40] Overhaul Darkroom Chat Desktop/Mobile, Separadores Semánticos `SectionHeroHeader` y Suite de Micro-Interacciones Cinéticas
- **Decisión**:
  1. **Descompresión Estricta del Header de Darkroom Chat**:
     - Estructuración en 2 líneas jerárquicas limpias: Línea 1 dedicada exclusivamente a Identidad Primaria (Alias/Nombre completo sin truncar, edad `· 29`, badge de verificación compacto y badge de karma). Línea 2 dedicada a Telemetría Táctica (`Rol • Distancia • Hospedaje` + píldora `⚡ YA`).
     - Tapping sobre el avatar o bloque de identidad abre directamente el modal de ficha completa del perfil.
  2. **Arquitectura Responsiva Desktop para Darkroom (`max-w-5xl`)**:
     - Adaptación del modal de chat de un viewport móvil estrecho (`max-w-lg`) a una ventana completa de escritorio (`max-w-4xl lg:max-w-5xl md:h-[92vh]`) con Desktop Tactical Companion integrado (`hidden lg:flex w-80`) que expone foto, Karma Score, suite táctica de 1-tap (Pre-Flight, ETA, SOS, Diario, Ficha) y estado de acuerdos mutuos.
  3. **Sistema de Separadores de Sección Semánticos (`SectionHeroHeader`)**:
     - Creación de un componente estandarizado con 6 variantes cromáticas (`violet`, `mint`, `blood`, `amber`, `cyan`, `neutral`), gradiente de borde superior y acciones contextuales, desplegado en DateDiaryView, PulsesView, ProtocolView, BioTab, KinksTab, ReputationTab y BoundariesTab.
  4. **Suite de Micro-Interacciones Cinéticas**:
     - `BrutalistButton` con gestión reactiva de estados `isSaving` (spinner y bloqueo) e `isSuccess` (morph a checkmark y audio `playSuccess()`).
     - Animación de despegue de mensajes con vector de avión (`animate-plane-launch`).
     - Rotación táctica de candado para conmutación de retención (`animate-lock-rotate`).
     - Onda de pulso expansiva radial (`animate-pulse-wave`) y rebote en reacciones de rol en `ProfileCard` y `PulsesView`.
### [ADR-081] · [2026-09-08 15:10] Modo Desktop en ProfileDetailModal, Alto Contraste WCAG en Green Flags, Depuración de JSON y Elevación Radiante de CTAs
- **Decisión**:
  1. **Arquitectura Desktop Editorial en `ProfileDetailModal.tsx`**:
     - Expansión responsiva del contenedor de `max-w-lg` a `w-full max-w-lg md:max-w-4xl lg:max-w-5xl xl:max-w-6xl h-full md:h-[90vh] md:max-h-[920px] md:rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)]`.
     - Despliegue en 2 columnas independientes en desktop (`md:flex-row`):
       - **Columna Izquierda (~42%)**: Hero carrusel fotográfico con chevrons flotantes en hover, tira de thumbnails para salto directo, overlay identitario, HUD táctico de 4 pilares, tarjeta sensorial unificada de Audio (Voice Vibe, Audio Note, Clima Sonoro) y medidor carnal directo (`FillMeter`).
       - **Columna Derecha (~58%)**: Banner táctico de distancia/sintonía, Suite Táctica del Encuentro (Liveness, On-The-Clock, Kink Matrix, Hospedaje, Salida, Pre-Flight, En-Route), Dossier confidencial con flags de alto contraste, estadísticas físicas/VIH, deseos, intenciones, límites, bio, testimonios y media vault.
       - **Dock Inferior Persistente**: Barra de acción fija en la base con botones táctiles de pulso cinético, PIN de encuentro con etiqueta descriptiva en desktop, diario y botón principal de chat / pase Unlimited.
  2. **Invariante de Contraste WCAG AAA en Green Flags (`ProfileDossierSection.tsx`)**:
     - Sustitución de `bg-mintNeon text-obsidian-deep` por `bg-emerald-500/25 text-emerald-100 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] font-bold ring-1 ring-emerald-400/40`.
     - Ratio de contraste óptico superior a 10:1 sobre fondos obsidian, garantizando legibilidad total tanto en modo normal como en alto contraste.
  3. **Depuración de Botón JSON y Código Muerto (`DateDiaryView.tsx`)**:
     - Eliminación del botón exportador `JSON`, separador de barra, handler `handleExportJson`, estado reactivo `exportToastVisible`, banner toast y el ícono `Download` no utilizado.
  4. **Elevación Radiante de CTAs Nucleares**:
     - Incorporación de la variante `amber` en `BrutalistButton.tsx` (`bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-obsidian-deep hover:from-amber-400 hover:to-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.6)] border border-amber-300 font-black`).
     - Botón "ACTIVAR ON-THE-CLOCK (60 MINUTOS)" en `BioTab.tsx` actualizado a `variant="amber" size="lg"` con resplandor dorado y animación pulsante de rayo.
     - Botón de membresía Unlimited en `UserAlbumManager.tsx` potenciado con gradiente violeta eléctrico, corona dorada pulsante y sombra perimetral de alta atracción visual.
- **Motivación**:
  Resolver de manera definitiva las inconsistencias de ergonomía en pantallas grandes donde la ficha de usuario quedaba confinada a una columna estrecha de teléfono móvil, garantizar la legibilidad universal en los acuerdos tácticos de los usuarios, limpiar controles técnicos innecesarios para el usuario final (botón JSON) y guiar la atención hacia las acciones de mayor valor e inmediatez del producto.

### [ADR-082] · [2026-09-08 15:15] Rediseño de Baliza Óptica en Fucsia Neón (Border Beam Identity) y Supresión de Pantallas Negras
- **Decisión**:
  1. **Alineación Cromática con el Border Beam Fucsia de VESSEL**:
     - Se vinculó el color del faro óptico nocturno (`OpticalBeaconModal.tsx`) al fucsia neón de alta saturación (`#ff007f`, `#ff2a85`) del borde animado giratorio de las tarjetas de perfil (`.border-beam-fuchsia`), asegurando identidad visual y máxima penetración lumínica en discotecas y pistas oscuras.
  2. **Erradicación de la Pantalla en Negro Muerto**:
     - Se eliminó la alternancia hacia negro (`bg-black`) que dejaba el teléfono apagado el 50% del tiempo. Los modos pulsantes ahora alternan entre fucsia neón de pico (`#ff007f`) y fucsia profundo luminoso (`#500028`) o blanco rave, garantizando emisión de luz ininterrumpida.
  3. **Marco Giratorio `border-beam-fuchsia` Perimetral**:
     - Inclusión del haz perimetral giratorio alrededor del marco del modal, creando un marco de energía cinético alrededor de la pantalla.
  4. **Modo Fucsia Continuo (Linterna 100% Sólida)**:
     - Se introdujo un modo estático sin parpadeo para sostener la pantalla en alto de forma fija como un faro lumínico estable.
### [ADR-083] · [2026-09-08 15:20] Carga de Foto y Compresión Client-Side para Contactos Externos en Diario
- **Decisión**:
  1. **Integración de Foto Fisonómica en Contactos Externos (`CreateDiaryEntryModal.tsx`)**:
     - Permitir a los usuarios subir una fotografía o fisonomía de referencia al registrar o editar un encuentro con una persona que no forma parte de la matriz pública de VESSEL.
  2. **Compresión Local en Canvas Client-Side (`compressAvatarImage`)**:
     - Las imágenes tomadas con cámaras de smartphones (10-20MB en 4K) son redimensionadas a un tamaño máximo de 640x640 píxeles y exportadas a WebP/JPEG optimizado (~30-50KB).
     - Esto garantiza que el almacenamiento local (`localStorage`) no se desborde (`QuotaExceededError`) y que la aplicación funcione de manera completamente autónoma y offline sin requerir subidas pesadas a red.
  3. **Preservación de la Privacidad por Diseño (Privacy-by-Design)**:
     - Las fotos cargadas para contactos externos se guardan exclusivamente en el almacenamiento local y cifrado del dispositivo del usuario y jamás son emitidas a servidores públicos ni compartidas con otros perfiles.
  4. **Presets Tácticos Opcionales**:
     - Se incorporaron 4 avatares cyberpunk preconfigurados para usuarios que deseen clasificar visualmente al contacto sin almacenar una foto facial real.
  5. **Propagación Integral en el Ecosistema del Diario**:
     - La foto se sincroniza automáticamente en el Timeline, Calendario Inteligente, ficha modal de contacto y edición retrospectiva de entradas.
### [ADR-084] · [2026-09-08 15:25] Terminología Intuitiva "Listo YA" y Jerarquía Comercial de Miembros en Matriz
- **Decisión**:
  1. **Sustitución de Terminología Confusa por "Listo YA"**:
     - Se abandonó el anglicismo "60M Boost" (asociado erróneamente a metros de distancia o micropagos de videojuegos) en favor del término coloquial del cruising/dating gay: **"Listo YA"** (`⚡ LISTO YA`).
     - Al estar activo, el temporizador muestra claramente los minutos restantes: `⚡ LISTO YA · 59m`.
     - Se sincronizaron las insignias de tarjeta de usuario (`⚡ LISTO YA`), el botón de filtro (`⚡ Listos YA`) y los diccionarios i18n (`translations.ts`).
  2. **Invariante Algorítmica de Prioridad Comercial en la Matriz (`ProfileGrid.tsx`)**:
     - Se fijó la regla de producto: **un usuario con membresía de pago (`isUnlimited` / `pro`) SIEMPRE se visualiza antes que un usuario estándar con boost/Listo YA**.
     - Estructura de 4 Tiers:
       - `Tier 4`: Miembro de pago con `Listo YA` activo (Posición máxima).
       - `Tier 3`: Miembro de pago (Visibilidad privilegiada constante, antes de cualquier cuenta free con boost).
       - `Tier 2`: Usuario estándar gratuito con `Listo YA` activo (Posición destacada por encima de los perfiles gratuitos normales).
       - `Tier 1`: Usuario estándar gratuito normal.
     - Este orden se aplica transversalmente en los tres modos de clasificación de la matriz (`distance`, `recent` y `affinity`).
- **Motivación**:
  Eliminar la ambigüedad conceptual para los usuarios finales y asegurar que la propuesta de valor comercial de la suscripción paga de VESSEL no sea canibalizada ni degradada por la funcionalidad efímera de disponibilidad inmediata.

### [ADR-085] · [2026-09-08 15:35] Anillo Dinámico Fucsia Neón con Depleción estilo Reloj para Botón "Listo YA"
- **Decisión**:
  1. **Alineación Cromática con la Identidad Fucsia Neón de las Tarjetas**:
     - Se dotó al botón táctico "Listo YA" (`StatusToggle.tsx`) del borde fucsia neón característico de las tarjetas de perfil VIP (`#ff007f`, `#ff2a85`), integrando un borde sutil en estado inactivo y un haz perimetral luminoso completo al activarse.
  2. **Mecánica de Depleción Radial estilo Reloj de 60 Minutos**:
     - El borde perimetral de 2px utiliza la técnica GPU de máscara estricta (`-webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask-composite: exclude`) sobre el botón con `rounded-xl`.
     - **Inicio Completo (100% / 360°)**: Al activar el modo, la totalidad del perímetro (360°) se ilumina en fucsia neón radiante con resplandor doble en drop-shadow.
     - **Depleción en Sentido Horario**: Conforme transcurren los 60 minutos, el borde se va apagando en sentido de las agujas del reloj (iniciando a las 12 en punto, 0° arriba). El sector recorrido por la manecilla `[0°, elapsedDegrees]` pasa a un track oscuro tenue (`rgba(255, 0, 127, 0.12)`), mientras que el punto exacto de la manecilla emite un destello blanco/rosa neón (`#ffffff` / `#ff2a85`) y el sector remanente `[elapsedDegrees, 360°]` continúa proyectando fucsia neón hasta apagarse por completo al llegar a 0m.
  3. **Refresco Angular y Ticker en Tiempo Real**:
     - Implementación de un intervalo de 1000ms en `StatusToggle.tsx` que recalcula el ángulo exacto cada segundo y muestra la cuenta regresiva tanto en minutos (`60m` ... `2m`) como en segundos durante el último minuto (`45s`).
- **Motivación**:
  Brindar una señal visual de tiempo transcurrido intuitiva, física e inmediata: el usuario percibe en una fracción de segundo cuánta disponibilidad le resta mediante la metáfora universal del cuadrante de un reloj sin tener que leer números pequeños.

### [ADR-086] · [2026-09-08 19:35] Rediseño Terminológico de la Consola de Presencia (Desambiguación "Disponible / Listo YA" y Erradicación de "En una")
- **Decisión**:
  1. **Desambiguación entre Estado de Presencia (`BodyState`) y Boost Temporal (`On-The-Clock`)**:
     - El encabezado del bloque pasa de "MI DISPONIBILIDAD" a **"MI ESTADO"** (`MY STATUS`), eliminando la redundancia terminológica.
     - El primer estado del segmented control pasa de "DISPONIBLE" a **"ACTIVO"** (subtítulo: *"Visible en radar"* / en inglés *"ACTIVE • Visible on radar"*) adoptando el ícono táctico `Activity` (pulso vital).
     - El botón lateral derecho retiene con exclusividad el término **"LISTO YA"** (`⚡ LISTO YA`), su ícono de rayo ⚡ y el reloj fucsia neón de 60 minutos. Con esto, el usuario entiende al instante que "ACTIVO" es su presencia habitual en la plataforma y "LISTO YA" es un potenciador de inmediatez para encontrarse en la próxima hora.
  2. **Sustitución Inequívoca de "En una" por "OCUPADO"**:
     - El estado corporal `occupied` pasa a rotularse como **"OCUPADO"** (subtítulo: *"No disponible"* / en inglés *"BUSY • Not available"*), eliminando de raíz la frase "En una", la cual en la jerga urbana y nocturna rioplatense posee una fuerte connotación asociada al consumo de sustancias psicoactivas o estados de evasión mental.
     - Sincronización completa en diccionarios `translations.ts` (`es` y `en`), `StatusToggle.tsx`, `ProfileCard.tsx`, `EditMockProfileModal.tsx`, `UserManagementTab.tsx` y `DashboardOverviewTab.tsx`.
- **Motivación**:
  Prevenir la fatiga de decisión y confusión de los usuarios entre dos botones de inmediatez aparente ("Disponible" vs "Listo YA") y salvaguardar la seriedad, seguridad y empatía del lenguaje de la plataforma erradicando dobles sentidos estigmatizantes o asociados a drogas.

### [ADR-087] · [2026-09-08 20:30] Sistema de Intereses de Género — Onboarding Progresivo con Filtrado Inteligente en Matriz
- **Decisión**:
  1. **Enfoque de Onboarding Progresivo (Opción C)**: Los intereses de género NO se incluyen en el formulario de registro (demasiada fricción) ni como filtro volátil de drawer (se pierde entre sesiones). Se implementa como un modal dedicado que aparece inmediatamente después del primer registro o login, con persistencia en el perfil del usuario.
  2. **Modelo de Datos Dual**: `orientation` (texto libre del perfil) + `genderInterests` (array tipado de preferencias del usuario). El matching usa ambos campos para máxima precisión.
  3. **Prioridad de Filtrado**: `DynamicFilterDrawer.genderInterests` (override temporal) > `myProfile.genderInterests` (persistente). Si ninguno está definido, se muestra todo.
  4. **Matching Inteligente**: `checkGenderInterestMatch()` analiza `genderIdentity` y `orientation` con normalización case-insensitive y keywords parciales (e.g., "binari", "queer", "fluido" → `non_binary`).
  5. **Default "Todos"**: Si el usuario no selecciona intereses o cierra el modal, el valor por defecto es `["all"]` → sin filtrado. Inclusivo por defecto.
- **Motivación**:
  En una app de encuentros entre hombres (cis, trans, NB), el usuario necesita control sobre a quiénes ve en su radar sin que esto sea una barrera de entrada al registro. El onboarding progresivo post-registro reduce la fricción inicial, permite una decisión informada (el usuario ya entiende qué es la app), y la persistencia en perfil garantiza que la preferencia sobreviva entre sesiones sin re-configuración.
- **Descartado**:
  - **Opción A (En el registro)**: Suma campos a un formulario que debe ser mínimo. Riesgo de abandono.
  - **Opción B (Solo drawer)**: El filtro se resetea al cerrar sesión. No hay memoria de preferencia. UX frustrante.

### [ADR-088] · [2026-09-19 19:05] Auditoría Integral, Saneamiento de Inconsistencias y Poda Inteligente a 27 Skills
- **Decisión**:
  1. **Armonización de Reglas de Agente & Fast-Path**:
     - Corrección en `.agents/rules/antigravity_global_rules.md` (§6): Se sustituyó la directiva contradictoria `npm run build` por `npm run typecheck` (o `npx tsc --noEmit`) para la vía rápida, respetando la prohibición taxativa de compilación en caliente con el servidor de desarrollo activo.
  2. **Actualización de Stack y Paridad de Dependencias**:
     - Sincronización de `docs/contexto/arquitectura.md` a `Firebase SDK v12` (acorde a `"firebase": "^12.18.0"` en `package.json`).
     - Integración de la suite de 194 tests automatizados en Vitest en los comandos rápidos de `GEMINI.md` y `docs/contexto/flujo-de-trabajo.md` (`npm run test` y `npm run validate`).
  3. **Corrección de Router SPA y Erradicación de Redundancias en Arquitectura**:
     - Corrección en `docs/contexto/arquitectura.md` reflejando la estructura real de 5 accesos en `BrutalistNav` (`grid`, `pulses`, `chat`, `diary`, `account`), eliminando la entrada legacy de `radar` y purgando la duplicación tipográfica de la vista `chat`.
  4. **Unificación Semántica Definitiva a Electric Violet**:
     - Sustitución de residuos de `rawAmber` como acento visual en `arquitectura.md` y `errores-conocidos.md` (`focus-visible:ring-electricViolet`), alineando la documentación con la paleta de tokens oficial de `tailwind.config.ts`.
  5. **Precisión Geoespacial Google S2**:
     - Clarificación técnica en `REGLAS_DE_NEGOCIO.md` y `arquitectura.md` especificando `Google S2 (Nivel 16) / Geohash 7 (~152m)` para evitar la confusión matemática con el Nivel 14.
  6. **Poda Inteligente y Curaduría de Skills (`.agents/skills/`)**:
     - Poda de 12 skills incompatibles o superfluas (`tailwind-patterns` de v4, `native-data-fetching` de Expo, `frontend-data-contracts`, `frontend-optimistic-mutations`, `frontend-observability`, `react-state-management`, `writing-plans`, `simplify-code`, `design-taste-frontend`, `favicon`, `web-performance-optimization`, `react-patterns`).
     - Incorporación de `firebase` y `progressive-web-app` desde `sickn33/agentic-awesome-skills`, consolidando exactamente 27 skills hiper-calibradas para el stack de VESSEL.
- **Motivación**:
  Eliminar cualquier fricción, inconsistencia o ambigüedad conceptual en las directivas del proyecto, garantizando coherencia absoluta entre las reglas operativas, los documentos de contexto vivo y la implementación en código.

### [ADR-089] · [2026-09-19 19:30] Migración Mayor y Blindaje de Runtime: Next.js 16, Tailwind CSS v4, TypeScript 7 y Flat Config ESLint
- **Decisión**:
  1. **TypeScript 7 (`typescript@^7.0.2`)**:
     - Incorporación de `src/types/declarations.d.ts` con declaración ambiental para imports de CSS (`declare module "*.css";`), resolviendo TS2882 sin alterar la verificación estricta de tipos.
  2. **Next.js 16 (`next@^16.3.5` & `eslint-config-next@^16.3.5`)**:
     - Actualización a Next.js 16. App Router validado para todas las vistas SPA híbridas (`page.tsx`, `admin/page.tsx`, `layout.tsx`).
     - Reemplazo del script `"lint": "next lint"` por `"lint": "eslint ."` en `package.json` debido a la descontinuación del comando en Next 16.
  3. **ESLint con Flat Config (`eslint.config.mjs`)**:
     - Eliminación de `.eslintrc.json` legado y migración completa a `eslint.config.mjs` plano con `@next/eslint-plugin-next`.
     - Corrección de entidades JSX sin escapar (`&quot;`, `&apos;`) en `MissedConnectionsModal.tsx`, `TestimonialsSection.tsx`, `EnRouteTrackerModal.tsx` y `CalculatorCoverScreen.tsx`.
     - Integración con `eslint@^9.39.5` (LTS con compatibilidad completa con el ecosistema de plugins React/Next), logrando 0 errores en `npm run lint`.
  4. **Tailwind CSS v4 (`tailwindcss@^4.3.3` + `@tailwindcss/postcss@^4.3.3`)**:
     - Actualización de `postcss.config.mjs` a `@tailwindcss/postcss`.
     - Modernización de `src/app/globals.css` mediante `@import "tailwindcss";` y bloque declarativo `@theme` que preserva el 100% de los tokens de diseño brutalistas (`obsidian`, `electricViolet`, `mintNeon`, `bloodNeon`, `concrete`) y el Anti-Grindr Shield (`amber-*` remapeado a la gama violeta).
  5. **Verificación Total**:
     - `npm run validate` (`tsc --noEmit && vitest run`) superado al 100% (27 suites, 194 pruebas unitarias e integración).
- **Motivación**:
  Modernizar de forma segura las 4 dependencias estructurales más críticas del stack sin romper el servidor dev local, protegiendo la identidad visual, la calidad estática del código y la estabilidad de producción.

### [ADR-090] · [2026-09-19 19:44] Creación y Formalización de los 20 Arquetipos de Usuario para el Lanzamiento en Argentina
- **Decisión**:
  1. **Documento Maestro de Psicografía de Mercado**: Creación de `docs/contexto/arquetipos.md` con 20 perfiles tácticos representativos para el mercado argentino (CABA, Gran Buenos Aires, Córdoba, Rosario, Mendoza).
  2. **Análisis Multidimensional por Arquetipo**: Cobertura exhaustiva de:
     - Perfil sociodemográfico, económico y cultural local.
     - Parque de dispositivos reales en Argentina (iPhone 11-15 Pro, Androids gama media Samsung Galaxy A / Xiaomi Poco / Moto G, salud de batería, redes 4G/5G).
     - Gustos, música, circuitos nocturnos reales (Under Club, Crobar, Cocoliche, Plop, bares de Palermo/San Telmo/Chacarita).
     - Dolores dominantes con apps hegemónicas (Grindr, Scruff, Tinder): hostilidad visual, drenaje de batería, ghosteo crónico, estafas/catfish, miedo a la exposición o extorsión.
     - Puntos de contacto con VESSEL (Modo Niebla, BatteryStateEngine, No Ghost & Respect Karma, Google S2 Geohashing, Rendezvous PIN, Pre-Flight Checklist, Host Card, Safety Beacon, Salas de Sesión, Modo Dúo, Botiquín Doxy-PEP y PrEP).
     - Oportunidades de producto y backlog para optimizar la app y la conversión a `VESSEL UNLIMITED`.
  3. **Indexación y Vinculación Contextual**:
     - Actualización de `GEMINI.md` para consagrar `arquetipos.md` como el 8vo documento nuclear de contexto del sistema.
     - Sincronización en `.agents/rules/antigravity_global_rules.md` (§5) y `docs/contexto/glosario.md` (§1).
- **Motivación**:
  Contar con una referencia empírica inmutable sobre quiénes son los usuarios reales en el territorio de lanzamiento, permitiendo validar cada futura feature, flujo UX de Impeccable UI, microinteracción háptica o ajuste de rendimiento frente a necesidades humanas y técnicas concretas.

### [ADR-091] · [2026-09-19 19:48] Principio Invariante de Validación Permanente por Arquetipos de Usuario
- **Decisión**:
  1. **Obligatoriedad Operativa en Reglas Globales**:
     - Se elevó a rango de **Invariante Obligatoria** en `.agents/rules/antigravity_global_rules.md` (§1 y §3) el principio de validación contra los 20 arquetipos de usuario (`docs/contexto/arquetipos.md`) para cada tarea, feature, ajuste de diseño Impeccable UI, micro-interacción o refactor arquitectónico.
  2. **Integración en el Definition of Done (DoD)**:
     - Actualización de `docs/contexto/flujo-de-trabajo.md` (§3): Ninguna tarea se considera completa sin explicitar a qué arquetipo(s) beneficia el cambio y verificar que no introduzca fricción o regresión en arquetipos sensibles (perfiles discretos, conexiones móviles oscilantes, batería degradada o accesibilidad).
- **Motivación**:
  Asegurar que cada decisión técnica, estética o de negocio responda a personas de carne y hueso en el contexto argentino, erradicando el desarrollo especulativo y garantizando que VESSEL mantenga un valor diferencial superior y sostenido en la experiencia de usuario.

### [ADR-092] · [2026-09-19 20:05] Descongestión Táctica de Cabecera y Consolidación de Navegación a 4 Pestañas (Fase 1)
- **Decisión**:
  1. **Limpieza de Cabecera Móvil (`BrutalistHeader.tsx`)**:
     - Se eliminó el switch de desarrollo `TEST/REAL` de la barra pública. Toda la selección de entorno y reseteo de datos permanece segura y accesible en `AppSettingsSection.tsx` a través del toque en el logo de VESSEL.
     - Se retiraron botones estáticos no críticos (`FIESTAS` y `GUARDIÁN` en reposo) y toggles directos de sonido, modo sigilo y logout en la cabecera fija para evitar toques involuntarios en pantallas táctiles de 375-390px.
     - La zona central se reservó exclusivamente para widgets vivos de estado crítico (*Rendezvous PIN en curso*, *Guardián Countdown activo* y *Reducción de Daños*).
  2. **Consolidación de Barra Inferior a 4 Pestañas (`BrutalistNav.tsx`)**:
     - Se reorganizó la barra de 5 a 4 pestañas: `Cerca` (grid), `Mensajes` (chat), `Diario` (diary) y `Perfil` (account).
     - Se amplió la superficie táctil de cada botón en un +25% ($\ge 48\times 48\text{px}$), optimizada para el *Thumb Zone* bajo el Modo `Operate` de Impeccable UI v4.3.1.
     - Se unificó el contador de no leídos en la pestaña de Mensajes (mensajes + pulsos entrantes).
  3. **Integración de la Bandeja de Pulsos en el Hub de Mensajes (`DarkroomListView.tsx`)**:
     - Se implementó un selector segmentado superior: `Conversaciones` vs `Pulsos`.
     - La sección de Pulsos incorpora la gestión completa de pulsos recibidos y emitidos, marcación automática de leídos, devolución en 1-tap, badges y tiempos relativos.
     - Se agregó un riel/banner hero en la vista de chats para acceder instantáneamente a nuevos pulsos recibidos.
  4. **Retrocompatibilidad en Enrutamiento (`page.tsx`)**:
     - Se mapeó `activeView === "pulses"` para renderizar `DarkroomListView` con la sección de pulsos preseleccionada, preservando la compatibilidad de atajos y enlaces internos.
- **Motivación**:
  Reducir la sobrecarga cognitiva en la cabecera móvil, aumentar la ergonomía táctil en la zona del pulgar y centralizar toda la interacción social entrante en un único centro de comunicaciones fluido.

### [ADR-093] · [2026-09-19 20:15] Unificación del Flujo de Encuentros (RendezvousSheet 3 en 1 — Fase 2)
- **Decisión**:
  1. **Consolidación de Modales Fragmentados en `RendezvousSheet.tsx`**:
     - Se unificaron 5 modales anteriormente dispersos (*PreFlightChecklistModal*, *WaypointModal*, *RendezvousPinModal*, *SafetyBeaconModal*, *EnRouteModal*) en un bottom sheet fluido estructurado en 3 pasos lógicos bajo el estándar Impeccable UI v4.3.1:
       - **Paso 1 (Sintonía)**: Ritmo/duración de encuentro, dinámicas sexuales deseadas, barreras y vibra.
       - **Paso 2 (Lugar & Logística)**: Modalidad de hospedaje (mi lugar, su lugar, esquina neutra, PIN efímero) y Waypoint en 2 fases (esquina pública + dirección exacta con notas de acceso que se liberan solo al arribar).
       - **Paso 3 (Blindaje SOS & Trayecto)**: Dead-Man Switch (0, 45, 60, 90 min con contacto de confianza local-first) y telemetría opcional de tiempo en camino ("Voy en camino" / ETA).
  2. **Despacho Atómico en 1 Tap**:
     - Confirmación unificada con el botón `Confirmar y Blindar Encuentro 🔥` que despacha concurrentemente los acuerdos al chat (`sendPreFlightChecklist`, `sendSecureWaypoint`/`sendRendezvousPin`), inicializa la alarma local (`startSafetyBeacon`) y sincroniza el trayecto (`startEnRoute`), activando el feedback sonoro sub-bass analógico (`playSignalSent`).
  3. **Puntos de Contacto Ergonómicos en Chat (`DarkroomChatModal.tsx`)**:
     - Botón directo `⚡ Cita` en la cinta de acciones del chat.
     - Elemento destacado `Coordinar Cita (3 en 1)` dentro del menú táctico flotante.
  4. **Blindaje de Tipado y Tests**:
     - Verificación estricta de TypeScript 7 (0 errores).
     - Cobertura con 6 tests unitarios dedicados (`tests/unit/ui/RendezvousSheet.test.tsx`), alcanzando un total de 200 tests pasando en la suite de Vitest.
- **Motivación**:
  Eliminar la fatiga de coordinación previa al encuentro, reduciendo de 5 interacciones fragmentadas a 1 solo flujo paso a paso con confirmación atómica y blindaje físico instantáneo para usuarios en situaciones de alta movilidad o urgencia.

### [ADR-094] · [2026-09-19 20:25] Refactor Ergonómico de ProfileDetailModal en 3 Pestañas Tácticas (Fase 3)
- **Decisión**:
  1. **Segmentación Táctica en 3 Pestañas (`ProfileDetailModal.tsx`)**:
     - Se reemplazó el scroll vertical monolítico por una navegación segmentada superior de alto contraste (`vibe` | `logistics` | `trust`):
       - **`Vibe`**: Identidad, bio, HUD de rol sexual, deseos de hoy, límites claros, prácticas/kinks y nota de voz efímera.
       - **`Logística`**: Hospedaje táctico (`HostCard`: si tiene lugar, comodidades, movilidad), distancia ofuscada, On-The-Clock, atmósfera de sustancias, match kink secreto encriptado, Dossier privado de notas de usuario y botón CTA de acceso rápido a coordinar cita en el chat.
       - **`Confianza`**: Liveness 3D / verificación humana, Protocolo Anti-Ghost con Karma Score de Respeto, estado de salud preventiva (PrEP/VIH), testimonios validados entre pares y bóveda privada de fotos.
  2. **Poda de Microinteracciones Lentas y Fricción Cognitiva**:
     - Se eliminó el componente `FillMeter` que exigía mantener presionado 2 segundos para enviar un pulso (fricción en frío o movimiento). Reemplazado por un botón de acción cinética de 1-tap (`audioEngine.playPulse`), con feedback táctil inmediato.
     - Se eliminó la reproducción continua de frecuencias en loop (`ambientVibe`), erradicando colisiones de audio con apps de música en segundo plano y eliminando gasto innecesario de batería en dispositivos con recursos limitados.
  3. **Dock Inferior Ergonómico Fijo (Thumb Zone)**:
     - Dock fijo en el tercio inferior con 4 acciones esenciales con targets $\ge 44\times 44\text{px}$: Enviar Pulso Instantáneo, Solicitar/Compartir Ubicación & PIN, Registrar en Diario Íntimo, y Chatear / Desbloquear Acceso.
  4. **Blindaje de Tipado y Pruebas Unitarias**:
     - Validación con TypeScript 7 (`npm run typecheck` 0 errores).
     - Creación de suite unitaria dedicada (`tests/unit/ui/ProfileDetailModal.test.tsx`, 5 tests pasando).
     - Total de la suite de pruebas alcanzado: 29 suites y 205 tests pasando al 100%.
- **Motivación**:
  Eliminar la fatiga de scroll infinito en pantallas móviles, resolver problemas de rendimiento auditivo y de batería, y permitir que el usuario acceda de forma inmediata y sin fricción a la información logística y de confianza antes de iniciar un contacto íntimo.

### [ADR-095] · [2026-09-19 20:30] Desmonolitización de page.tsx y Orquestador de Modales Desacoplado (ModalHost — Fase 4)
- **Decisión**:
  1. **Desmonolitización del Archivo Raíz (`src/app/page.tsx`)**:
     - Se extrajo el montaje de más de 25 modales y overlays del archivo raíz hacia `src/components/modals/ModalHost.tsx`.
     - `page.tsx` se redujo de 293 a 78 líneas (-73% de código), eliminando 24 declaraciones `dynamic()` y dejando el componente principal enfocado exclusivamente en la distribución de vistas (`BrutalistHeader`, `EnRouteBanner`, `StatusToggle`, contenedor `main`, `BrutalistNav` y `<ModalHost />`).
  2. **Encapsulamiento y Code-Splitting en `ModalHost.tsx`**:
     - Componente memoizado con `React.memo` que organiza los modales en 5 dominios semánticos (Core Overlays, Auth/Identidad, Seguridad/Camuflaje, Suite Táctica y Utilidades/Salud) cargados bajo demanda con `{ ssr: false }`.
  3. **Aislamiento de Re-renders & Rendimiento**:
     - Se aisló la reconciliación del árbol de modales respecto de la navegación principal, evitando reevaluar 25 ramas condicionales en el componente raíz en cada actualización de estado global de `useVessel()`.
  4. **Blindaje con Tests Unitarios**:
     - Creación de suite dedicada en `tests/unit/ui/ModalHost.test.tsx` (6 tests unitarios pasando).
     - Cobertura global alcanzada: 30 suites y 211 tests pasando al 100% en Vitest.
- **Motivación**:
  Prevenir degradación de rendimiento y parpadeos en dispositivos móviles con batería baja o recursos limitados (arquetipo *Facundo en Tren Roca*) y garantizar transiciones fluidas a 120 FPS en pantallas ProMotion (arquetipo *Mateo en Palermo*), cumpliendo las mejores prácticas de arquitectura Next.js 16 y React 19.

### [ADR-096] · [2026-09-19 21:00] Auditoría Integral, Localización Rioplatense Gay 2026 y Simplificación de Flujos (Fases 1 a 5)
- **Decisión**:
  1. **Estandarización de Vocabulario Rioplatense Gay 2026**:
     - Consagración estricta de **`"Con Lugar"`** como el único término autorizado para disponibilidad de hospedaje / lugar propio en toda la app (filtros, tarjetas, bio, chat).
     - Consagración del término **`"Me Hotea 🔥"` / `"Hotea"`** para la atracción sexual y física real (*"me calienta, me gusta y me da ganas de tener algo con él"*), utilizándolo en pulsos, reacciones de afinidad y chat.
     - Incorporación de modismos contemporáneos del ambiente gay argentino: *"Pinta YA"*, *"Cero Ghosteo"*, *"Cierre piola"*, *"Bóveda Íntima"*, *"Fotos Privadas con Llave"*.
  2. **Recuperación del 30% del Viewport en Matriz**:
     - Rediseño de `StatusToggle.tsx` hacia una micro-barra táctil de alta densidad (~38px), eliminando el bloqueo visual que empujaba la grilla y dejando el protagonismo en las fotos.
     - Poda de popovers superpuestos en `ProfileCard.tsx` e integración de badges directos `"CON LUGAR"` y botón `"🔥 Me Hotea"`.
  3. **Barra de Input Simplificada en Chat Darkroom**:
     - Sustitución de 5 botones apretados por botón táctico `[ + ]` con Bottom Sheet ergonómico, input amplio y botón reactivo Audio/Enviar según presencia de texto.
  4. **Rediseño de Protocolo / Mi Cuenta en 3 Macro-Paneles**:
     - `ProtocolView.tsx` reestructurado en 3 pestañas: *Presencia Pública* (Bio + Kinks), *Bóvedas & Archivo* (Álbumes privados y llaves) y *Soberanía & Seguridad* (Límites, Anti-Ghost y Camuflaje).
     - Poda del selector técnico "Modo Prueba vs Modo Real" de `AppSettingsSection.tsx`, reservándolo para `/admin`.
  5. **Segmentación de Date Diary en Citas vs Salud & Cuidado**:
     - `DateDiaryView.tsx` dividido en dos pestañas superiores:
       - *"Bitácora de Citas"*: KPIs de telemetría, testimonios comunitarios y lista de encuentros pasados/futuros con notas confidenciales.
       - *"Salud & Cuidado"*: Botiquín clínico Doxy-PEP (ventana 72h), calendario y control trimestral de PrEP (90 días), Alerta de exposición a ITS 100% anónima y protocolo de reducción de daños Chem-Chill.
  6. **Escudo de Camuflaje Unificado & Poda de Modales de Baja Adopción**:
     - `AppDisguiseSection` modernizado con dark luxury, feedback auditivo y duress PIN.
     - Retiro de `SessionRoomModal` y `DuoLinkModal` del orquestador central `ModalHost.tsx`.
  7. **Blindaje de Calidad y Validación**:
     - TypeScript 7: 0 errores (`npm run typecheck`).
     - Vitest: 31 suites y 219 tests pasando al 100% (`npm run test`).
- **Motivación**:
  Alinear completamente VESSEL con el código sociocultural y lingüístico real de la comunidad gay en Argentina (2026), eliminar la sobrecarga cognitiva y la fatiga visual de scroll, recuperar área de pantalla para la interacción humana y proveer una experiencia de salud preventiva y soberanía de datos sin precedentes.

### [ADR-097] · [2026-09-20 01:15] Gestor Dinámico de Morbos en Panel Admin, Rediseño Continuo de Perfil y Estandarización Rioplatense Gay 2026
- **Decisión**:
  1. **Gestor Dinámico de Morbos en Panel de Administración (`/admin`)**:
     - Implementación del servicio reactivo `kinkAdminService.ts` y componente `KinksManagementTab.tsx` integrado en `AdminNav.tsx` y `src/app/admin/page.tsx`.
     - Capacidad de agregar nuevos morbos/fetiches personalizados con categoría y nivel de intensidad, activar/desactivar cualquier morbo existente con persistencia local y sincronización reactiva mediante el evento `vessel_kinks_updated`.
     - Registro de auditoría estricto (`AuditLog`) de cada operación realizada por operadores del staff (`KINK_CREATED`, `KINK_UPDATED`, `KINK_TOGGLED`, `KINK_DELETED`).
  2. **Estandarización Léxica Rioplatense Gay 2026**:
     - Supresión estricta de cualquier uso de "choza" u otros localismos ajenos a la escena gay porteña/argentina contemporánea, consagrando de manera uniforme:
       - *"Tiene Casa 🏠"* / *"Pongo Casa 🏠"* / *"Voy a la tuya / Viajo 🚗"* / *"Pongo casa o viajo 🏠/🚗"* / *"En boliche / cruising / telo"*.
       - *"Mi Perfil"* (eliminando "Mi Ficha Carnal").
       - *"Qué te morbosea 😈"* / *"Morbos"* (en reemplazo de "Qué te morbea").
       - *"Álbum de Nudes 🔒"* / *"Álbum Privado"* (en reemplazo de "Bóveda de Nudes").
       - *"A pelo / Bareback (PrEP al día)"* (en reemplazo de "Sin goma / Bareback").
       - *"Terminar bien la charla ✌️"* (en reemplazo de "Cortar la onda bien").
  3. **Rediseño Ergonómico de `ProfileDetailModal` a Scroll Continuo**:
     - Eliminación del conmutador de 3 pestañas (`vibe`, `logistics`, `trust`) en el detalle del perfil inspeccionado.
     - Presentación unificada en bottom sheet vertical fluido: Identidad & Bio ➔ Disponibilidad de Casa & Distancia ➔ Coincidencia de Morbos Mutua ➔ Protocolo Anti-Ghost & Verificación ➔ Dock Kinetic inferior para acción rápida.
  4. **Blindaje de Calidad y Pruebas**:
     - TypeScript estricto: 0 errores (`npm run typecheck`).
     - Vitest: 31 suites y 219 tests pasando al 100% (`npm run test`).
     - Linter Next.js: 0 errores (`npm run lint`).
- **Motivación**:
  Cumplir fielmente las directivas del usuario sobre autenticidad del lenguaje gay rioplatense (2026), dotar a los administradores de control dinámico y en tiempo real sobre el catálogo de fetiches/morbos sin depender de despliegues de código, y simplificar la experiencia de inspección de perfiles eliminando barreras de pestañas innecesarias.

### [ADR-098] · [2026-09-20 11:30] Auditoría de Características Desconectadas y Reconexión Global en la App
- **Decisión**:
  1. **Reconexión de Modales en `ModalHost.tsx`**:
     - Montaje de `DuoLinkModal` para el flujo de vinculación de cuentas compartidas / perfiles de pareja (invocado desde `ReputationTab.tsx` vía `openDuoModal`).
     - Creación e integración de `HotspotsModal.tsx` como interfaz visual para el catálogo táctico de saunas, darkrooms, sex clubs y cruising (`hotspotService.ts`), con check-in anónimo y visualización en tiempo real.
  2. **Puntos de Entrada para Biometría Facial 3D (`LivenessVerificationModal`)**:
     - Conexión de `openLivenessModal()` en `IdentityVerificationCard.tsx` (tanto en estado no verificado como en revalidación).
     - Conexión de `openLivenessModal()` en `ProfileDetailModal.tsx` cuando el usuario autenticado inspecciona su propia ficha sin verificación activa.
  3. **Puntos de Entrada para Modo Viajero (`TravelModeModal`) y Calibración GPS (`GeoBatteryModal`)**:
     - Agregado de botones tácticos en `LocationPrivacySection.tsx` dentro de Mi Cuenta.
     - Agregado de la sección 10 "Exploración Táctica & Cruising" en `DynamicFilterDrawer.tsx`, permitiendo acceder a Modo Viajero, Puntos de Cruising y Diagnóstico de Batería/GPS.
  4. **Bloqueo Sigilo Inmediato (`StealthLockScreen`)**:
     - Agregado del botón interactivo `[ 🔒 Bloqueo Sigilo ]` en `AppDisguiseModal.tsx` (`AppDisguiseSection`), permitiendo al usuario activar la pantalla de camuflaje de emergencia con 1 solo toque.
  5. **Selector de Entorno (`AppModeModal`) en Ajustes**:
     - Habilitación del modal `AppModeModal` desde `AppSettingsSection.tsx` mediante el botón `[ MODO DE ENTORNO (REAL / TEST) ]`.
  6. **Restitución Táctica de Fiestas (`NightlifeModal`)**:
     - Inclusión de la píldora `"🎉 Fiestas"` en el carrusel de filtros de `ProfileGrid.tsx`.
  7. **Pestaña de Métricas (`DiaryInsights`) en Bitácora**:
     - Incorporación de la pestaña `"Métricas"` en `DateDiaryView.tsx` renderizando `DiaryInsights` para análisis de recurrencia, química y salud sexual.
  8. **Purga de Archivos Huérfanos**:
     - Eliminación física de 4 archivos muertos: `FillMeter.tsx`, `PulsesView.tsx`, `SmartCalendarGrid.tsx` y `DiaryTimeline.tsx`.
  9. **Validación**:
     - TypeScript estricto validado con 0 errores (`npm run typecheck`).
     - 227/227 tests unitarios pasando al 100% en Vitest.
- **Motivación**:
  Garantizar que ninguna funcionalidad de alto valor implementada en el sistema quede inaccesible u olvidada en el código tras las limpiezas de cabecera y desmonolitización de vistas, dotando a los 20 arquetipos tácticos de accesos ergonómicos y contextuales dentro de su flujo natural de uso.

### [ADR-099] · [2026-09-20 11:45] Saneamiento de Redundancias de UI y Jerarquía Ergonómica Impeccable
- **Decisión**:
  1. **Erradicación del Botón de Configuración Triplicado en `ProtocolView.tsx`**:
     - Retiro del botón absoluto flotante `top-3.5 right-3.5` que invadía la foto de perfil en la tarjeta de identidad.
     - Retiro de la tarjeta horizontal fija al pie de pantalla que duplicaba el acceso a ajustes.
     - Preservación exclusiva del botón canónico en la cabecera `SectionHeroHeader` (`[ 🎛️ Configuración de la Aplicación ]`).
  2. **Eliminación de Filtros Duplicados en `ProfileGrid.tsx`**:
     - Supresión de la píldora redundante `[ Más Filtros ]` del carrusel de filtros rápidos, consolidando la apertura del drawer en el botón sticky `[ FILTROS ]` con contador dinámico de la barra de búsqueda superior.
  3. **Unificación de Edición de Alias**:
     - Consolidación del flujo de edición en el botón táctico `[ ✏️ Editar ]` de la tarjeta de identidad, eliminando el evento `onClick` duplicado sobre el encabezado `h1`.
  4. **Poda de Botones Secundarios en la Cabecera de la Bitácora (`DateDiaryView.tsx`)**:
     - Retiro de los accesos comprimidos de Doxy-PEP y Alerta ITS del `SectionHeroHeader`, manteniendo únicamente el botón de acción principal `[ + Agendar Cita ]` y canalizando el seguimiento clínico en la pestaña *"Salud & Cuidado"*.
  5. **Navegación Canónica del Logo en `BrutalistHeader.tsx`**:
     - Modificación del tap en el logo de VESSEL para navegar a la Matriz (`setActiveView("grid")`) en lugar de abrir el modal de ajustes.
  6. **Consolidación de Acciones de Cita en `DarkroomChatModal.tsx`**:
     - Retiro del botón aislado de PIN en la cabecera del chat, unificando la coordinación de encuentros bajo el botón `[ ⚡ Cita ]` (`RendezvousSheet`).
  7. **Blindaje de Calidad**:
     - TypeScript estricto con 0 errores (`npm run typecheck`).
     - 227/227 tests pasando al 100% en Vitest (31 archivos).
- **Motivación**:
  Eliminar la fatiga visual, las colisiones de layout en pantallas móviles y la duplicación de controles (Craft Floor de Impeccable UI), ofreciendo una experiencia táctica de navegación predecible, sobria y limpia.

### [ADR-100] · [2026-09-20 11:48] Saneamiento Sistémico de Viewport y Despeje Inferior Global (Thumb Clearance)
- **Decisión**:
  1. **Aumento del Despeje Inferior en Vistas con Dock de Navegación**:
     - `BrutalistNav.tsx` posee una altura base de 54px + 8px de padding + hasta 34px de safe area inferior en iOS (`env(safe-area-inset-bottom)`), más una sombra difusa que proyecta 30px hacia arriba (`shadow-[0_-8px_30px_rgba(0,0,0,0.9)]`), cubriendo efectivamente entre 70px y 96px de alto visible.
     - Se ajustó el padding inferior de los contenedores con scroll de `pb-28` (112px) a `pb-48 sm:pb-56` (192px-224px) en:
       - `DateDiaryView.tsx` (Bitácora de Citas).
       - `DarkroomListView.tsx` (Lista de Chats / Mensajes).
       - `ProfileGrid.tsx` (Matriz de Perfiles).
       - `ProtocolView.tsx` (Mi Cuenta) elevado a `pb-52 sm:pb-60`.
  2. **Espaciadores Tácticos en Sub-Pistas y Secciones**:
     - Inclusión de `pb-12` en `DiaryHealthSection.tsx` y `DiaryInsights.tsx` para evitar que las tarjetas de "Reducción de Daños", PrEP y métricas de recurrencia queden cortadas por la mitad al scrollear al final.
     - Inclusión de espaciadores de cierre `<div className="h-16" />` en las pestañas `BioTab.tsx`, `KinksTab.tsx`, `ReputationTab.tsx` y `BoundariesTab.tsx`.
  3. **Ajuste de Scroll y Safe Area en `DynamicFilterDrawer.tsx`**:
     - Inclusión de `pb-16` en el contenedor scrolleable de categorías y `pb-[calc(1rem+env(safe-area-inset-bottom,0px))]` en la barra pegajosa de aplicación.
  4. **Blindaje de Calidad**:
     - TypeScript estricto con 0 errores (`npm run typecheck`).
     - 227/227 tests unitarios en verde en Vitest (31 archivos).
- **Motivación**:
  Garantizar el cumplimiento estricto del *Craft Floor* de Impeccable UI, asegurando que ningún usuario en dispositivos móviles o escritorio vea elementos truncados o inaccesibles detrás del dock flotante inferior de la aplicación.

### [ADR-101] · [2026-09-20 11:55] Jerarquía de Stacking de Modales y Visualización de Perfil desde Chat Darkroom
- **Decisión**:
  1. **Orden de Renderizado en `ModalHost.tsx`**:
     - Situar `ProfileDetailModal` después de `DarkroomChatModal` en el JSX.
     - Ambos componentes operan con `z-50`; al colocarse después en el DOM, el perfil se superpone limpiamente a la conversación de chat sin que este último lo tape.
     - Al cerrar el perfil (`onClose`), `selectedProfile` se anula y la conversación en `DarkroomChatModal` reaparece intacta sin recargar ni perder el hilo ni el estado del scroll.
  2. **Acceso Táctico Móvil en Menú `[ ⋯ ]`**:
     - Agregar el botón *"Ver Perfil Completo"* en el menú táctico de `DarkroomChatModal.tsx`, permitiendo a usuarios en pantallas móviles (donde el panel lateral `lg:` está oculto) acceder al perfil con un solo tap adicional.
  3. **Blindaje con Pruebas**:
     - Nuevo test en `ModalHost.test.tsx` validando que ante la coexistencia de `activeChatProfileId` y `selectedProfile`, ambos se rendericen y `ProfileDetailModal` aparezca con un índice posterior en el DOM.
     - 228/228 tests en Vitest pasando al 100%.
- **Motivación**:
  Resolver el bug donde pulsar *"Ver Perfil Completo"* o la foto del contacto no generaba ningún cambio visual debido a que el modal del perfil quedaba oculto detrás del chat activo por el orden de stacking CSS.

### [ADR-102] · [2026-09-20 12:15] Gobernanza Híbrida Comunitaria y Moderación de Puntos Tácticos & Cruising (Hotspots)
- **Decisión**:
  1. **Adopción del Modelo de Gobernanza Híbrida (Opción 2)**:
     - Se descentraliza la creación de puntos tácticos, saunas, darkrooms y espacios de cruising permitiendo que cualquier usuario proponga nuevos lugares desde la app (`HotspotsModal.tsx`), complementado con validación por quórum comunitario y moderación soberana desde `/admin`.
  2. **Ciclo de Vida de 4 Estados**:
     - `proposed` (En Validación): El punto es propuesto por un usuario y nace con 1 confirmación inicial asignada a su creador.
     - `active` (Activo & Verificado): Al acumular 3 confirmaciones de usuarios distintos (o mediante aprobación manual en `/admin`), el punto se promueve automáticamente a verificado.
     - `flagged` (Alerta Preventiva Comunitaria): Si un punto recibe 2 o más denuncias, se activa un estado de alerta preventiva visible en la app con acordeón de advertencias para proteger a los usuarios de redadas policiales, inseguridad o cierres.
     - `suspended` (Suspendido / Oculto): Si acumula 4 o más denuncias o un administrador lo suspende, el punto deja de ser visible para la comunidad general.
  3. **Calificación con Estrellas (1-5) y Tags Tácticos**:
     - Permite evaluar la calidad, discreción y seguridad del punto. Los usuarios pueden actualizar su puntuación en cualquier momento sin duplicar el contador general, recalculando el promedio ponderado en tiempo real.
  4. **Denuncias Tipificadas con Justificación Obligatoria**:
     - Clasificación por causales estructuradas (`safety_hazard`, `police_raid`, `closed_permanently`, `private_property`, `fake_troll`, `other`) y exigencia de comentario explicativo de al menos 10 caracteres para evitar troleo o reportes maliciosos sin sustento.
  5. **Panel de Gestión y Moderación en `/admin`**:
     - Pestaña *"Puntos & Cruising"* (`HotspotsManagementTab.tsx`) con métricas de salud en tiempo real, visor de motivos y comentarios de denuncias, y botones tácticos de acción rápida (`Aprobar`, `Alerta`, `Suspender`, `Limpiar Denuncias`, `Eliminar`).
  6. **Blindaje de Calidad y Pruebas**:
     - Tests de integración en `LogisticsHotspots.test.tsx` cubriendo todo el ciclo de vida, prevención de votos duplicados, umbrales de alerta y herramientas de moderación.
     - TypeScript estricto con 0 errores (`npm run typecheck`).
     - 234/234 tests unitarios e integración pasando en verde al 100% en Vitest.
- **Motivación**:
  Equilibrar la expansión comunitaria y descentralizada de la red de cruising y puntos tácticos de VESSEL con mecanismos preventivos de seguridad física, discreción y mitigación de spam, asegurando que los usuarios cuenten con información fidedigna y verificada antes de desplazarse.

### [ADR-103] · [2026-09-20 12:35] Bisección de la Matrix en Personas/Lugares con Single Sticky Header y Acceso a Modo Viajero
- **Decisión**:
  1. **Arquitectura de Navegación Dual en Matrix (`ProfileGrid.tsx`)**:
     - Dividir la pantalla principal en dos vistas estratégicas de alto nivel (`matrixTab: "people" | "places"`) mediante un switcher segmentado de contraste elevado situado en la parte superior.
     - Centralizar `matrixTab` y `setMatrixTab` dentro de `RadarMatrixContext` para que el estado persista y pueda ser reactivamente accedido o modificado desde cualquier punto de la aplicación.
  2. **Patrón de Single Sticky Header Contextual**:
     - Mantener un único contenedor sticky superior (`sticky top-[52px] sm:top-[56px]`) en `ProfileGrid.tsx` que altera condicionalmente sus filas de control según la pestaña activa:
       - **Pestaña Personas**: Muestra la barra de búsqueda por posición/preferencias/alias, el botón del drawer de filtros avanzados con contador de activos, el carrusel de píldoras rápidas de perfiles, y la fila de ordenamiento táctico (`📍 Cerca`, `⚡ Activos`, `🔥 Afinidad`).
       - **Pestaña Lugares**: Oculta completamente los filtros y búsquedas de personas. Despliega la barra de búsqueda especializada en espacios y fiestas, el botón destacado `[ + Proponer Lugar ]`, el carrusel horizontal de categorías (`Cruising`, `Fiestas`, `Darkrooms`, `Saunas`, `Bares`), y la fila de ordenamiento por distancia, calificación y concurrencia.
     - El componente `PlacesGrid.tsx` acepta la prop `hideStickyHeader={true}` para desacoplar el renderizado del feed respecto al control del header, eliminando duplicación de inputs y evitando desajustes de scroll.
  3. **Acceso Táctico a Modo Viajero (1-Tap)**:
     - Ubicar el botón de teletransporte `[ ✈️ Viajero ]` / `[ ✈️ {Ciudad} • ON ]` en la Fila 3 de ordenamiento en ambas pestañas.
     - Permite a usuarios frecuentes y viajeros consultar perfiles y puntos tácticos de otras ciudades antes de llegar a destino sin tener que profundizar en submenús de configuración.
  4. **Blindaje de Calidad y Pruebas**:
     - Creación del suite unitario `ProfileGrid.test.tsx` verificando la alternancia entre pestañas, la apertura de `TravelModeModal` y el aislamiento de controles contextuales.
     - `npm run typecheck` con 0 errores y 239/239 tests en verde al 100% en Vitest.
- **Motivación**:
  Dar protagonismo central a los puntos de cruising, saunas y eventos de nightlife que antes estaban ocultos o dispersos en la experiencia, optimizando la ergonomía de búsqueda tanto para usuarios locales como para viajeros.

### [ADR-104] · [2026-09-20 12:45] Saneamiento de Redundancias en Filtros Dinámicos y Protocolo de Evidencia Visual Antes/Después
- **Decisión**:
  1. **Depuración de Secciones Redundantes en `DynamicFilterDrawer.tsx`**:
     - Se removieron completamente la sección 9 (*Vida Nocturna & Fiestas* / *Cartelera de Fiestas y Boliches*) y las opciones de *Puntos Tácticos & Cruising* y *Modo Viajero* que estaban ubicadas en el drawer de filtros de la Matrix de personas.
     - Estas opciones ya disponen de máxima visibilidad e interacción en la pestaña `Lugares & Fiestas` y en la Fila 3 del header principal.
     - Se conservó y condensó la opción técnica de *Calibrar Sensor GPS & Batería* como control de telemetría de hardware directamente asociado al slider de distancia.
  2. **Invariante Obligatoria de Producto: Evidencia Visual (Antes y Después)**:
     - Se incorporó formalmente en `.agents/rules/antigravity_global_rules.md` (Sección 3) y en `docs/contexto/flujo-de-trabajo.md` (DoD) el requisito mandatorio de capturar o registrar imágenes del ANTES y del DESPUÉS ante cualquier cambio sustancial en la interfaz o navegación de VESSEL.
     - Se guardan los respaldos visuales en `docs/evidence/` y en los artifacts del brain (`walkthrough.md`).
  3. **Blindaje de Calidad y Pruebas**:
     - `npm run typecheck` validado con 0 errores.
     - 239/239 tests unitarios e integración en verde (100%) en Vitest.
- **Motivación**:
  Eliminar la polución visual y cognitiva en los filtros avanzados de perfiles, enfocándolos exclusivamente en criterios humanos (roles, kinks, estados corporales, distancias), y dotar al proceso de desarrollo de un control de calidad visual riguroso e inquebrantable mediante capturas contrastadas de antes y después.

### [ADR-105] · [2026-09-20 13:12] Auditoría Integral de VESSEL: Saneamiento Lingüístico 100% Español y Eliminación de Características Redundantes
- **Decisión**:
  1. **Saneamiento Lingüístico y Erradicación de Spanglish y Slashes**:
     - Eliminación total de terminología en inglés no traducida y eliminación de barras decorativas (`//` o `/`) en catálogos y componentes (`kinkCatalog.ts`, `energyCatalog.ts`, `translations.ts`, `DateDiaryView.tsx`, `BioTab.tsx`, `ProtocolView.tsx`).
     - Adopción estricta de Español Rioplatense natural y accesible en todos los textos de la interfaz.
  2. **Poda Aprobada de Redundancias y Código Huérfano**:
     - **DEL-01**: Eliminación del reproductor secundario de audio en `ProfileDetailModal.tsx`, consolidando toda la presencia sonora del usuario en la "Nota de Voz del Perfil" (`VoiceVibePlayer`).
     - **DEL-02**: Eliminación de `PreFlightChecklistModal.tsx` por duplicación con el flujo 3-en-1 de `RendezvousSheet.tsx` (sintonía erótica, logística en 2 fases y guardián SOS).
     - **DEL-03**: Eliminación del botón duplicado "Límites & Desconexión" en el menú táctico de `DarkroomChatModal.tsx`.
     - **DEL-04**: Eliminación del bloque superfluo de "Deseos & Búsqueda" en `ProfileDetailModal.tsx` y `BioTab.tsx`, unificando los intereses en "Intenciones Claras" y "Vibe / Energía".
     - **DEL-05**: Eliminación del modal no integrado `DuoLinkModal.tsx` y su botón en `ReputationTab.tsx`.
  3. **Reestructuración Ergonómica del Menú Táctico de Chat**:
     - Organización del menú `[ ⋯ ]` de `DarkroomChatModal.tsx` en 3 categorías semánticas limpias: `⚡ Coordinación & Logística`, `🛡️ Seguridad & Respeto` y `📓 Perfil & Bitácora`.
  4. **Blindaje de Calidad y Pruebas**:
     - `npm run typecheck` estricto con 0 errores.
     - 239/239 tests en verde al 100% en Vitest (32 archivos).
     - Evidencia visual Antes/Después archivada en `docs/evidence/AUDIT_before.png` y `docs/evidence/AUDIT_after.png`.
- **Motivación**:
  Cumplir la directriz del usuario de brindar coherencia lingüística absoluta en español, erradicar la sobrecarga cognitiva provocada por características duplicadas o a medio integrar, y ofrecer una experiencia táctica rápida, fluida y predecible adaptada a la zona del pulgar.

### [ADR-106] · [2026-09-20 20:30] Auditoría Impeccable Fase 2: Poda de 4 Modales Huérfanos, Erradicación Integral de Spanglish y Ergonomía de Tarjetas y Perfil
- **Decisión**:
  1. **Poda de 4 Modales Huérfanos/Redundantes Aprobada por el Usuario**:
     - `HotspotsModal.tsx`: Eliminado; sus funciones están consolidadas en `PlacesGrid.tsx`.
     - `VaultAuditModal.tsx`: Eliminado; sustituido en `ReputationTab.tsx` por revocación directa 1-tap con sub-bass.
     - `ClubFloorRadarModal.tsx`: Eliminado; sustituido por insignias de zona en `NightlifeEventsModal.tsx` y `EventDetailModal.tsx`.
     - `StealthLockScreen.tsx`: Eliminado; unificado el camuflaje total en `CalculatorCoverScreen.tsx` mediante `SafetyContext.tsx`.
  2. **Erradicación de Spanglish en Toda la Superficie de la App**:
     - Filtros rápidos y categorías: `Cruising` ➔ `Al Aire Libre`, `Darkrooms` ➔ `Salas Oscuras`, `Tops` ➔ `Activos`, `Bottoms` ➔ `Pasivos`.
     - Insignia de Respeto: `Anti-Ghost` ➔ `Sin Plantones`, `Respect Score:` ➔ `Puntaje de Respeto:`, `Modo No Ghost:` ➔ `Modo Cero Plantones:`.
     - Pronombres en perfiles y autenticación: eliminación de `"Él / He / Him"` y `"Elle / They / Them"` ➔ `"Él"` y `"Elle"`.
     - Fuga de enums en inglés (`Top`, `Versatile`, `Bottom`) eliminada en `DarkroomListView.tsx`, `EventDetailModal.tsx`, `AuthModal.tsx`, `CreateDiaryEntryModal.tsx` y `ProtocolView.tsx`, canalizados con `getRoleDisplayLabel(role, language)`.
     - Erradicación de `"media vault"` en subtítulo de Mi Perfil ➔ `"fotos y bóvedas cifradas"`.
  3. **Solución a Colisiones Visuales y Ergonomía Móvil (Thumb Zone)**:
     - `ProfileCard.tsx`: Badge `⚡ YA` compacto en móviles (evita colisión con `< 150m` en tarjetas de ~115px); `⚡ LISTO YA` en sm+.
     - Expansión de targets táctiles en botones de acción rápida a 44×44px (`after:-inset-1.5`).
     - `DarkroomListView.tsx`: Función segura `formatMessageTime()` que erradica `🕒 Invalid Date`; botón `Abrir` compacto para evitar truncamiento.
  4. **Rediseño Táctico de Mi Perfil**:
     - Conmutador macro en 3 pestañas: `Mi Ficha`, `Fotos & Bóvedas` y `Privacidad & Respeto`, con etiquetas responsivas que no se truncan en móviles.
     - Barra compacta Listo YA en `BioTab.tsx`: reemplazó la tarjeta invasiva de 75 líneas por una barra táctica de 1 toque que ahorra 200px y prioriza los datos vitales.
  5. **Blindaje de Calidad y Pruebas**:
     - `npm run typecheck` limpio con 0 errores.
     - 239/239 tests en verde al 100% en Vitest (32 suites).
     - Validación visual en caliente por Chrome DevTools MCP en móvil (393×852) y escritorio (1280×800).
- **Motivación**:
  Garantizar pureza lingüística total en español, eliminar colisiones en pantallas móviles angostas (115px por tarjeta), simplificar la edición del perfil y asegurar una ergonomía táctil óptima de 44×44px bajo los estándares Impeccable UI.

### [ADR-107] · [2026-09-20 21:40] Unificación Táctica de Cards en TacticalProfileModal y Erradicación de Bloques Muertos en Mi Perfil
- **Decisión**:
  1. **Modal Táctico Unificado en Portal (`TacticalProfileModal.tsx`)**:
     - Sustitución de los popovers `absolute` internos (`isCapsuleOpen` e `isTelemetryOpen`) en `ProfileCard.tsx` por un modal dedicado renderizado en React Portal (`createPortal(..., document.body)`).
     - **Causa Raíz del Truncamiento Resuelta**: Las tarjetas de perfil cuentan con `aspect-[2/3]` y `overflow-hidden`. Los menús o popovers internos que intentaban posicionarse absolutamente quedaban inevitablemente recortados por el contenedor padre ("PROTOCOI...", "ENCUENTF..."). El Portal escapa por completo del contexto de recorte del card sin romper su estructura flex/grid.
     - **Animación Origin-Aware**: Se captura la posición del bounding client rect del botón/píldora pulsado y se calcula su punto central (`modalOrigin: { x, y }`). El modal aplica CSS dinámico `transformOrigin: '${origin.x}px ${origin.y}px'` para expandirse con curva elástica spring desde la píldora física y contraerse suavemente al cerrarse (`isAnimatingOut`), tanto con el botón `[ X ]` como al pulsar el backdrop o presionar `Escape`.
     - **Consolidación de Protocolo + Telemetría & Radar**: El modal unifica los Acuerdos de Salida y Sellos de Verificación con la Telemetría de Discretización Google S2 (~152m), Estado Corporal en vivo, Alcance Satelital de Radio, Puntaje Anti-Plantones, Casa Propia y Morbos Mutuos, permitiendo tomar una decisión de contacto completa y legible en menos de 2 segundos.
  2. **Erradicación de Bloques Muertos ("Dead Space") en Mi Perfil y Seguridad**:
     - **Causa Raíz Identificada**: Cada una de las pestañas internas (`BioTab`, `KinksTab`, `BoundariesTab`, `ReputationTab`) contenía al final un espaciador estático `<div className="h-16" />` (64px). Al apilarse verticalmente dentro de `ProtocolView` (`space-y-6 pt-3 border-t`), se acumulaban más de 108px de espacio negro vacío entre el botón de guardado y el encabezado de "Qué te morbosea (Kinks)", generando la falsa impresión de que la página había terminado o se había roto el scroll.
     - **Saneamiento**: Se eliminaron los cuatro espaciadores redundantes en las pestañas y se ajustó el contenedor en `ProtocolView.tsx` a `space-y-4 pt-2 border-t border-white/5` con despeje inferior normalizado a `pb-28 sm:pb-32`.
  3. **Blindaje de Calidad y Pruebas**:
     - 0 errores en verificación de tipos de TypeScript (`npm run typecheck`).
     - 240/240 tests pasando en verde al 100% en Vitest (32 suites), con tests unitarios específicos en `tests/unit/ui/ProfileCard.test.tsx` para apertura, visualización y cierre del modal.
     - Pruebas visuales con Chrome DevTools en mobile (`393×852`) y desktop (`1280×800`).
- **Motivación**:
  Brindar una experiencia táctica de primer nivel (Impeccable UI), eliminando truncamientos de texto y desprolijidades de layout en pantallas táctiles, garantizando ergonomía de pulgar, fluidez en las animaciones físicas y ritmo visual continuo y compacto sin espacios muertos.

### [ADR-108] · [2026-09-21 00:35] Cuota de Exploración de la Matriz Estilo Grindr (99 Perfiles Gratuitos + Card Promocional + 110 Mock)
- **Decisión**:
  1. **Cuota Gratuita Formal de 99 Perfiles (`maxFreeProfilesInMatrix: 99`)**:
     - Integración de la constante en `FREE_TIER_LIMITS` y en `REGLAS_DE_NEGOCIO.md`. Las primeras 99 personas (índices 0 a 98) son 100% accesibles e interactivas para cualquier usuario sin importar su plan.
  2. **Inserción de Card Promocional Táctica tras el Perfil 99 (`MatrixUnlimitedPromoCard.tsx`)**:
     - Renderizada en la grilla justo después del perfil 99 (posición visual 100) en cuentas gratuitas (`!isUnlimited`), informando el límite de radar con diseño Dark Luxury brutalista y CTA táctil hacia `UnlimitedPaywallModal`.
     - Ocultamiento automático para usuarios con membresía activa (`isUnlimited === true`).
  3. **Bloqueo Interactivo de Perfiles 100+**:
     - Perfiles con índice >= 99 en plan gratuito muestran badge `🔒 99+ MEMBRESÍA` y velo táctico; cualquier click en la tarjeta, cápsula o telemetría intercepta la navegación y abre el modal de membresía sin abrir la ficha.
  4. **Dataset de Prueba de 110 Perfiles (`MOCK_PROFILES`) y Ajuste de Query Firestore**:
     - Expansión de `mockProfiles.ts` a 110 perfiles completos y aumento del query limit en `matrixService.ts` a `limit(200)`.
- **Motivación**:
  Alinear la experiencia de exploración con las expectativas y hábitos de los usuarios de aplicaciones queer líderes (Grindr), incentivando orgánicamente la suscripción a `VESSEL UNLIMITED` de forma transparente y sin anuncios invasivos.

### [ADR-109] · [2026-09-21 01:05] Sistema Táctico de Favoritos en Matriz y Encuentros (1-Tap Toggle, Filtrado Inmediato y Agendamiento Rápido)
- **Decisión**:
  1. **Marcado Táctico de Favoritos (★) en 1-Tap**:
     - Botón de estrella dorada con target mínimo de 44×44px integrado en `ProfileCard`, cabecera de `TacticalProfileModal` y cabecera de `ProfileDetailModal`.
     - Feedback auditivo y háptico inmediato mediante `audioEngine.playPulse()`.
  2. **Persistencia Local-First Reactiva**:
     - Almacenamiento desacoplado con la llave `vessel_favorite_profiles_v1` en `RadarMatrixContext`, garantizando sincronización instantánea entre la Matrix y Encuentros sin dependencias de red.
  3. **Filtrado Rápido en la Matriz**:
     - Píldora de filtro `[⭐ Favoritos]` en la barra de búsqueda y filtros de `ProfileGrid`, con contador dinámico de perfiles marcados.
  4. **Bandeja de Acceso Rápido y Agendamiento en 1 Toque en Encuentros (`DateDiaryView`)**:
     - Carrusel horizontal "Tus Favoritos (Acceso Rápido)" mostrando foto, codename y botón `+ Cita` que dispara `openCreateDiaryModal(profileId)` preseleccionando directamente al usuario.
     - Botón de filtro `Solo Favoritos` en el feed de la bitácora de encuentros.
  5. **Priorización de Favoritos en Selector de Citas (`CreateDiaryEntryModal`)**:
     - Ordenamiento automático de favoritos al tope del selector de contactos con badge de estrella dorada, sumado a un botón toggle `[⭐ Solo Favoritos (N)]`.
- **Motivación**:
  Brindar a los usuarios una manera rápida y discreta de marcar perfiles de interés en el radar para no perderlos de vista y poder agendar o documentar encuentros con ellos inmediatamente desde la sección de Citas/Diario sin tener que buscarlos manualmente cada vez.

### [ADR-110] · [2026-09-21 01:15] Reestructuración de la Cuadrícula de la Matriz (2 en Mobile / 3 en Desktop)
- **Decisión**:
  1. **Migración a Cuadrícula Táctica Bimodal (`grid-cols-2 sm:grid-cols-3`)**:
     - Sustitución de `grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5` en `ProfileGrid.tsx` y `ProfileGridSkeleton.tsx`.
     - En mobile (< 640px), se fuerza exactamente 2 columnas sin importar la resolución del smartphone. El ancho de tarjeta sube de ~118px a ~180px (+52%).
     - En desktop (>= 640px dentro de `max-w-4xl`), se fuerza exactamente 3 columnas. El ancho de tarjeta sube a ~285px (+70%).
  2. **Erradicación del Truncamiento Mutilado del Rol (`roleDisplay`)**:
     - Con 180px en mobile, el cluster de 3 botones táctiles (★ Favorito, 💬 Chat, 🍆 Pulso) ocupa 92px y deja más de 72px libres para el rol, permitiendo que "Activo", "Pasivo", "Versátil" y "Dominante" se lean 100% completos sin truncarse a una sola letra (`A...`, `P...`, `V...`).
  3. **Ampliación de la Cápsula Táctica de Protocolos**:
     - Se expande el límite de ancho de la etiqueta de protocolo en `ProfileCard.tsx` a `max-w-[130px] sm:max-w-[170px]`, impidiendo que acuerdos de conexión ("⏱ PUNTUAL | 🛡 BIO", "🫂 MIMOS", "🌙 DORMIR") sufran recortes.
  4. **Preservación de la Ergonomía y Touch Targets (Impeccable UI)**:
     - El mayor ancho por tarjeta elimina el riesgo de toques erróneos ("fat-finger error") entre tarjetas adyacentes manteniendo targets accesibles de 44×44px vía pseudo-elementos (`after:-inset-1.5`).
- **Motivación**:
  La cuadrícula previa de 3 columnas en smartphones estándar (390px-430px) provocaba un colapso severo de información, mutilando palabras fundamentales y degradando la calidad visual del feed. La nueva distribución garantiza legibilidad instantánea, estética Dark Luxury editorial y navegación fluida con una sola mano.

### [ADR-111] · [2026-09-21 12:15] Auditoría TIER 1, Coherencia Lingüística 100% Español y Desacople de Navegación de Pulsos
- **Decisión**:
  1. **Desacoplamiento del Tab de Pulsos en Navegación Principal (`BrutalistNav.tsx`)**:
     - Incorporación del 5° tab dedicado a "Pulsos" (`pulses`) con icono de actividad de pulso cardíaco en la barra inferior (distribución equilibrada de 5 columnas: Matriz, Pulsos, Chat, Citas/Diario, Perfil).
     - Separación de insignias de actividad: el tab de Pulsos muestra su contador de pulsos no leídos en violeta eléctrico (`bg-electricViolet`), mientras que el tab de Chat muestra exclusivamente mensajes de chat no leídos en rojo neón (`bg-bloodNeon`).
  2. **Simplificación de Pestañas en la Bandeja de Mensajes (`DarkroomListView.tsx`)**:
     - Reducción de los sub-filtros a solo 2 categorías esenciales: "Activos" y "Con Casa". Los pulsos ya no se mezclan con los chats, erradicando la confusión y sobrecarga cognitiva.
  3. **Purificación Lingüística 100% Español**:
     - Sustitución de todo remanente de inglés y spanglish en el modo en español: "VER FICHA" en vez de "DOSSIER", "Cero Plantones" en vez de "Anti-Ghost", "Anti-Triangulación (~152m)" en vez de "Google S2 · Nivel 15", "SESIÓN ACTIVA" en vez de "ACTIVE OPERATIVE", "1 TOQUE REAL" en vez de "1-CLICK REAL", "MEMBRESÍA TOTAL" en vez de "FULL MEMBERSHIP", "Modo Sigilo Quirúrgico" en vez de "Stealth Pro", "Modo Viajero" en vez de "Travel Mode".
  4. **Erradicación de Diálogos Nativos Invasivos (`window.confirm`)**:
     - Sustitución del diálogo nativo del navegador para vaciar chats por un modal accesible brutalista integrado con confirmación visual de dos toques.
  5. **Deduplicación de Tipos de Dominio (`vessel.ts`)**:
     - Limpieza de `HivStatusType` y `YoSoyType`, eliminando variantes redundantes en minúsculas y duplicados en inglés sin uso en producción.
  6. **Resiliencia y Accesibilidad en Verificación de Identidad y Prueba de Vida Facial**:
     - Inclusión de botón para volver a las opciones de verificación, reintento de cámara tras denegación accidental de permisos y etiquetas `aria-label` en la transmisión de video.
- **Motivación**:
  Garantizar una experiencia de usuario completamente inmersiva, clara y respetuosa con el idioma local, reduciendo pasos innecesarios para llegar a los pulsos y protegiendo la coherencia de diseño brutalista sin alertas feas del navegador ni textos técnicos en inglés.

### [ADR-112] · [2026-09-21 12:35] Auditoría TIER 2: Diferenciadores Competitivos, Purificación Lingüística y Simplificación de Seguridad
- **Decisión**:
  1. **Ocultamiento de Hashes Crudos y Humanización Geoespacial (`GeoBatteryModal.tsx`)**:
     - Eliminación de la cuadrícula técnica de 8 celdas vecinas con tokens alfanuméricos de Google S2 (`s2Token`).
     - Sustitución por indicadores humanos directos: "Área protegida (~152m × 152m)", "Protección Anti-Triangulación", "Modo Inteligente" y "Sensor Físico Conectado".
  2. **Eliminación de Controles Duplicados y Archivos Redundantes**:
     - Removido el toggle de "Listo YA" en la pestaña de Biografía (`BioTab.tsx`), consolidando toda la activación en la cabecera táctica del radar (`StatusToggle.tsx`).
     - Eliminado el archivo re-export `SecureMeetingSheet.tsx` para evitar dispersión de código y concentrar la suite de encuentros en `RendezvousSheet.tsx`.
  3. **Repensado Semántico de Estados Corporales**:
     - El estado `open` pasa a etiquetarse como "DISPONIBLE" en español (anteriormente "ACTIVO"), eliminando la confusión generalizada con el rol sexual ("Activo/Top"). La cabecera se actualiza a "ESTADO:".
  4. **Rediseño Conceptual de Encuentros y Seguridad**:
     - "Pre-Flight" evoluciona a "Sintonía Previa de Encuentro" / "Sintonía Mutua", con acuerdos sanitarios claros ("PrEP e I=I", "420 / Cannabis 🌿").
     - "Rendezvous PIN" evoluciona a "PIN de Encuentro Seguro (<50m)".
     - En el chat modal, el menú contextual `+` incorpora el botón de acción directa **"PIN Seguro (1-Tap)"** para despachar el PIN efímero sin obligar a abrir la hoja modal completa.
  5. **Purificación Lingüística de Módulos Críticos**:
     - `SafetyBeaconModal.tsx`: "GUARDIÁN SILENCIOSO ACTIVO", "COMPARTIR" en vez de "SHARE", "Se activa en:" en vez de "Expira en:".
     - `ReputationTab.tsx`: "% RESPETO" en vez de "% KARMA", "HERRAMIENTAS LISTAS" en vez de "SUITE ACTIVA", "Audio de Presentación (5s)" en vez de "Nota de Voz (Audio 5s)".
     - `LocationPrivacySection.tsx`: "Modo Ahorro de Energía" en vez de "Modo Eco-Saver".
- **Motivación**:
  Eliminar la sobrecarga cognitiva en funciones de seguridad y geolocalización, evitar ambigüedades sexuales en el estado de presencia, agilizar la coordinación de encuentros físicos en 1 tap y ofrecer una interfaz 100% en español rioplatense sin jerga técnica que distancie a los usuarios.

### [ADR-113] · [2026-09-21 13:00] Auditoría TIER 3: Profundidad de Experiencia, Modo Dúo, Calculadora Funcional y Purificación Lingüística
- **Decisión**:
  1. **Directiva Estricta de Disponibilidad Residencial ("TENGO LUGAR" / "SIN LUGAR")**:
     - En `HostCardModal.tsx` y `HostCardBadge.tsx`, fijar la nomenclatura exacta solicitada por el usuario: `"TENGO LUGAR"` (verde esmeralda brutalista) y `"SIN LUGAR"` (carbón sutil). Climas de síntesis acústica en español rioplatense/latino ("Tecno Oscuro", "Industrial Berlín", "Downtempo Sensual", "Ambiente Calmo").
  2. **Poda de Controles Residuales y Huérfanos (DEL-1, DEL-2, DEL-3)**:
     - DEL-1: Removido el toggle de desarrollo de plan en `UserAlbumManager.tsx`. Sustituido por badge informativo no-clicable y trigger a `openUnlimitedModal()`.
     - DEL-2: Eliminado el archivo stub `AppDisguiseModal.tsx` que solo retornaba `null`.
     - DEL-3: Erradicado el diálogo `window.confirm` en `AppSettingsSection.tsx`, sustituido por confirmación inline brutalista de dos toques ("Cancelar" / "Sí, Purgar").
  3. **Rediseño Bimodal de Pantalla de Camuflaje (`CalculatorCoverScreen.tsx` - RED-1)**:
     - Si `appDisguise.mode === "calculator"`, renderiza una calculadora aritmética real y completamente interactiva con display LCD, operaciones (+, −, ×, ÷, %, ±, C), respuesta háptica y código secreto `0000=` o triple tap para retornar a la app.
     - Si `appDisguise.mode !== "calculator"`, renderiza un bloc de notas corporativo 100% en español (*Archivo, Edición, Formato, Ver, Ayuda*, `NOTAS_DEL_SISTEMA.TXT // MEMORIA LOCAL`).
  4. **Activación y Conexión de Modo Dúo (`DuoLinkModal.tsx` - RED-2)**:
     - Creado `DuoLinkModal.tsx` montado en `ModalHost.tsx` y conectado a `BioTab.tsx` para vincular parejas o relaciones no monógamas éticas (Arquetipo #8: Ariel y Lucas), permitiendo seleccionar vínculos de favoritos o búsqueda con título personalizado.
  5. **Purificación Lingüística 100% Español**:
     - `PlacesGrid.tsx`: Botón de presencia en puntos de encuentro a `"Llegué"` / `"Presente ✓"`, `"⚡ SALA OSCURA ACTIVA"`, `"Pista de Baile"`.
     - `CreateDiaryEntryModal.tsx`: Presets a `"Atmósfera Íntima"` y avatares artísticos localizados.
- **Motivación**:
  Cumplir la directiva estricta de no mostrar términos en inglés cuando la app está en español, eliminar controles residuales de depuración que exponían cambios de estado de testing en la UI real, dotar al camuflaje de discreción de una calculadora auténtica y operable ante miradas indiscretas, y habilitar el Modo Dúo que existía en el modelo de datos pero carecía de interfaz para el usuario final.

### [ADR-114] · [2026-09-21 13:15] Auditoría TIER 4: Contexto y Retención a Largo Plazo, Humanización de Desconexión, Expansión de Modo Viajero y Purificación Lingüística
- **Decisión**:
  1. **Refactor y Supresión de Archivo Mal Nombrado (DEL-1)**:
     - Eliminar `AppDisguiseModal.tsx` y migrar su lógica limpia a `AppDisguiseSection.tsx`, actualizando su import en `ReputationTab.tsx`.
  2. **Humanización de Desconexión Gradual y Soft-Block (DEL-2)**:
     - En `BoundaryManagerModal.tsx` y `BoundariesTab.tsx`, erradicar la exposición de variables crudas en inglés (`POLITE_ARCHIVE`, `readonly`, `attenuated`, `muted`, `disconnected`).
     - Sustituir por etiquetas humanas en español: *"Cierre Respetuoso"*, *"Solo Lectura"*, *"Silenciado"*, *"Atenuado"*, *"Desconectado"*.
     - Reemplazar `+5 Karma` por `+5 Respeto` y *"Ghost-signal sutil"* por *"Señal atenuada sutil"*.
  3. **Expansión Federal del Modo Viajero (`TravelModeModal.tsx`)**:
     - Incorporar polos tácticos y turísticos de Argentina: **Córdoba**, **Rosario**, **Mendoza** y **Mar del Plata**, sumados a los destinos internacionales.
     - Traducir pie de página a `"Modo Viajero"`.
  4. **Purificación Lingüística en Salud Sexual (`DiaryHealthSection.tsx` & `DoxyPepTrackerCard.tsx`)**:
     - Reemplazar `"Nuevo Tracker"` por `"Nuevo Recordatorio"`.
     - Reemplazar alias `"CONTACTO_NUEVO"` por `"Contacto del Encuentro"`.
     - Eliminar slashes en `DoxyPepTrackerCard.tsx`.
  5. **Doble Consentimiento en Testimonios (`PendingTestimonialsManager.tsx`)**:
     - Sustituir `"Ocultar (+1 ID)"` por `"Guardar Privado"` y suprimir slashes en subtítulos.
  6. **Localización de Audio de Presentación (`VoiceVibePlayer.tsx` & `VoiceVibeRecorderModal.tsx`)**:
     - Sustituir `"Voice Vibe"` por `"Audio de Presentación"` y `"Escuchar Preview"` por `"Escuchar Grabación"`.
  7. **PIN de Coacción y Pantalla Señuelo (`DuressPinSettingsModal.tsx`)**:
     - Clarificar que ante una coacción se activa la pantalla de camuflaje activa (Calculadora o Notas) emitiendo la alerta silenciosa.
- **Motivación**:
  Eliminar la jerga técnica y anglicismos residuales en las áreas de salud, consentimiento y desconexión, permitir que los usuarios argentinos exploren comunidades del interior antes de viajar, y asegurar coherencia lingüística absoluta en español.

### [ADR-115] · [2026-09-21 23:45] Estandarización de Terminología a "Zumbido" (ES) / "Nudge" (EN) e Integración de Respuesta Háptica Física Tipo Zumbido
- **Decisión**:
  1. **Estandarización de Nomenclatura**:
     - En Español: Reemplazo sistemático del término "Pulso" por **"Zumbido"** en todos los componentes de interfaz, modales tácticos, selector segmentado de Darkroom, tarjetas de matriz, cruces de pista y diccionarios de internacionalización (`translations.ts`).
     - En Inglés: Estandarización formal bajo el término **"Nudge"** (y plural **"Nudges"**) para toda la terminología en inglés ("Send Nudge", "Nudge sent", "Nudges Received", "Nudges Sent", "Mutual Nudge", "Re-encounter Nudge", "Priority Nudge").
  2. **Motor Sensorial y Háptica de Zumbido (`SubBassAudioEngine.ts`)**:
     - Incorporación del método `triggerNudgeHaptic()` que emite una vibración física repetitiva en dispositivos móviles compatibles (`navigator.vibrate([70, 45, 70, 45, 120])`), transmitiendo una sensación inequívoca de "bzzz-bzzz-bzzzzz".
     - Creación de `playNudgeReceived()` que unifica la vibración física con una modulación analógica sub-bass (~68Hz a 45Hz con envolvente analógica).
  3. **Recepción Reactiva en RadarMatrixContext**:
     - Integración en `subscribeToIncomingPulses` para que ante la llegada de nuevos zumbidos no leídos en tiempo real desde Firestore, se invoque inmediatamente `audioEngine.playNudgeReceived()`.
  4. **Herramienta de Prueba en Ajustes**:
     - En `AppSettingsSection.tsx`, el botón de prueba sonora ejecuta directamente `playNudgeReceived()`, permitiendo al usuario probar y sentir el zumbido físico y el tono sub-bass.
- **Motivación**:
  Cumplir la solicitud expresa del usuario de renombrar "Pulso" a "Zumbido" en español y "Nudge" en inglés, adaptando el feedback sensorial para que el usuario que recibe un zumbido sea advertido físicamente mediante una vibración táctil característica además del sonido analógico de la app.

### [ADR-116] · [2026-09-22 02:00] Auditoría Integral, Rediseño Modular y Purificación Idiomática de la Agenda de Encuentros (DateDiaryView)
- **Decisión**:
  1. **Desacoplamiento Modular en 4 Solapas Táctiles**:
     - Fragmentación del archivo monolítico de casi 1.900 líneas en 4 solapas modulares: `DiaryScheduleSection.tsx` (Citas), `DiaryLoversVaultSection.tsx` (Agenda Íntima), `DiaryHealthSection.tsx` (Salud & Cuidados) y `DiaryInsights.tsx` (Métricas).
  2. **Nomenclatura Aprobada por el Usuario**:
     - La solapa 2 y el archivo privado de amantes se bautizan oficialmente como **"Agenda Íntima"** (y en subtítulos/descripciones como **"Agenda de Amantes"**), erradicando definitivamente "Bóveda Íntima" y "The Black Vault".
     - El botón de reencuentro se bautiza oficialmente como **"Quiero la Revancha"**, erradicando "El Botón del Morbo" o "Revancha Táctica".
  3. **Simplificación del Wizard de Creación**:
     - En `CreateDiaryEntryModal.tsx`, las citas agendadas a futuro (`isUpcoming === true`) se completan en 2 pasos directos sin requerir evaluación prematura de química ni satisfacción.
  4. **Componente Atómico `DiaryEntryCard.tsx`**:
     - Creación de tarjetas independientes con targets táctiles ≥44px, fechas relativas amigables ("Hoy", "Mañana"), notas confidenciales cifradas y botón directo "Evaluar Cita".
  5. **Erradicación Sistemática de Spanglish**:
     - 100% de coherencia en español para todos los modales vinculados (`LoverDossierModal`, `DoxyPepTrackerCard`, `ItsExposureModal`, `VesselWrappedModal`).
- **Motivación**:
  Eliminar el scroll excesivo previo (más de 1.000px antes de ver una cita), resolver la incoherencia lógica del formulario de creación y garantizar una experiencia en español impecable, pulcra y sin anglicismos fuera de lugar.

### [ADR-117] · [2026-09-22 02:20] Micro-Evaluación en 1 Toque, Respaldo Cifrado Soberano (PBKDF2 + AES-GCM), Calendario RFC 5545 y Sincronización Automática
- **Decisión**:
  1. **Micro-Evaluación en 1 Toque para Citas Pasadas (`DiaryEntryCard.tsx`)**:
     - Implementar en las tarjetas de citas pasadas no evaluadas un selector inmediato de 3 botones táctiles (`🔥 Explosiva`, `👍 Buena`, `👎 Sin onda`), eliminando la fricción de abrir un modal complejo tras una cita de madrugada.
  2. **Respaldo Cifrado Soberano Local (`src/lib/security/diaryBackupCrypto.ts` & `DiaryLoversVaultSection.tsx`)**:
     - Utilizar exclusivamente Web Crypto API nativa con PBKDF2 (100.000 iteraciones SHA-256) y AES-GCM de 256 bits para exportar e importar el historial completo de citas, fichas y notas íntimas en archivos `.json` protegidos con contraseña personal, 100% independiente de la nube.
  3. **Generador y Exportador Nativo de Calendario (`src/lib/calendar/icsExport.ts`)**:
     - Generación de archivos `.ics` estándar RFC 5545 con camuflaje de privacidad ("Reunión Privada") que omite nombres sensibles, compatible con Apple Calendar, Google Calendar y Outlook.
  4. **Sincronización Automática Chat ➔ Agenda (`RendezvousSheet.tsx` & `DiaryContext.tsx`)**:
     - Al confirmar y blindar un Ticket de Encuentro en el chat, la cita se registra de forma 100% automática en la Agenda (`isUpcoming = true`) sin duplicar pasos ni formularios.
- **Motivación**:
  Cumplir con las prioridades de producto solicitadas y aprobadas por el usuario en la auditoría de la Agenda de Encuentros, reduciendo drásticamente la fricción operativa y blindando la soberanía y privacidad de los datos personales.
### [ADR-118] · [2026-09-30 02:45] Blindaje de Seguridad y Preparación para Despliegue con Usuarios Reales
- **Decisión**:
  1. **Mitigación CWE-287 en Firestore Rules (`firestore.rules`)**:
     - Exigir `request.auth.token.email_verified == true` en `isAdmin()` para impedir ataques de suplantación de identidad mediante registro libre de cuentas sin verificar.
  2. **Endurecimiento de Storage Rules (`storage.rules`)**:
     - Eliminar el permiso global permisivo `allow read, write: if request.auth != null`, estableciendo Default Deny, propiedad obligatoria `isOwner(userId)` y cuota de 15MB.
  3. **Remoción de Credenciales Hardcodeadas en Bundle Cliente (`src/lib/admin/adminService.ts`)**:
     - Eliminar el fallback inseguro `"VESSEL-ROOT-2026"` y limitar el acceso administrativo exclusivamente a identidades autenticadas de la lista blanca.
  4. **Eliminación de Antipatrón de Purgado en Cliente (`src/lib/firebase/matrixService.ts`)**:
     - Reemplazar mutaciones `deleteDoc` dentro de listeners en tiempo real por filtrado puro en memoria.
  5. **Corrección de Cifrado Soberano del Diario (`src/lib/security/encryptedPhotoService.ts`)**:
     - Estandarizar la derivación de claves criptográficas a `local-sovereign-user` con soporte retroactivo para imágenes previamente cifradas con alias anteriores.
- **Motivación**:
  Garantizar un estándar de seguridad de nivel bancario y cero brechas OWASP antes de exponer la aplicación en producción a usuarios reales.

### [ADR-119] · [2026-10-04 00:25] Desbloqueo Gestual de Web Audio API, Micro-Indicador Sensorial y Periodic Background Sync Modulada por Batería
- **Decisión**:
  1. **Desbloqueo Gestual en Web Audio API con Buffer Silencioso (`SubBassAudioEngine.ts`)**:
     - Registrar listeners pasivos de primer gesto (`pointerdown`, `touchstart`, `keydown`) en `window` para auto-desbloquear `AudioContext` inmediatamente al primer toque, emitiendo una muestra de buffer silencioso (1 muestra a 22050Hz) para forzar la inicialización del hardware en iOS Safari.
     - Exponer `subscribeAudioUnlocked` para vincular de forma reactiva componentes de interfaz.
  2. **Micro-Indicador Sensorial Acústico en Cabecera (`BrutalistHeader.tsx`)**:
     - Integrar botón táctico de 36px en la cápsula de cabecera con icono `Volume2`/`VolumeX`, señal parpadeante en caso de audio pendiente de desbloqueo, y conmutación con respuesta háptica y pulso sub-bass a 65Hz.
  3. **Periodic Background Sync API Modulada por Batería (`sw.js` & `periodicSyncService.ts`)**:
     - Implementar listener `periodicsync` en el Service Worker con la etiqueta `vessel-geo-battery-sync` despachando mensajes `postMessage` a los clientes de la PWA.
     - Modular el intervalo según `BatteryStateEngine`: 15 minutos en activo, 60 minutos en modo eco, y desregistro total si la batería es <=15% o el estado es `dormant`.
- **Motivación**:
  Llevar la app al pináculo de su stack tecnológico: resolver la restricción de autoplay de audio en dispositivos móviles sin intervención manual forzada, brindar feedback transparente al usuario, y permitir la sincronización en segundo plano sin penalizar la batería en situaciones críticas.

### [ADR-120] · [2026-10-04 01:15] Hardening de Reglas de Seguridad de Firestore para Reportes Beta e Higiene de Repositorio
- **Decisión**:
  1. **Hardening de `firestore.rules` para `vessel_beta_reports`**:
     - Declarar regla explícita de seguridad permitiendo `create: if true` (para que cualquier tester autenticado o anónimo pueda remitir diagnósticos y bugs) y restringiendo `read, update, delete: if isAdmin()` para el equipo administrativo.
     - Validar sintaxis y lógica mediante `firebase_validate_security_rules`.
  2. **Enlace Dinámico de Métricas en `/admin`**:
     - Conectar `kinksCount` (`getAllKinks().length`) y `hotspotsCount` (`tacticalHotspots.length`) a `AdminNav.tsx`.
  3. **Higiene de Repositorio**:
     - Incorporar `.obsidian/` en `.gitignore` para prevenir fugas de configuración local del editor.
- **Motivación**:
  Resolver el fallo latente de `permission-denied` que afectaba el reporte de bugs y la consola administrativa en producción online debido a la regla de *Default Deny* en Firestore.

### [ADR-121] · [2026-10-04 01:30] Cola de Mutaciones Offline, Ciclo de Vida Web Audio API en Segundo Plano e Índices Compuestos Firestore
- **Decisión**:
  1. **Cola Soberana de Mutaciones Offline (`src/lib/sync/offlineMutationQueue.ts`)**:
     - Implementar gestor de cola local *Offline-First* persistido en `localStorage` con reintentos exponenciales (backoff hasta 30s, máximo 5 intentos) para `SEND_PULSE`, `SEND_CHAT_MESSAGE`, `UPDATE_MY_PRESENCE` y `SUBMIT_BETA_FEEDBACK`.
     - Suscribir auto-despacho al evento nativo `window.addEventListener('online', ...)` y a mensajes `vessel:flush-mutation-queue` desde el Service Worker (`sw.js`).
     - Integrar en `RadarMatrixContext.tsx` e inicializar listeners en `LogisticsContext.tsx`.
  2. **Suspensión Automática de Web Audio API en Background (`SubBassAudioEngine.ts`)**:
     - Escuchar `document.visibilitychange`: al pasar a segundo plano (`document.hidden === true`), detener osciladores y suspender `AudioContext` (`ctx.suspend()`) para erradicar el consumo innecesario de batería y CPU.
     - Al volver al primer plano, reanudar limpiamente (`ctx.resume()`) si el usuario ya desbloqueó el hardware de sonido.
  3. **Esquema de Índices Compuestos de Firestore (`firestore.indexes.json`)**:
     - Definir 7 índices compuestos declarativos para consultas combinadas con filtros de igualdad e inecuación/ordenamiento en `vessel_pulses`, `vessel_testimonials`, `vessel_beta_reports`, `vessel_hotspots` y `vessel_profiles`.
- **Motivación**:
  Alcanzar el 100% de solidez y resiliencia en condiciones hostiles de conectividad (subsuelos de boliches, fiestas masivas, red intermitente) y optimizar el consumo de hardware sin penalizar la batería del dispositivo.

### [ADR-122] · [2026-10-04 01:50] Visibilidad y Proximidad de Perfiles Mock en Modo Sandbox
- **Decisión**:
  1. **Reubicación Geográfica de Perfiles Base (`src/data/mockProfiles.ts`)**:
     - Actualizar las coordenadas de los 7 perfiles principales (`vessel-01` a `vessel-07`) de Berlín (`lat: 52.498, lng: 13.418`) a sus barrios porteños reales (Palermo, Recoleta, Colegiales, Belgrano, Almagro y San Telmo, `-34.56` a `-34.61`).
  2. **Disponibilidad de 'Listo YA' en Mocks Generados**:
     - Dotar a 1 de cada 5 perfiles generados (`index % 5 === 0`) con `onTheClock: { isActive: true, ... }` y expiración dinámica a 45 minutos.
  3. **Sanitización y Refresco en `RadarMatrixContext.tsx`**:
     - Descartar coordenadas cacheadas antiguas en Berlín (`lat > 50`) y refrescar timestamps de `onTheClock` expirados en `localStorage`.
  4. **Sincronización Reactiva de `appMode` en `SettingsContext.tsx`**:
     - Añadir efecto en cliente para actualizar el estado React ante parámetros de URL `?mode=test`.
  5. **Banner Informativo de Filtros en `ProfileGrid.tsx`**:
     - Mostrar aviso y botón de restablecimiento cuando los filtros activos aíslen únicamente la tarjeta propia.
- **Motivación**:
  Garantizar que al alternar a modo de prueba en localhost, la cuadrícula siempre ofrezca perfiles mock explorables acordes a la ubicación por defecto y a los filtros rápidos de disponibilidad.

### [ADR-123] · [2026-10-04 02:00] Geolocalización Nativa del Modo Prueba en Saavedra 620 (Río Cuarto, Córdoba) y Cobertura Mock Completa
- **Decisión**:
  1. **Anclaje Geográfico Central en Río Cuarto (`Saavedra 620`)**:
     - Configurar `{ lat: -33.1325, lng: -64.3470 }` (Geohash `6d45x8r`) como las coordenadas geográficas predeterminadas de `myCoordinates` y `virtualCoords` en `LogisticsContext.tsx`.
     - Implementar guardas de migración automática de caché local en `LogisticsContext.tsx` y `RadarMatrixContext.tsx` que detectan y sobrescriben coordenadas antiguas heredadas de Buenos Aires (`~-34.588`) o Berlín (`>50°`), evitando que usuarios locales queden atrapados a cientos de kilómetros de los perfiles mock.
  2. **Reubicación Integral de los 7 Perfiles Base (`src/data/mockProfiles.ts`)**:
     - `vessel-01` (Klaus): Saavedra al 600, Macrocentro (~50m, `-33.1320, -64.3465`).
     - `vessel-02` (Receptor): Centro / Plaza Roca (~600m, `-33.1275, -64.3490`).
     - `vessel-03` (Void Monolith): Barrio Alberdi (~850m, `-33.1365, -64.3410`).
     - `vessel-04` (Amber Pulse): Macrocentro / Terminal (~650m, `-33.1295, -64.3420`).
     - `vessel-05` (Stealth Hex): Banda Norte (~1.8km, `-33.1160, -64.3480`).
     - `vessel-06` (Dark Ritual): Costanera / Parque Sarmiento (~1.4km, `-33.1215, -64.3540`).
     - `vessel-07` (Titan): Bimaco / Castelli (~1.1km, `-33.1410, -64.3520`).
  3. **Dispersión de los 100 Perfiles Adicionales**:
     - Radio de 80m a 3.2km alrededor de Saavedra 620 cubriendo Centro, Macrocentro, Alberdi, Banda Norte, Bimaco, Castelli, UNRC y Costanera.
  4. **Adaptación de Puntos Tácticos y Vida Nocturna (`mockHotspots.ts` & `mockNightlifeEvents.ts`)**:
     - Club Táctico Centro (Constitución 850), Sauna Imperio (Sobremonte 1100), Búnker Alberdi (Av. Colombres 350) y Cruising Costanera Norte (Parque Sarmiento).
  5. **Presets en Diagnósticos y Modo Viajero**:
     - Presets directos de Río Cuarto en `TravelModeModal.tsx` y `BetaDiagnosticsModal.tsx`.
- **Motivación**:
  Cumplir de forma precisa con el requerimiento del usuario de residir en Saavedra 620, Río Cuarto (Córdoba), garantizando que al abrir el modo prueba los perfiles mock, distancias, audios, hotspots y eventos nocturnos reflejen la geografía real e inmediata del usuario en un radio táctico de menos de 3.5 km.

### [ADR-124] · [2026-10-04 14:35] Rediseño de Flujos Centrado en el Usuario (De-Grindrización de VESSEL: Radar de Sintonía, Tríada de Compatibilidad y Doble Consentimiento Action-First)
- **Decisión**:
  1. **Reemplazo de StatusToggle por IntentHubSelector (`src/components/matrix/IntentHubSelector.tsx`)**:
     - Sustituir la conmutación binaria de presencia por un selector táctico con 4 modos operativos excluyentes: `now` (Encuentro Ya), `nightlife` (Noche y Fiestas con cartelera embebida), `kink` (Sintonía Fetiche y Roles) y `stealth` (Modo Sigilo).
     - Incorporar gatillo de disponibilidad inmediata 'Listo YA' con temporizador regresivo (45 min) y resonancia sub-bass a 55Hz.
  2. **Racimos de Intención en la Matriz (`src/components/matrix/ProfileGrid.tsx`)**:
     - Agrupar perfiles en clusters intencionales ("Con Lugar Ahora", "Listos para Desplazarse", "Hotspots de Fiesta de Hoy", "Alta Sintonía Kink") eliminando la tiranía de la cuadrícula euclidiana monótona.
  3. **Tríada de Compatibilidad en Tarjeta de Perfil (`src/components/matrix/ProfileCard.tsx`)**:
     - Exponer de un vistazo: (a) Micro-ficha de hospedaje (Recibe Solo / Con Lugar / Puede Viajar), (b) Badges de Pre-Flight (PrEP al día, kinks mutuos coincidentes), (c) Contador de disponibilidad temporal.
     - Añadir botón primario "Sintonizar" para acuerdo de Pre-Flight en 3 taps.
  4. **Conexión Action-First en Ficha de Perfil (`src/components/profile/ProfileDetailModal.tsx`)**:
     - Priorizar "Sintonizar con Pre-Flight ⚡" como CTA primario con audio a 60Hz y carga diferida de `RendezvousSheet`.
  5. **Doble Consentimiento Obligatorio en Zumbidos (`src/components/pulses/PulseCard.tsx`)**:
     - Tarjeta táctica de revisión previa de sintonía en zumbidos recibidos y botones de acción rápida ("Aceptar Sintonía ⚡" que desbloquea y abre chat Darkroom directamente, y "Declinar con Respeto").
  6. **Fijación de Dinámicas Acordadas en Chat (`src/components/chat/DarkroomChatModal.tsx`)**:
     - Banner fijado en el tope del chat (`data-testid="pinned-preflight-banner"`) que documenta ritmo, salud/barreras y protocolo de salida con botón de ajuste rápido.
- **Motivación**:
  Superar el modelo mental de catálogo de cuerpos y compras por dopamina visual heredado de 2009 (Grindr), transformando a VESSEL en una suite de encuentro intencional, seguro y sin fricción, adaptada a las necesidades de los 20 arquetipos de usuario.

### [ADR-125] · [2026-10-04 15:20] Rediseño Táctico Zen (Progressive Disclosure Radical) & Vernáculo Rioplatense Queer 2026
- **Decisión**:
  1. **Progressive Disclosure Radical en 3 Niveles contra la Asfixia Cognitiva**:
     - *Nivel 1 (Radar & Tarjeta Zen - `ProfileCard.tsx`)*: Eliminación de la botonera saturada de 4 botones al pie de la tarjeta. Establecimiento de exactamente **UN botón de acción primario** ergonómico (`Sintonizar` con audio sub-bass y háptica que abre el Pre-Flight) y el botón táctico de favoritos (`★`). Retención de badges esenciales de glanceability (nombre, edad, rol, si pone lugar/viaja, PrEP/I=I y temporizador Listo YA).
     - *Nivel 2 (Dossier Profundo - `ProfileDetailModal.tsx`)*: Consolidación del modal como el hogar exclusivo de la Tríada de Compatibilidad completa (catálogo de morbos y kinks coincidentes, límites y respeto, logística detallada de lugar y protocolos de salida).
     - *Nivel 3 (Chat Darkroom - `DarkroomChatModal.tsx`)*: Retención del pacto previo en banner fijado compacto (`pinned-preflight-banner`) con calibración en 1 toque.
  2. **Cabecera Táctica Zen & Menú de Acciones Rápidas (`BrutalistHeader.tsx`)**:
     - Eliminación de la botonera apiñada de 5 micro-botones en la esquina superior derecha.
     - Creación de una **Cápsula de Usuario unificada de 44px** (`data-testid="header-user-menu-btn"`) con menú táctico desplegable que contiene las 5 herramientas (Audio Sub-bass con switch reactivo, Pase QR de fiesta, Verificación facial 3D, Unlimited y Sesión).
     - Zona central limpia y zen en reposo, reservada exclusivamente para telemetría crítica de emergencia (PIN de encuentro activo o baliza Guardián en marcha).
  3. **Localización Lingüística Integral Rioplatense Queer 2026 (`src/lib/i18n/translations.ts`, `BrutalistNav.tsx`)**:
     - Estandarización mandatoria por requerimiento del producto y usuario:
       - *"Ondas"* reemplazado estrictamente por **"Zumbidos"** en todo el sistema.
       - *"Bitácora"* reemplazado estrictamente por **"Agenda"** en toda la interfaz y flujos.
       - *"Matriz / Grid"* por **"Radar"**.
       - *"Host Inmediato"* por **"Pone Lugar"** / *"Recibe Solo"*.
       - *"Anti-Ghost"* por **"0% Fantasmas"**.
       - *"Dormant"* por **"Modo Discreto"**.
       - *"Kinks"* por **"Morbos y Fetiches"**.
       - *"Aceptar Zumbido ⚡"* y *"Paso, gracias"* en flujos de doble consentimiento.
- **Motivación**:
  Erradicar la sobrecarga sensorial e informativa ("asfixia visual") que impedía a los usuarios escanear el radar con tranquilidad, unificar la coherencia arquitectónica entre todos los niveles de interacción y conectar emocionalmente con la comunidad LGBT+ argentina en 2026 mediante un lenguaje identitario, auténtico, respetuoso y sin acartonamientos.

### [ADR-126] · [2026-10-06 23:20] Centro Táctico Unificado de Filtros Fullscreen (Cero Scroll Horizontal) y Estandarización de Biblioteca Atómica UX
- **Decisión**:
  1. **Ventana Flotante de Filtros 100% Fullscreen (`TacticalBottomSheet.tsx`)**:
     - Extender `TacticalBottomSheet` con modo `fullscreen` (`h-[100dvh] inset-0 rounded-none sm:rounded-t-3xl`) dotado de header sticky con título táctico, indicador de filtros activos y botón de cierre `✕`, cuerpo con scroll estrictamente vertical y footer sticky con botones de acción rápida (`[ Aplicar Filtros (N) ]` y `[ Restablecer ]`).
  2. **Erradicación de Scroll Horizontal en Filtros y Estructuración en 7 Bloques**:
     - Eliminar definitivamente todo `overflow-x-auto` en la barra de comandos tácticos.
     - Reorganizar todas las opciones en 7 bloques semánticos y táctiles numerados:
       1. Sintonía e Intención (`IntentHubSelector`).
       2. Búsqueda Táctica (`TacticalSearchInput`).
       3. Criterio de Orden (`SortSegmentedControl` a ancho completo).
       4. Confianza & Logística Rápida (Grid de 2 columnas tácticas para preferencias binarias).
       5. Rol & Posición (Chips con flex-wrap responsivo).
       6. Onda & Ritmo (Grid de 2 columnas para dinámicas de encuentro).
       7. Morbos, Sustancias & Distancia (Acordeón colapsable con buscador de morbos y selector sensorial).
  3. **Estandarización Obligatoria en Biblioteca de Componentes (`@/components/ui/`)**:
     - Creación de `SegmentedTabGroup.tsx` para controles segmentados con accesibilidad ARIA y feedback sub-bass.
     - Extensión de `BrutalistButton.tsx` con variantes `tactical` y `favorite`, y tamaños `compact` e `icon`.
     - Extensión de `TacticalBadge.tsx` con variantes `cyan` y `pink`, y tamaño `xs`.
     - Reemplazo de todos los botones, spans y elementos inline ad-hoc en `ProfileCard.tsx`, `IntentHubSelector.tsx`, `PlacesGrid.tsx` y `DynamicFilterDrawer.tsx` por las primitivas del sistema de diseño.
- **Motivación**:
  Garantizar consistencia ergonómica, accesibilidad visual y táctil sin fricción (eliminando el incómodo scroll horizontal en mobile) y asegurar que cualquier cambio futuro en el sistema de diseño se propague instantáneamente a toda la aplicación sin dependencias de estilos ad-hoc.

### [ADR-127] · [2026-10-07 00:30] Refinamiento Ergonómico, Desenrollado de Filtros de Primer Nivel y Aislamiento de Gestos Táctiles en App Shell 2.0
- **Decisión**:
  1. **Aislamiento de Swipe Táctil de Cierre (`TacticalBottomSheet.tsx`)**:
     - Confinar el gesto de arrastre vertical hacia abajo (`swipe down`) única y exclusivamente a la manija de arrastre y cabecera táctil (`bottom-sheet-drag-handle`).
     - Desacoplar por completo los listeners de contacto del contenedor scrollable interior (`overflow-y-auto`), permitiendo que el usuario se desplace verticalmente hacia arriba y hacia abajo para inspeccionar los filtros sin riesgo de cierres no deseados.
  2. **Eliminación del Botón Redundante 'Avanzados' (`RadarBottomCommandBar.tsx`)**:
     - Retirar el botón `[ Avanzados ]` (`filter-toggle-button`) y el estado `isAdvancedOpen`, dado que la ventana de filtros fullscreen unifica en un solo viewport todas las dimensiones de búsqueda.
  3. **Jerarquía Tipográfica y Claridad Cognitiva de Bloques**:
     - Descartar etiquetas crípticas en favor de un lenguaje directo ("1. Tu Sintonía", "2. Buscar por Nombre o Bio", "3. Ordenar Perfiles Por", etc.) y tipografía realzada (`text-xs sm:text-sm font-mono font-bold tracking-wider uppercase`).
  4. **Rediseño de Criterio de Orden (`SortSegmentedControl.tsx`)**:
     - Control segmentado brutalista de ancho completo con targets de 44px, contraste reforzado (`bg-electricViolet` activo con resplandor neón) y reemplazo de "On-Line" por "Activos" en español rioplatense.
  5. **Supresión del Bloque de Intensidad Corporal ('¿Qué tan picante?')**:
     - Poda del selector de intensidad mínima/tempo para priorizar speed-to-meet y reducir la sobrecarga de opciones.
  6. **Desenrollado Directo de Fetiches, Sustancias y Distancia**:
     - Supresión del acordeón colapsable. Exposición de 3 bloques independientes de primer nivel: Buscador de morbos/fetiches, Ambiente & Sustancias, y Distancia máxima (slider continuo).
- **Motivación**:
  Optimizar la usabilidad en dispositivos móviles (360px-414px) respetando la Ley de Fitts y Hick, erradicar la frustración táctil provocada por colisiones de scroll vs swipe-to-close, y garantizar que los filtros sean 100% legibles, comprensibles y accionables en una mano sin clicks o pasos ocultos.

### [ADR-128] · [2026-10-07 01:45] Estandarización de la Vista Toques: Primitivas UI, Respuesta In-Place sin Bouncing, Guarda Antiborrado y Vernáculo Rioplatense 2026
- **Decisión**:
  1. **Estandarización 100% en Biblioteca del Design System (`@/components/ui/`)**:
     - Migración del selector de 3 solapas manual a `SegmentedTabGroup`.
     - Reemplazo de todos los botones HTML crudos por `BrutalistButton` (variantes `primary`, `mint`, `secondary`, `danger`) con targets táctiles mínimos de 44px.
     - Estandarización de insignias informativas con `TacticalBadge` (Rol, Pone lugar, OnTheClock, Reencuentro, Exit Protocol, Onda Mutua).
  2. **Erradicación del Bouncing UX (Respuesta In-Place)**:
     - Al devolver un toque, la tarjeta se actualiza en el lugar con síntesis sub-bass (60Hz) sin expulsar forzosamente al usuario al chat, permitiendo continuar con el triage de toques acumulados y ofreciendo botones directos para *"Coordinar cita"* o *"Abrir chat"*.
  3. **Guarda de Seguridad Antiborrado (`BrutalistModal`)**:
     - Incorporación de un modal de confirmación antes de ejecutar `clearAllReadPulses`, previniendo que usuarios distraídos descarten accidentalmente toques leídos no respondidos.
  4. **Poda de Código Zombie**:
     - Remoción del botón `X` de descarte superior inalcanzable por fallo en la lógica booleana de modos, y limpieza de props fantasmas no ejecutables en modos `sent` y `mutual`.
  5. **Vernáculo Rioplatense 2026 (Público 20–35 años)**:
     - Reemplazo de términos solemnes ("Propuesta de Encuentro", "Doble Consentimiento Requerido", "Abrir Conversación", "Agendar Encuentro") por jerga ágil y directa ("¿Qué busca hoy?", "Onda mutua previa", "Abrir chat", "Coordinar cita", "Devolver toque ⚡", "Paso, che").
  6. **Sincronización del Skeleton Loader (`PulsesListSkeleton.tsx`)**:
     - Alineación estricta de la geometría de carga con el layout de las tarjetas para eliminar saltos visuales (CLS).
- **Motivación**:
  Cumplir la Invariante de Estandarización UI (Regla 8), optimizar la velocidad y ergonomía en el uso con una sola mano en mobile, y asegurar que la experiencia de los arquetipos tácticos de VESSEL (Mateo, Facundo, Santi) sea fluida, segura y libre de fricciones de navegación.

### [ADR-129] · [2026-10-07 02:15] Reingeniería Modular de la Vista Chat: Descomposición de Monolito, Estandarización en Biblioteca UI y Localización Rioplatense 2026
- **Decisión**:
  1. **Estandarización 100% en Biblioteca del Design System (`DarkroomListView.tsx`)**:
     - Selector de 4 pestañas de conversación migrado a `SegmentedTabGroup`.
     - Miniaturas de perfil migradas a la primitiva oficial `TacticalAvatar` (estados de disponibilidad, modo niebla y ping reactivo).
     - Estados vacíos y acciones secundarias migrados a `BrutalistButton`.
  2. **Erradicación del Antipatrón de Accesibilidad (Nested Interactive Controls)**:
     - Separación física del botón táctico de avatar (para ver Ficha) del botón semántico de la fila de conversación para ingresar al chat, eliminando advertencias de WCAG y toques accidentales en pantallas móviles.
  3. **Optimización del Viewport Mobile y Thumb Zone**:
     - Compactación de la Smart Bar (cápsulas de PIN y citas agendadas) utilizando `TacticalAvatar` con `size="xs"` para devolver el protagonismo visual inmediato a las conversaciones activas por encima del pliegue (fold) en pantallas de 375px–390px.
  4. **Descomposición Modular del Monolito `DarkroomChatModal.tsx` (de 2.232 líneas a orquestador delgado)**:
     - División en 5 submódulos atómicos y testeables en `src/components/chat/`:
       - `ChatHeader.tsx`: Cabecera táctica ergonómica con `TacticalAvatar`, identidades y accesos directos.
       - `ChatTacticalMenu.tsx`: Modal/menú táctico completo para gestión de seguridad, límites, notas privadas y vaciado.
       - `ChatMessageItem.tsx`: Renderizado atómico de cada mensaje (texto, tickets de encuentro, fotos efímeras, privacy blur, notas de voz, pre-flight).
       - `ChatMessageStream.tsx`: Flujo scrollable con estado vacío contextual y ancla de scroll reactivo.
       - `ChatQuickActionBar.tsx`: Barra unificada con selector entre respuestas rápidas y salidas amables anti-ghost (+5 Karma).
       - `ChatInputBar.tsx`: Barra inferior sticky con modo efímero (🔥), adjuntos, input de texto con padding safe-area y botón reactivo enviar/micrófono.
  5. **Localización Rioplatense 2026 (Público 20–35 años)**:
     - Reemplazo de copys robóticos por expresiones vivas de la Argentina actual: *"Cierre tranqui ✌️ (Cero ghosting)"*, *"Tienen lugar 🏠"*, *"Foto de 1 sola vista (Tocá para abrir)"*, *"Foto protegida (Tocá para ver)"*, *"Borrar ya"*, *"Se van a borrar todos los mensajes de esta charla en tu celu."*.
  6. **Calidad & Cobertura**:
     - Creación de 3 nuevas suites de pruebas unitarias (`DarkroomListView.test.tsx`, `ChatHeader.test.tsx`, `ChatQuickActionBar.test.tsx`), alcanzando 467/467 tests en verde en Vitest (75 suites) y 0 errores en `npm run typecheck`.
- **Motivación**:
  Aliviar la carga cognitiva y de renderizado en dispositivos móviles de gama media (eliminando cuellos de botella de re-render en tipeo dentro del monolito), cumplir estrictamente la Regla 8 de Estandarización UI y garantizar que la comunicación en VESSEL sea directa, accesible y fluida para todos los arquetipos de usuario.

### [ADR-130] · [2026-10-07 02:28] Estandarización Integral de la Ventana de Asistente de Encuentro (RendezvousSheet), Modo Express (1 Toque) y Persistencia SOS Local
- **Decisión**:
  1. **Estandarización 100% en Biblioteca UI (@/components/ui)**:
     - El stepper manual se reemplazó por la primitiva oficial accesible `SegmentedTabGroup<"1" | "2" | "3">`.
     - La cabecera se integró con `TacticalAvatar` (size="default", borderVariant="violet") y `TacticalBadge`.
     - Todos los botones interactivos (presets de horario, selector de temporizador SOS, toggle de telemetría ETA y footer sticky) se migraron a `BrutalistButton`.
     - Todos los inputs de texto y selectores temporales nativos se reemplazaron por `BrutalistInput` (esquinas, depto, timbre, contacto de confianza, teléfono SOS y PIN secreto).
  2. **Incorporación del "Modo Express (1 Toque)"**:
     - Se añadió un banner de acción inmediata en el Paso 1 que evalúa los datos guardados en `myHostCard`: si el usuario tiene depto configurado despacha la cita a su depto con horario automático (+30m); si no, despacha un PIN efímero de alta seguridad (<50m), eliminando la fatiga de 3 pantallas obligatorias para perfiles que necesitan resolver rápido.
  3. **Erradicación de Vulnerabilidad de Seguridad en PIN SOS**:
     - Se eliminó el PIN de seguridad hardcodeado `"1234"` en `startSafetyBeacon`, habilitando un campo numérico configurable por el usuario y persistido localmente en `localStorage`.
  4. **Persistencia Reactiva en el Dispositivo (Zero Re-typing)**:
     - Teléfono y nombre de contacto SOS se guardan en el storage del dispositivo al confirmar, quedando precargados automáticamente para futuros encuentros.
  5. **Tipado Estricto de Salud Sexual (`PreFlightProtection`)**:
     - Se eliminó el casteo `as PreFlightProtection` con strings apócrifos, unificando los valores canónicos (`"condoms"`, `"prep_doxypep"`, `"bareback_prep"`, `"discuss"`) compatibles con `dateLocale.ts`.
  6. **Higiene de Viewport y Ciclo de Vida**:
     - Se incorporó bloqueo de scroll de fondo (`document.body.style.overflow = "hidden"`) y listener de tecla `Escape` para garantizar cierre táctico estándar.
  7. **Cobertura y Cero Regresiones**:
     - Suite `RendezvousSheet.test.tsx` ampliada a 8 tests (incluyendo verificación de Modo Express y persistencia SOS), alcanzando 469/469 tests pasando en Vitest (75 suites) y 0 errores en `npm run typecheck`.
- **Motivación**:
  Eliminar la fricción de coordinación para los 20 arquetipos de usuario en Argentina (especialmente perfiles espontáneos como Mateo y Facundo), elevar la seguridad física del usuario mediante persistencia SOS confiable y garantizar estandarización absoluta con los componentes del Design System.

### [ADR-131] · [2026-10-07 02:35] Invariante de Versionado Obligatorio al Subir a Main, Purga Forzada de Caché en Clientes y Telemetría en Admin
- **Decisión**:
  1. **Invariante Formal de Release a Main**:
     - Antes de cada push a la rama `main` de Git, es mandatorio actualizar e incrementar la versión del sistema (`CURRENT_SYSTEM_VERSION`, `SYSTEM_BUILD_TIMESTAMP`, `SYSTEM_BUILD_FORMATTED` y la entrada en `SYSTEM_CHANGELOG` en `src/lib/version/systemVersion.ts`).
  2. **Automatización y Sincronización Atómica (`scripts/sync-system-version.mjs`)**:
     - Implementación de herramienta de sincronización invocable vía `npm run version:sync` (y `npm run version:bump`), garantizando que `public/sw.js` (`VESSEL_VERSION` y `CACHE_NAME`) y `package.json` se actualicen en simultáneo con el código TypeScript.
  3. **Forzado de Última Versión en Navegadores Clientes**:
     - En `PwaRegister.tsx`, se compara tanto la versión semver como el `buildTimestamp` contra `/api/system/version` en cada arranque, cambio de visibilidad, recuperación de foco y restauración desde el bfcache de iOS Safari.
     - Ante cualquier cambio, el cliente purga de forma inmediata el CacheStorage, envía la señal de invalidación al Service Worker y ejecuta un hard reload hacia el código más reciente.
  4. **Exposición en Consola de Administración**:
     - La nueva versión (`v2.6.0`) se expone en tiempo real en la pestaña **"Versión & Despliegues"** (`SystemVersionTab.tsx`), visualizando la build activa, la fecha/hora de compilación en Argentina y el changelog oficial.
### [ADR-132] · [2026-10-07 02:45] Rediseño Táctico Unificado de 'Mi Perfil' (Alternativa B), Live Hero Card y Primitivas BrutalistSwitch y BrutalistSelect
- **Decisión**:
  1. **Arquitectura Táctica Unificada**:
     - Supresión del selector confuso "Modo Fácil" vs "Modo Avanzado", integrando toda la gestión en un único flujo ergonómico con `ProtocolView.tsx`.
  2. **Tarjeta Viva Superior (Live Hero Card)**:
     - Componente WYSIWYG en tiempo real con foto de portada, switch de 1 toque de Modo Niebla con feedback de audio sub-bass, nota de voz efímera (5s), edición en línea de alias/codename y accesos rápidos "Cómo me ven" y "Mi QR".
  3. **4 Solapas Tácticas Directas**:
     - `Ficha & Datos` (`BioTab`): Datos vitales, redes sociales (`instagramHandle`, `telegramHandle`), deseos y límites con debounced auto-save + barra flotante.
     - `Fotos & Álbumes` (`AlbumsTab`): Portada y gestión de álbumes.
     - `Morbos & Sintonía` (`LogisticsTab`): Fetiches, rol, logística y energía.
     - `Blindaje & Privacidad` (`BoundariesTab` + `ReputationTab`): Límites y testimonios.
  4. **Nuevas Primitivas de Sistema de Diseño (Regla #8)**:
     - Creación de `BrutalistSwitch.tsx` (accesible WCAG 2.5.5, targets 44px, feedback háptico) y `BrutalistSelect.tsx`.
  5. **Poda de Código Muerto**:
     - Eliminación de `EditMockProfileModal.tsx`.
- **Motivación**:
  Eliminar saltos cognitivos para los usuarios de 20 a 35 años, permitir una previsualización instantánea de cómo otros ven su perfil y dotar a la aplicación de primitivas táctiles de alto nivel.

### [ADR-133] · [2026-10-07 03:00] Integración Inline de '¿Cómo es mi casa?' y Reingeniería Táctica del Gestor de Álbumes (Alternativa 1)
- **Decisión**:
  1. **Integración In-Place de '¿Cómo es mi casa?' (`LogisticsTab.tsx`)**:
     - Eliminación de la ventana modal redundante `HostCardModal` y del botón "Configurar mi lugar".
     - Integración directa en el bloque con `BrutalistSwitch` ("Pongo casa" / "Voy yo"), selectores de convivencia ("Vivo solo", "Con compas", "En pareja", "Hotel"), comodidades e insumos con targets táctiles ergonómicos, y notas con `BrutalistInput`.
  2. **Supresión Definitiva de Banda Sonora y Clima Acústico**:
     - Eliminación total de selectores y reproductor de audio ambiental en la logística de encuentro por sobrecarga cognitiva innecesaria.
  3. **Erradicación del Término 'Bóveda' en Toda la Aplicación**:
     - Renombre oficial de la pestaña en Mi Perfil a **'Fotos & Álbumes'** (`ProtocolView.tsx`, `translations.ts`).
     - Renombre de la vista principal a **'Gestor de Álbumes'** (`UserAlbumManager.tsx`).
     - Reemplazo de nomenclaturas crípticas por **'Álbum con Llave 🔑'** (privado) y **'Álbum Público'**.
  4. **Evolución Táctica del Gestor de Álbumes (Alternativa 1)**:
     - Eliminación del selector horizontal duplicado de portada (ya resuelto en Live Hero Card).
     - Compactación de banner promocional y adición de `SegmentedTabGroup` para filtrado veloz ("Todos", "Públicos", "Con Llave 🔑").
     - Estandarización de botones y badges con `BrutalistButton` y `TacticalBadge`.
  5. **Depuración de Código Muerto en Modales**:
     - En `CreateAlbumModal.tsx` y `AlbumDetailModal.tsx`, eliminación de mocks de escritorio y subida por URL manual (`newPhotoUrl`), unificando inputs con `BrutalistInput`.
  6. **Cobertura de Pruebas**:
     - Nuevas suites unitarias `LogisticsTab.test.tsx` (6 tests) y `UserAlbumManager.test.tsx` (5 tests), alcanzando 494/494 tests pasando (80 suites) y 0 errores de TypeScript.
- **Motivación**:
  Cumplir el requerimiento del usuario de agilizar la carga de logística hogareña sin modales innecesarios, erradicar la sobrecarga de audio y aclarar radicalmente la gestión de fotos privadas eliminando términos confusos como "bóveda".

### [ADR-134] · [2026-10-07 14:40] Reubicación de Configuración de la App en Píldora Superior y Desacoplamiento de Modales con React Portal (z-[70])
- **Decisión**:
  1. **Eliminación del Botón de Configuración en 'Mi Perfil' (`ProtocolView.tsx`)**:
     - Supresión del botón secundario de configuración de la app en la cabecera de perfil para evitar redundancia y maximizar la visibilidad de los accesos rápidos prioritarios ("Mi QR" y "Cómo me ven").
  2. **Integración Canónica en la Píldora de Usuario (`BrutalistHeader.tsx`)**:
     - Agregado del item táctico "Configuración de la Aplicación" con icono `Sliders` e indicador `SISTEMA` en el menú desplegable superior junto a las opciones de Beta Tester Lab, Audio Sub-Bass y Cuenta.
  3. **Desacoplamiento Estructural de Modales con React Portal**:
     - Teletransportación de `CreateAlbumModal.tsx`, `AlbumDetailModal.tsx` y `CoverPhotoSelectorModal.tsx` directamente a `document.body` mediante `createPortal(modalContent, document.body)` con elevación `z-[70]`.
     - Resolución de la causa raíz: se eliminó el atrapamiento en el Stacking Context generado por las animaciones CSS (`animate-fade-in`) de las pestañas de perfil, asegurando que las ventanas modales nunca queden tapadas por las barras de navegación fijas o solapas sticky.
  4. **Higiene de Scroll y Teclado**:
     - Bloqueo preventivo de scroll en body (`document.body.style.overflow = "hidden"`) mientras cualquiera de los modales esté montado y soporte para tecla `Escape`.
- **Motivación**:
  Corregir el bug visual reportado por el usuario donde la ventana de "Crear Nuevo Álbum" quedaba por detrás de la barra de pestañas, y centralizar la configuración global de la aplicación en la identidad del usuario en la barra superior.

### [ADR-136] · [2026-10-07 15:35] Integración Nativa de Ajustes de Sesión y App en Pestañas de Mi Perfil y Agrupación de Controles Beta/Prueba en Píldora Superior
- **Decisión**:
  1. **Erradicación de Modales Secundarios Fragmentados**:
     - Se eliminó la necesidad de abrir ventanas modales flotantes para "Mi Perfil Operativo" y "Configuración de la Aplicación". Todas sus opciones operativas se reubicaron de forma natural en las pestañas nativas de Mi Perfil (`BioTab.tsx` y `BoundariesTab.tsx`).
  2. **Pestaña Ficha & Datos (`BioTab.tsx`)**:
     - Integración de `seekingRoles` ("Roles que buscás para encuentros") con selector de chips táctiles de 44px y botón conmutador `✓ Abierto a todos` / `Limpiar filtro`.
     - Inclusión del campo de `phone` ("Teléfono Celular") junto a las redes de contacto con ícono `Smartphone` y microtexto táctico `1 Persona = 1 Cuenta`.
     - Incorporación de la Sección 5 "Preferencias de la Aplicación" con selectores de Idioma de Interfaz (Español Rioplatense 🇦🇷 / English 🇺🇸) y Sistema de Medidas Corporales (Métrico cm/kg 📏 / Imperial ft/lb 📐).
  3. **Pestaña Blindaje & Privacidad (`BoundariesTab.tsx`)**:
     - *Cuenta & Sesión Operativa*: Credenciales activas con Google OAuth, avatar con iniciales, email verificado, UID de dispositivo, badge de estado y botón `Cerrar Sesión` o `Vincular Cuenta`.
     - *Experiencia Sensorial*: Switches brutalistas (`BrutalistSwitch`) para sonido analógico sub-bass (45-80Hz), vibración háptica táctil y botón de emisión de alerta sonora/háptica crescendo.
     - *Almacenamiento, Nube & Respaldos*: Sincronización en la nube con indicador en vivo, timestamp de última sincronización, botón `Sincronizar Ahora`, backup automático y botones de exportación (.json con fecha ISO) e importación.
     - *Memoria Local & Purga*: Botón de purga forzada de caché local con confirmación en dos pasos.
  4. **Separación Táctica en Píldora Superior (`BrutalistHeader.tsx`)**:
     - Creación de `TestEnvironmentMenuSection.tsx` para concentrar todo lo relativo a la versión de prueba: conmutador Modo Real vs Sandbox Local, control de GPS 30m / Modo Fiesta ("Llegué a la fiesta" ➔ hibernación de 4h para ahorro de batería), prueba de crescendo háptico, generador de enlaces de tester VIP (`?vip=CODIGO`) y acceso a la consola de administración (`/admin`).
     - Refactorización de `BetaFeedbackMenuSection.tsx` enfocada exclusivamente en herramientas de feedback del tester: reporte rápido de bugs, diagnóstico de sensores y conmutador táctico entre Saavedra 620 (Río Cuarto) y GPS real.
  5. **Verificación & Calidad**:
     - Cobertura completa en suites `BrutalistHeader.test.tsx` (8/8), `KinksAndBioTab.test.tsx` (8/8) y `BoundariesTab.test.tsx` (4/4). Suite total en 503/503 tests en verde (81 suites) y 0 errores en `npm run typecheck`.
- **Motivación**:
  Simplificar la arquitectura de información de VESSEL, erradicar la sobrecarga de ventanas emergentes para la gestión del perfil propio y unificar los controles de testing y beta en la barra superior.

### [ADR-137] · [2026-10-07 16:45] Auditoría Integral Mobile-First: Poda de Código Muerto, Optimización de Rendimiento O(1), Estandarización de Primitivas UI y Saneamiento de Tokens
- **Decisión**:
  1. **Fase 1 (Poda de Código Muerto y Blindaje de CPU)**: Eliminación física de `EasyProfileCardView.tsx` (637 LOC huérfanas), remoción de suscripciones inactivas en `profileService.ts`, blindaje del timer parásito `setInterval` en `BrutalistHeader.tsx` (ahorro de batería en reposo) y reparación de notificación reactiva en `BatteryStateEngine.ts`.
  2. **Fase 2 (Rendimiento Mobile)**: Optimización de lookup en `ProfileGrid.tsx` precomputando `profileIndexMap` con `useMemo` ($O(1)$ vs $O(N \times M)$), desacoplamiento de `useVessel()` a hooks granulares de dominio (`useRadarMatrix`, `useChat`, etc.) en componentes críticos, y lazy loading (`loading="lazy"`, `decoding="async"`) en avatares e imágenes secundarias de chat.
  3. **Fase 3 (Estandarización Invariante 8 & Thumb Zone)**: Sustitución de elementos interactivos nativos sueltos por `BrutalistButton` y `BrutalistInput` en `CreateDiaryEntryModal.tsx`, `AuthModal.tsx` y `AppSettingsSection.tsx`; ampliación de todos los targets táctiles sub-44px a $\ge 44\times 44\text{px}$ en `VoiceVibePlayer.tsx`, `TestEnvironmentMenuSection.tsx` y `DynamicFilterDrawer.tsx`.
  4. **Fase 4 (Tokens y Saneamiento Léxico)**: Reemplazo de colores hex arbitrarios (`bg-[#0c0c0c]`, `bg-[#0a0a0a]`) por `bg-obsidian-surface` en 9 modales tácticos, contención responsiva de halos lumínicos en `OpticalBeaconModal.tsx` contra desbordes en 360px, erradicación de "zumbidos" por "toques" y "bóveda" por "Fotos y Álbumes", y unificación de coordenadas de fallback a `DEFAULT_FALLBACK_COORDINATES`.
- **Motivación**:
  Garantizar fluidez a 60 FPS, cero saltos de viewport y consumo mínimo de batería/CPU en dispositivos móviles representativos del mercado argentino (Moto G, Samsung Galaxy A14 con 3GB-4GB RAM).

### [ADR-138] · [2026-10-07 17:45] Jerarquía Estricta de Stacking Context: Elevación de DarkroomChatModal (z-[60]) y Estandarización de Capa de Modales (z-[70])
- **Decisión**:
  1. **Elevación de Fullscreen Modal Views (`z-[60]`)**:
     - `DarkroomChatModal.tsx` y `ProfileDetailModal.tsx` elevados de `z-40` a `z-[60]` (`VESSEL_TOKENS.zIndex.modalBackdrop`).
     - Al coexistir en el mismo plano con la cabecera fija de la app (`BrutalistHeader`, `sticky top-0 z-50`), `DarkroomChatModal` ahora se sitúa estrictamente por encima, permitiendo la visibilidad y operación completa de `ChatHeader` (botón de retroceso, avatar del contacto, datos tácticos, coordinador de citas y menú de 3 puntos).
  2. **Estandarización de Capa de Diálogos & Sheets (`z-[70]`)**:
     - Toda la suite de diálogos secundarios alojados en `ModalHost` o invocables desde el chat (`BrutalistModal`, `AppSettingsModal`, `CreateDiaryEntryModal`, `DynamicFilterDrawer`, `SendMediaModal`, `BoundaryManagerModal`, `RendezvousSheet`, etc.) elevada a `z-[70]` (`VESSEL_TOKENS.zIndex.modalHost`), impidiendo que queden atrapados detrás de las vistas de pantalla completa.
     - `ChatMediaViewerModal` calibrado en `z-[75]`.
  3. **Verificación & Calidad**:
  - 505/505 tests pasando en Vitest (82 suites con `ModalZIndexHierarchy.test.tsx`) y 0 errores en `npm run typecheck`.
- **Motivación**:
  Resolver el reporte de pantalla donde al entrar a un chat se visualizaba la cabecera global de VESSEL en lugar de la cabecera propia del chat, debido a un conflicto de z-index entre componentes hermanos.

### [ADR-139] · [2026-10-07 19:00] Refactor Modular Ergonómico In-Place de Mi Perfil (Alternativa A) y Cumplimiento Estricto de Invariante 8
- **Decisión**:
  1. **Captura 1-Tap de Portada (`CoverPhotoSelectorModal.tsx`)**:
     - Integración de input de cámara directo (`capture="user"`) con `BrutalistButton` y selector de galería para eliminar los pasos excesivos de carga de foto de portada en mobile.
  2. **Sincronización Bidireccional de Lugar y Movilidad**:
     - Sincronización en tiempo real de `myProfile.mobility` ("Pongo casa 🏠", "Tengo depto / lugar", etc.) hacia `myHostCard.hasPlace` en `BioTab.tsx`.
     - Sincronización reactiva del switch "Pongo casa" en `LogisticsTab.tsx` hacia `myProfile.mobility` ("Pongo casa 🏠" vs "Puedo moverme 🚗"), erradicando la desincronización entre la bio pública y la logística hogareña.
  3. **Erradicación Total de Controles Ad-Hoc (Invariante 8)**:
     - Reemplazo de todos los botones e inputs crudos por primitivas del design system (`BrutalistButton`, `BrutalistSwitch`, `SegmentedTabGroup`) en `CoverPhotoSelectorModal`, `BioTab`, `LogisticsTab`, `ReputationTab`, `IdentityVerificationCard`, `LocationPrivacySection`, `PendingTestimonialsManager` y `KinksTab`.
  4. **Ergonomía Táctil y Calibración Rioplatense 2026**:
     - Targets táctiles mínimos $\ge 44\times 44\text{px}$ garantizados.
     - Microcopias y etiquetas alineadas al vernáculo argentino actual (20-35 años): "Modo Cuidado (SOS)", "álbum señuelo", "Cambiar Alias", "Pongo casa", etc.
  5. **Verificación & Calidad**:
     - 505/505 tests pasando en Vitest (82 suites) y 0 errores en `npm run typecheck`.
- **Motivación**:
  Cumplir la decisión del usuario de implementar la Alternativa A de la auditoría de Mi Perfil, eliminando cuellos de botella de UX en mobile, garantizando integridad de datos y unificando el 100% de la UI bajo la biblioteca de componentes comunes del sistema de diseño.

---

## 📦 Archivo Rotado — Sprint Octubre 2026 (ADR-124 a ADR-165)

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
