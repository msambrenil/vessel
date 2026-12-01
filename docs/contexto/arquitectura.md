# Arquitectura del Sistema VESSEL

**VESSEL** es una aplicación web y Progressive Web App (PWA) de encuentros y conexiones queer de alta calidad. Combina la estética **Editorial Warmth v6.0** (*Lino & Terciopelo Espresso*), diseño óptico *Apple Liquid Glass*, señales acústicas discretas y privacidad de grado criptográfico. Su metáfora central concibe al cuerpo como una pieza arquitectónica: el contenedor o receptáculo diseñado para ser habitado y conectado.

---

## 1. Identidad del Producto y Propuesta de Valor

- **Nombre**: VESSEL.
- **Propósito**: Facilitar encuentros gay y queer directos, sensoriales y sin rodeos, eliminando la pérdida de tiempo en charlas triviales, el acoso y los perfiles fantasma mediante el protocolo de **Cultura del Respeto (Anti-Ghost)**, doble consentimiento, verificación de identidad y estados de disponibilidad corporal inmediata (*Body States*).
- **Enfoque de Experiencia**: *Depth over distance*. Elegante, estético y profundamente físico.

---

## 2. Arquetipos de Usuario ("Personas") y Requisitos Técnicos

| Persona | Perfil & Entorno de Uso | Limitaciones & Necesidades UX | Decisiones Técnicas Asociadas |
| :--- | :--- | :--- | :--- |
| **Alex (28 años)**<br>*(Pasivo, rol definido)* | Usa la app de noche con brillo bajo en la cama o en transporte público con conexión de datos móviles variable. | Navegación con una sola mano, sin distracciones ni anuncios, claridad inmediata en intenciones y roles de otros usuarios. | • Barra de navegación táctil fija al alcance del pulgar (`BrutalistNav`).<br>• Filtros específicos por rol (`Top`, `Bottom`, `Versatile`) y fetiches.<br>• Apariencia Dual adaptativa con modo oscuro cálido (`#161311`). |
| **Marcus (35 años)**<br>*(Activo viajero)* | Viajero frecuente por trabajo o turismo nocturno; usa la app en aeropuertos, hoteles y clubes con iluminación tenue. | Alto contraste visual, botones de acción rápida de gran tamaño (CTAs) para toques precisos, geolocalización de alta precisión. | • Contraste WCAG AA/AAA con tinta Espresso/Marfil y acento Terracota `#E05A47`.<br>• Touch targets mínimos de 44×44px.<br>• Discretización Google S2 en tiempo real. |
| **Liam (23 años)**<br>*(Kink & Privacidad)* | Comparte departamento o interactúa en espacios públicos; necesita entrar, verificar dinámicas y salir sin dejar rastros. | Iconografía discreta, bloqueo rápido de emergencia, etiquetas directas de kinks y disponibilidad corporal. | • **Modo Sigilo (`StealthLockScreen`)** con activación en 1 toque.<br>• **Modo Niebla (`Fog Mode`)** para privacidad facial suave.<br>• Bóvedas privadas con llaves de acceso revocables.<br>• Mensajes efímeros *Burn-on-View*. |

---

## 3. Stack Tecnológico

| Capa | Tecnologías | Propósito |
| :--- | :--- | :--- |
| **Frontend / Runtime** | [React 19](https://react.dev/), [Vite 8](https://vite.dev/), [React Router v7](https://reactrouter.com/) | SPA cliente pura con code-splitting por ruta (`React.lazy`), soporte PWA y Vercel Functions (`/api/*`). |
| **Lenguaje** | [TypeScript 7.0+](https://www.typescriptlang.org/) | Tipado estricto sin `any`, discriminated unions e interfaces de dominio. |
| **Estilos & UI** | [Tailwind CSS v4.3](https://tailwindcss.com/), `@tailwindcss/vite` | Sistema de diseño **Editorial Warmth v6.0 & Apple Liquid Glass (Dual Appearance)**: modo **Automático (`system`) por defecto** (`#FAF7F2` Lino claro de día y `#161311` Terciopelo Espresso oscuro de noche con acento Terracota `#E05A47`), aislamiento `data-cinema-surface="true"` (`#120F0E`) en visores multimedia y HUDs fotográficos, micro-reflejos especulares `.interactive()` y primitivas canónicas en `src/components/ui/`. |
| **Navegación / Iconos** | [Lucide React](https://lucide.dev/), [Framer Motion 14](https://www.framer.com/motion/) | Iconografía 100% vectorial y física animada Liquid Morph (`GlassEffectContainer`, `GlassEffectUnion`, `LiquidMorphTransition`). |
| **Audio Sub-Bass** | Web Audio API (`SubBassAudioEngine`) | Arquitectura "Silencio Editorial + 5 Señales Orgánicas" cálidas en Web Audio API para eventos clave del usuario. |
| **Geoespacial & Batería** | Google S2 (Nivel 16) / Geohash 7 (~152m) + `BatteryStateEngine` | Discretización geoespacial, escudo anti-triangulación y ahorro energético inteligente. |
| **Persistencia & Cloud** | [Firebase SDK v13](https://firebase.google.com/) (Firestore + Storage + Auth) | Sincronización en tiempo real (`onSnapshot`), persistencia offline multi-pestaña en IndexedDB y álbumes multimedia. |
| **Persistencia Local-First** | IndexedDB + LocalStorage + Cifrado en Cliente | Almacenamiento 100% privado y confidencial para el `Date Diary`, cola offline y registros de salud. |
| **Internacionalización** | Diccionario reactivo tipado (`translations.ts`, `pt.ts`) | Soporte nativo para Español Rioplatense (`es`), Inglés (`en`) y Portugués BR (`pt`). |

---

## 4. Arquitectura de Rutas React Router v7, AppShell y Zero-Modal

VESSEL opera sobre **React Router v7 (`src/router.tsx`)** con un layout compartido `AppShell.tsx` (`src/components/shell/AppShell.tsx`), integrado con la API nativa de `View Transitions` del navegador (`document.startViewTransition`) y el adaptador unificado `@/lib/navigation/router` (`useRouter()`, `usePathname()`, `useParams()`, `useSearchParams()`, `Link`):

```
┌────────────────────────────────────────────────────────────────────────┐
│  BrutalistHeader (Logo VESSEL, SubBass Audio, S2 Activo, Salud, QR, ID)│
├────────────────────────────────────────────────────────────────────────┤
│  RUTAS CANÓNICAS DE REACT ROUTER V7 & NAVEGACIÓN PRINCIPAL:            │
│  • /radar        -> RADAR: Feed táctico geoespacial responsive,        │
│                     botón compacto "Publicar estado" (/radar/echo),    │
│                     filtros rápidos 1-tap y acceso a /radar/filters    │
│  • /chat         -> MENSAJES: Conversaciones efímeras, grupos y        │
│                     toques/pulsos entrantes con split-view en desktop  │
│  • /nightlife    -> NOCHE (Opcional vía flag): Noche Viva y eventos    │
│  • /diary        -> AGENDA: Bitácora confidencial y citas agendadas    │
│  • /account      -> PERFIL: Hub de identidad, fotos, ficha/lugar,      │
│                     morbos, testimonios, salud y seguridad, ajustes    │
├────────────────────────────────────────────────────────────────────────┤
│  BrutalistNav: Dock mobile / Left Rail desktop de 4 nodos base         │
│  [ RADAR (/radar) · MENSAJES (/chat) · AGENDA (/diary) · PERFIL (/account) (+ NOCHE) ] │
└────────────────────────────────────────────────────────────────────────┘
```

### Arquitectura Zero-Modal (Rutas Reales en React Router v7)
A partir de la versión v2.11.0, consolidado en v2.13.0 y migrado a React + Vite en `feat/migrate-react-vite`, **VESSEL erradicó el 100% de las 30+ ventanas modales secundarias y hojas invasivas** que atrapaban al usuario en navegadores móviles. Todas las interacciones complejas, fichas y formularios operan como **subrutas reales** con soporte de historial del navegador (Back/Forward gestual intacto), URLs directas (deep-linking) y View Transitions fluidas:

#### Catálogo de Subrutas Nativas de React Router v7:
1. **Radar & Geoespacial**:
   - `/radar`: Grilla principal de perfiles con botón táctico "Publicar estado".
   - `/radar/[id]`: Ficha completa y dossier táctico del perfil (fotos HD, bio, kinks, Voice Vibe y suite de encuentro).
   - `/radar/echo`: Emisión de presencia efímera ECO al radar con mensaje y cuenta regresiva activa.
   - `/radar/filters`: Pantalla completa de filtros avanzados por rol, fetiches, distancia y logística.
   - `/radar/travel`: Modo viajero con teleportación virtual a ciudades estratégicas.
   - `/radar/places/new`: Formulario comunitario para dar de alta un nuevo hotspot o punto de encuentro.
   - `/radar/en-route`: Telemetría de trayecto en camino con ETA y alerta de proximidad a puerta (<50m).

2. **Hilos & Darkroom**:
   - `/chat`: Lista de conversaciones efímeras, hilos activos y pulsos/toques entrantes.
   - `/chat/[id]`: Darkroom conversacional a pantalla completa con soporte de fotos Burn-on-View y botón "Pactar".
   - `/chat/[id]/pact`: Coordinación y confirmación de Pacto Táctico con PIN de 4 dígitos.
   - `/chat/[id]/boundaries`: Gestor de límites personales y aplicación de desconexión gradual (*Soft-Block*).
   - `/chat/[id]/en-route`: Telemetría y seguimiento de llegada entre dos operadores en camino.

3. **Noche Viva & Eventos**:
   - `/nightlife`: Cartelera nocturna, pulso colectivo de fiesta con k-anonimato y mapa de concurrencia.
   - `/nightlife/[id]`: Detalle del evento o fiesta con organizador comercial y pase de acceso.

4. **Agenda & Salud Preventiva**:
   - `/diary`: Lista de citas íntimas agendadas, historial de encuentros y estado de salud sexual.
   - `/diary/new`: Registro confidencial de un nuevo encuentro íntimo.
   - `/diary/[id]`: Detalle del encuentro, evaluación de química y notas íntimas.
   - `/diary/exposure`: Calculadora médica de riesgo e ITS con pautas de profilaxis.
   - `/diary/backup`: Respaldo confidencial cifrado con clave AES-256 local-first.
   - `/diary/wrapped`: Resumen anual y reflexiones íntimas.
   - `/safety`: Centro integral de salud sexual y reducción de daños (alarma de agua de 45m, registro de sustancias, primeros auxilios PLS y alertas anónimas de ITS).

5. **Identidad, Perfil & Ajustes**:
   - `/account`: Panel central de Mi Perfil con avatar, completitud y accesos directos.
   - `/account/photos`: Administrador de galerías públicas y bóvedas privadas con llaves revocables.
   - `/account/vibe`: Grabador analógico de Voice Vibe de 5 segundos y bio sonora.
   - `/account/kinks`: Matriz de morbos, afinidades y fetiches.
   - `/account/logistics`: Ficha de hospedaje (espacio propio, comodidades e insumos).
   - `/account/security`: Control de llaves criptográficas y privacidad facial (Modo Niebla).
   - `/account/settings`: Panel integral de configuración de sistema, idioma y audio sub-bass.
   - `/account/qr`: Pase táctico de intercambio de perfil en código QR de alta resolución.
   - `/account/verify`: Protocolo de verificación biométrica y validación Anti-Bot.

6. **Monetización & Onboarding**:
   - `/upgrade`: Pantalla canónica de pases (24h Night Pass, 72h Weekend Pass y membresía VESSEL UNLIMITED).
   - `/auth`: Pantalla unificada de inicio de sesión y registro.
   - `/onboarding/intent`: Catálogo guiado de intenciones para nuevos operadores.

### Invariante de Hojas Tácticas Transaccionales (1-Tap Overlays)
Los únicos overlays permitidos en el sistema son hojas de acción de 1-tap estrictamente transaccionales (por ejemplo, menús de confirmación o selectores rápidos):
- Altura máxima gobernada por estilo en línea: `maxHeight: min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))`.
- Cabecera anclada con botón accesible de 44×44px (`sticky top-0 shrink-0`), pie fijo respetando `safe-area-inset-bottom` y scroll confinado al cuerpo intermedio.

---

## 5. Qué NO Existe en la Arquitectura (Límites Estrictos)

1. **No hay librerías de componentes genéricas**: Cero uso de Bootstrap, Material UI, Chakra UI o TailwindUI; todos los componentes son a medida basados en el sistema de diseño Editorial Warmth v6.0 ([DESIGN.md](../../DESIGN.md)) y primitivas atómicas de `src/components/ui/`.
2. **No hay exposición de datos íntimos del diario en servidores externos**: El `Date Diary` y el Botiquín Doxy-PEP se mantienen bajo el modelo Local-First (Regla de Negocio #7).
3. **No hay telemetría ni tracking de terceros**: Cero trackers invasivos (Google Analytics, Facebook Pixel, etc.).
4. **No hay coordenadas GPS brutas en cliente**: Las coordenadas exactas nunca se transmiten ni renderizan; se utiliza discretización espacial en celdas Geohash 7 / Google S2.
5. **No se permiten perfiles sin fotografía ni avatares falsos**: La imagen de perfil es obligatoria; quienes requieran privacidad visual utilizan el **Modo Niebla** calibrado.
6. **No hay contextos monolíticos (`useVessel` prohibido)**: El estado global se organiza exclusivamente en hooks atómicos por dominio (`useAuth`, `useRadarMatrix`, `useChat`, `useLogistics`, `useDiary`, `useSafety`) o micro-stores granulares.
7. **No hay elementos fuera de la zona ergonómica del pulgar**: Se implementa la navegación `Thumb-First` (Dock inferior mobile / Left Rail desktop `BrutalistNav`: `Radar · Mensajes · Agenda · Perfil`, más `Noche` opcional) con áreas táctiles mínimas de 44×44px, resolviendo la ergonomía en dispositivos móviles y monitores amplios.

---

## 6. Tríada de Rendimiento & Arquitectura Moderna 2026 (Invariantes Obligatorias)

Todo cambio arquitectónico o feature funcional en VESSEL debe honrar los siguientes tres pilares:

1. **Hooks Atómicos & Cascada Cero de Re-renders**:
   - `useVessel()` está formalmente prohibido.
   - Las vistas consumen exclusivamente el hook del dominio correspondiente (`useRadarMatrix`, `useChat`, etc.).
   - Tarjetas de alta densidad (`ProfileCard`) desacopladas de eventos parásitos de alta frecuencia mediante componentes puros (`PureProfileCard`) con props memorizadas.

2. **React Router v7 Real & View Transitions**:
   - Cada sección principal corresponde a una ruta real (`/radar`, `/chat`, `/nightlife`, `/diary`, `/account`) bajo `AppShell.tsx`.
   - Navegación cliente a través de `useRouter().push(targetPath)` y `usePathname()` (`@/lib/navigation/router`) con soporte nativo de `document.startViewTransition`.
   - Soporte pleno de deep-linking, marcadores e historial del navegador (Back/Forward) vía `vercel.json` SPA rewrites.

3. **Protección del Main Thread, Assets & I/O Asíncrona**:
   - Fotos remotas renderizadas con `<ResponsiveImage>` (`src/components/ui/ResponsiveImage.tsx`) con carga perezosa, prioridad LCP (`fetchPriority="high"`) y fallback directo resiliente sin proxy intermedio.
   - Cálculos intensivos de geometría y proximidad delegados a Web Workers (`proximityWorkerClient.ts`).
   - I/O pesada y mutaciones offline migradas de `localStorage` a IndexedDB (`offlineMutationQueue.ts`), protegiendo la métrica INP y el audio de `SubBassAudioEngine`.

