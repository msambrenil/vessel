# Reglas de Negocio y Producto — Sistema VESSEL

Este documento establece las reglas de negocio, políticas de producto y restricciones funcionales inmutables de **VESSEL**. Cualquier modificación requiere análisis de impacto y confirmación previa.

---

## 1. Modelo de Cuotas y Membresías (Plan Gratuito vs VESSEL UNLIMITED)

* **Plan Gratuito (`free`)**:
  * Máximo **1 Álbum Público** y **1 Bóveda Privada** (hasta 10 fotos cada uno; solo imágenes estáticas).
  * Máximo **10 Favoritos** guardados y **5 mensajes preferidos** en el compositor de chat (`SavedRepliesSheet`).
  * Acceso completo a la Matriz, Radar de proximidad y Darkroom Chat en radio local de **hasta 10 km (10.000m)**.
  * **Tope Dinámico por Densidad (Smart Density Cap — 50 Perfiles)**:
    * Los **primeros 50 perfiles** cercanos en el Radar son 100% accesibles en Free (si hay ≤50 en tu zona, no aparece ningún muro).
    * Cuando la densidad supera los 50 perfiles (o al aplicar **Filtros Quirúrgicos** Pro: *"Tiene lugar ya"*, *"Solo foto nítida"*, *"Con bóveda privada"*, *"En PrEP"*, morbos específicos o rango de edad), el usuario Free recibe **vista previa real de los primeros 2 resultados** y una tarjeta promocional táctica (`MatrixUnlimitedPromoCard`) para desbloquear el resto con `VESSEL UNLIMITED` o un **Pase Noche 24h ($1.99)** / **Pase Finde 72h ($2.99)**.
  * **Visitas al Perfil (`Quién te vio`)**: Free visualiza el contador real de visitas y hasta 4 tarjetas difuminadas con acceso directo a desbloqueo.
  * **Alcance Táctico a Distancia (> 10 km)**:
    * Perfiles >10 km con **Intriga Táctica** (`blur-[8px]`); el envío de **Pulsos Rápidos (1-Tap)** y el chat tras **Sintonía Mutua** permanecen gratuitos.
* **Membresía Oficial: `VESSEL UNLIMITED` (`unlimited`)** (`$9.99 USD/mes` · `$59.99 USD/año`):
  * **Lema Oficial**: *"Radar completo, privacidad quirúrgica y certeza en tiempo real."*
  * **Desbloqueo Total del Radar & Ordenamiento Pro**: Acceso irrestricto a todos los perfiles (50+), todos los resultados de **Filtros Quirúrgicos**, **hasta 8 presets guardados**, ordenamiento avanzado (*Recientes*, *Sintonía*, *Respeto*) y **Favoritos ilimitados**.
  * **Quién miró tu perfil & Auditoría de Bóveda en Vivo**: Lista completa de quién visitó tu perfil y registro en vivo de quién abrió tus bóvedas privadas.
  * **Modo Incógnito Pro & Lectura Silenciosa**: Navegación sin registrar visitas ni quedar visible en radar salvo a quien elijas contactar, más posibilidad de leer chats sin disparar confirmación de lectura ajena.
  * **Confirmación de lectura (`Visto ✓✓`) & Anular envío (`15 min`)**: Tick doble real al leerse tus mensajes y anulación limpia de mensajes propios recientes para ambos participantes.
  * **Multi-Bóvedas Ilimitadas, Llaves Temporales (`2h` / `24h`) & Video-loops HD**: Creación sin tope de álbumes/bóvedas, subida de video HD y permisos con vencimiento automático.
  * **Mensajes Preferidos Pro (`20` respuestas + adjuntar bóveda)**: Ampliación de la librería rápida hasta 20 respuestas con envío automático de llave privada.
  * **Toque Prioritario con nota & 1 Destello semanal gratis (`30 min`)**: Prioridad visual en la bandeja de Toques y 1 boost semanal incluido en la membresía.
  * **Transmisión Satelital >10 km & Modo Viajero**: Chat inmediato a cualquier distancia y anticipación de viajes ("Viajo pronto").

---

## 2. Protocolo de Doble Consentimiento en Testimonios

* **Condición de Emisión**: Un usuario **A** puede dejar un testimonio sobre el usuario **B** si existe al menos una de las siguientes validaciones reales:
  1. Un Pacto de Encuentro concretado entre ambos (`status: "completed"`).
  2. Conversación bilateral real en el chat (al menos 2 mensajes intercambiados por cada parte).
* **Control de Visibilidad**: El usuario receptor (**B**) tiene control absoluto y unilateral sobre la publicación: puede aprobarlo como *Público* en su perfil, mantenerlo *Oculto* o eliminarlo, previniendo difamación o toxicidad.

---

## 3. Cultura del Respeto & Protocolo Anti-Ghosteo

* **Modo No Ghost por Defecto**:
  * Activado para todos los perfiles de manera predeterminada.
  * Proporciona sugerencias de salida rápida, elegante y sexy en 1 tap (*"Sos fuego, pero hoy no tengo chispa"*, *"Sigo de viaje. Gracias por la conexión"*).
* **Respect Karma Score (0-100%)**:
  * Se incrementa (+5 pts) al cerrar amablemente una conversación sin dejarla en visto prolongado.
  * Se mantiene alto al responder con celeridad a las transmisiones y mensajes.
* **Beneficios de Alto Respeto**:
  * **+35% Boost de Visibilidad** en el radar y grilla para usuarios con score >85%.
  * **Insignia Anti-Fantasma (`AntiGhostBadge`)** visible en el avatar y tarjeta de perfil.

---

## 4. Desconexión Gradual y Límites (3 Acciones Claras)

* **Prohibición de Ambigüedad Social**: La plataforma evita desaparecer sin explicación manteniendo un único flujo simple de 3 acciones en 1 toque desde `/chat/[id]/boundaries`:
  1. **Silenciar**: Apaga notificaciones y vibración del hilo sin cerrar la charla ni ocultar el perfil.
  2. **Despedirse con buena onda (+5 Respeto)**: Envía un mensaje breve respetuoso prearmado, archiva el chat en modo Solo Lectura, revoca llaves privadas y atenúa la presencia mutua.
  3. **Bloquear**: Desconecta el chat de inmediato, revoca llaves de álbumes privados y oculta el perfil del radar.

* **Multimedia y Mensajes en Chat (Camino Único)**:
  * **Mensajes de texto**: Modo normal o **Efímero** (`15s` / `60s`), con autodestrucción al finalizar el conteo o salir, **reseteo automático** del modo efímero después de enviar, **confirmación de lectura (`Visto ✓✓`) / lectura silenciosa / anulación hasta `15 min`** disponibles para cuentas `VESSEL UNLIMITED`.
  * **Librería de Mensajes Preferidos**: Hasta **5 mensajes** en Plan Gratuito (**20 mensajes** con llave de bóveda privada opcional en `VESSEL UNLIMITED`), sincronizados con `vessel_users/{uid}`.
  * **Fotos/Videos (`SendMediaModal`)**: 2 modos claros exclusivamente: **Normal** (queda en el chat) o **Efímera · 1 sola vista** (se borra al cerrarse), más **llaves temporales (`2h` / `24h`)** y **Auditoría de Bóveda en Vivo** para álbumes privados en `VESSEL UNLIMITED`. Carga de video-loops HD exclusiva de `VESSEL UNLIMITED`.

---

## 5. Privacidad Facial, Foto Obligatoria y Modo Niebla

* **Zero-Fake / Anti-Bot**: Verificación obligatoria mediante OAuth y prueba biométrica 3D de vida (*Liveness Detection*).
* **Foto de Perfil Obligatoria**: Todo usuario activo en VESSEL debe subir obligatoriamente una fotografía a su perfil; no se admiten perfiles sin imagen asignada.
* **Visualización Normal por Defecto**: Las fotos se renderizan de forma nítida y transparente a menos que el usuario elija explícitamente el Modo Niebla.
* **Modo Niebla (Fog Mode // Desenfoque Calibrado)**:
  * Si el usuario desea resguardar sus facciones faciales o mantener alta discreción, puede activar el *Modo Niebla*.
  * El nivel de desenfoque suave y calibrado (`blur: 6px-7px` en tarjetas y modal; `blur: 3px-4px` en radar y chat) atenúa los rasgos faciales directos sin ser excesivamente opaco ni perder la nitidez de la silueta, sonrisa, contextura muscular, tono, vestimenta y atmósfera luminosa.
  * Los perfiles en Modo Niebla conservan su verificación de identidad y se distinguen con la insignia `🌫️ Niebla`.
* **Exclusión de Avatares Ficticios de Catálogo**: Se eliminaron los avatares ilustrados/estilizados de catálogo para erradicar cuentas genéricas y asegurar que todos los miembros sean personas reales con fotografía validada biométricamente (nítida o con Modo Niebla).

---

## 6. Escudo Anti-Triangulación y Arquitectura Geoespacial

* **Prohibición de Coordenadas Crudas**: Las coordenadas de latitud/longitud exactas nunca se envían al cliente de otros usuarios.
* **Discretización Google S2**: Todas las posiciones se indexan en celdas espaciales de Nivel 16 / Geohash 7 (~152m).
* **Unidades de Distancia**: Formateo dinámico reactivo según la preferencia del usuario (*Métrico: metros/km* vs *Imperial: pies/millas*).

---

## 7. Prevención, Salud Sexual y Agenda Simple

* **Privacidad Absoluta de la Agenda (`/diary`)**: Estructura simple en **2 pestañas (`Próximos` + `Historial`)** almacenada localmente sin sincronizaciones de CRM complejas, con deduplicación estricta entre Pactos activos y entradas manuales, puntaje individual (`1–5★`), estado de repetición (`Sí / Tal vez / No`) y notas privadas colapsables.
* **Salud Sexual y Emergencias (`/account/security?section=health`, redirect desde `/safety`)**: Enfoque único en cuidado sexual preventivo (`Doxy-PEP 72h`, calendario `PrEP 90 días`, aviso anónimo de exposición a ETS) y líneas oficiales (`107` Emergencias Médicas / `0800-222-3444` Salud Sexual), sin trackers ni menciones de sustancias.

---

## 8. Sistema de Toques Simplificado (Radar-Native 1-Tap)

* **Denominación Estandarizada Universal**:
  * La interacción rápida de 1-tap se unifica directamente en el **Radar** (`/radar`) y el detalle del perfil (`/radar/[id]`) bajo el término **"Toque"** (*"Tap"* / *"Pulsos"* a nivel técnico).
  * **Toggle Limpio 1-Tap por Perfil**: Cada perfil admite un único toque activo (sin contadores infinitos `+2, +3`); volver a tocar quita el toque de forma inmediata.
* **Indicadores Visuales de 3 Estados en `ProfileCard`**:
  * **Te tocó** (entrante pendiente): anillo cálido perimetral Coral (`#EC6B56`), píldora Cinema superior **`Te tocó`** y animación CSS-first orgánica (`vessel-tap-ripple`) en el botón de llama para devolverlo en 1 tap.
  * **Onda mutua** (ambos se tocaron): píldora **`Onda mutua`** en verde salvia, acento directo en el botón de chat y desbloqueo de chat >10 km para usuarios gratuitos.
  * **Toque enviado**: botón de llama encendido sólido Terracota sin ensuciar la fotografía con badges extra.
* **Filtro Rápido en Radar & Lectura Automática**:
  * El carrusel rápido del Radar muestra el chip **`Te tocaron (N)`** únicamente cuando hay toques recibidos, permitiendo filtrar en 1 tap la grilla visual y marcándolos como leídos automáticamente al activar el filtro o abrir su ficha.
  * Se elimina por completo la pestaña redundante **"Toques"** dentro de **Mensajes (`/chat`)**, cuyo badge contabiliza exclusivamente chats y grupos sin leer.
  * La sección **"Quién te vio"** (`ProfileViewsSection`) de `VESSEL UNLIMITED` reside dentro de **Perfil (`/account/views`)**.

---

## 14. Arquitectura de Navegación Canónica y Ergonomía Thumb-First

* **Barra de Navegación Inferior (`BrutalistNav`)**:
  * Dock suspendido ergonómico con 4 nodos por defecto (**`Radar`**, **`Mensajes`**, **`Agenda`**, **`Perfil`**) que escala automáticamente a 5 nodos (**`+ Noche`**) cuando el flag administrativo `nocheVivaEnabled` está encendido:
    1. **`Radar`** (`/radar`): Grilla geoespacial con toques 1-tap nativos y chip **`Te tocaron`**, presencia unificada (*Ahora / Hoy / Modo Tranqui*), Filtros limpios y Modo Viajero (`/radar/travel`).
    2. **`Mensajes`** (`/chat`): Bandeja enfocada únicamente en **Chats** privados y **Grupos** (sin pestaña de Toques ni falsos positivos en el contador).
    3. **`Noche`** (`/nightlife`, *Feature Flag Admin `nocheVivaEnabled`, `false` por defecto*): Eventos nocturnos, mapa de calor y hotspots cuando existe densidad real por barrio.
    4. **`Agenda`** (`/diary`): Tus próximos pactos/encuentros e historial privado simple con calificación de 1 a 5 estrellas.
    5. **`Perfil`** (`/account`): Identidad, estado corporal, álbumes, morbos ciegos (`Kinks`), logística unificada en `/account/vibe`, **Quién te vio** (`/account/views`), **Testimonios** (`/account/testimonials`), **Salud y Seguridad** (`/account/security`), verificación (`/account/verify`) y ajustes.
* **Depuración Ergonómica de la Cabecera (`BrutalistHeader`)**:
  * La cabecera superior conserva únicamente el logo `VESSEL`, el estado de red/sincronización y acceso a filtros/Modo Viajero en Radar.
  * Los subsistemas legados de encuentro (`RendezvousPin`, `EncounterTicket`, `PreFlightChecklist`, `SecureWaypoint`) quedan retirados en favor de **Pacto Express** (`/chat/[id]/pact`).

---

## 9. Logística de Encuentro & Doble Consentimiento Sexual (Pre-Flight)

* **Ficha de Hospedaje Táctica**:
  * Transparencia logística estricta: especifica si se tiene lugar para recibir (`hasPlace`), tipo de vivienda (`solo`, `roommates`, `partner_aware`, `hotel`), comodidades inmediatas (*ducha lista, toallas limpias, ascensor, AC/calefacción*) e insumos (*preservativos, lubricante, toallitas*).
  * Los perfiles con `hasPlace: true` pueden ser filtrados de inmediato en la matriz bajo la condición *"Tiene lugar YA"*.
* **Pacto Express de Encuentro (Sincronizado en el Chat)**:
  * Consolida la coordinación en `/chat/[id]/pact` en 3 bloques simples: **Cuándo** (`Ahora`, `En 1 hora`, `Hoy a la noche`, u horario puntual), **Dónde** (`Mi lugar`, `Su lugar`, `Punto neutral` con zona de referencia y dirección exacta opcional oculta hasta que el anfitrión toque **"Revelar dirección"** en el chat) y **Onda/Despedida** (`Directo`, `Tranquilo / charla`, `Pasar la noche`).
  * La propuesta se envía en tiempo real como tarjeta viva dentro del chat (`vessel_chats/{chatId}/pacts`); el contacto confirma o rechaza en 1 toque y, al marcar **"Ya nos vimos"**, se desbloquea automáticamente la opción de dejar testimonio.
* **Voice Vibe**:
  * Clips de audio limitados estrictamente a **5 segundos** como prueba de presencia, autenticidad y tono de voz, sin saturar el almacenamiento ni permitir notas extensas en el perfil público.

---

## 10. Seguridad Física & Telemetría en Camino (Simplified Safety Model)

* **Derogación de Guardián Silencioso (Dead-Man Switch) & PIN de Coacción**:
  * Para erradicar la sobrecarga cognitiva, complejidad innecesaria y falsos positivos de temporizadores, el Dead-Man switch intrusivo, la pantalla señuelo y el PIN de coacción fueron eliminados del sistema central.
* **Seguridad Ligera & Respeto por el Flujo**:
  * **Modo Sigilo Inmediato**: Activación con un toque para suspender emisiones y ocultar la presencia sin fricción.
  * **Telemetría "Voy en Camino"**: Coordinación precisa en el pacto de cita que notifica al anfitrión en vivo cuando el visitante sale y envía una alerta discreta de arribo sin compartir la ubicación exacta por GPS continuo.
  * **Waypoints en 2 Fases**: Se comparte primero la esquina pública neutra; la dirección exacta con piso y timbre se revela únicamente cuando la persona arriba a la zona.

---

## 11. Dinámicas Post-Encuentro & Salud Preventiva (Doxy-PEP & Exit Protocol)

* **Protocolo de Salida (Exit Protocol)**:
  * Establece la expectativa post-coital para evitar incomodidades sociales: *Fast Encounter* ⏱️ (despedida inmediata), *Chill & Cuddle* 🫂 (ducha y 20-30 min de charla/relax), o *Sleepover* 🌙 (abierto a pasar la noche).
* **Botiquín Clínico Doxy-PEP (Ventana 72 Horas)**:
  * Accesible desde `/safety` y la tarjeta discreta de Salud Sexual en `Perfil → Seguridad` (`/account/security`) para el seguimiento clínico de profilaxis bacteriana post-exposición (sífilis, clamidia, gonorrea).
  * Cuenta regresiva en vivo de la ventana crítica de 72 horas con seguimiento de toma de dosis (Dosis 1 a 24h y Dosis 2 de refuerzo a 72h) de manera 100% confidencial y local.

---

## 12. Modo Dúo (Feature Flag Admin · Fase 2)

* **Modo Dúo (Parejas, `duoModeEnabled` default `false`)**:
  * Controlado en vivo desde `/admin` (`Versión & Despliegues`). Cuando está encendido, dos cuentas verificadas pueden vincularse para mostrarse con doble avatar e insignia `DÚO` en grilla y perfil.

---

## 13. Noche Viva & Hotspots Comunitarios (Feature Flag Admin · Fase 2)

* **Despliegue Progresivo por Densidad Barrial (`nocheVivaEnabled` default `false`)**:
  * Controlado en vivo desde `/admin` (`Versión & Despliegues`). Cuando se enciende, habilita la pestaña **`Noche`** en el dock inferior y desbloquea `/nightlife`, `/nightlife/[id]` y `/radar/places/new` con eventos, mapa de calor anónimo y check-ins agregados.

---

## 15. Grupos Comunitarios (`groupsEnabled` default `true`)

* **Ubicación & Navegación Zero-Modal**:
  * Integrado dentro de **`HILOS`** (`/chat`) mediante la pestaña **`Grupos`** (`[ Hilos | Grupos | Toques ]`), evitando sumar un nodo extra al dock inferior.
  * Opera en 3 subrutas nativas: `/groups/new` (creación), `/groups/[id]` (sala de chat o vista previa de unión si aún no es miembro) y `/groups/[id]/info` (detalle, miembros cercanos, compartir, silenciar y salida).
* **Cuotas & Creación Abierta**:
  * 100% abierto para cuentas Free y Unlimited: unión ilimitada a grupos y tope anti-spam de **hasta 5 grupos creados por usuario**.
  * Visibilidad configurable entre **Público** (listado y buscable por nombre/categoría) y **Solo con enlace** (oculto de búsquedas públicas, acceso mediante enlace o código).
* **Mensajería Grupal Segura (v1)**:
  * Solo se permiten **mensajes de texto plano y enlaces clickeables** con validación estricta de protocolo `http://` / `https://` (`rel="noopener noreferrer nofollow"`). No se admiten adjuntos multimedia ni notas de voz dentro de grupos en v1.
* **Destaque de Gente Cercana & Privacidad**:
  * Los miembros dentro de un radio de **`≤ 2 km`** (con énfasis especial `< 500 m`) se destacan en la cabecera, mensajes y bloque **"Cerca tuyo ahora"** en `/groups/[id]/info`.
  * Respeta estrictamente la discretización Google S2 / Geohash 7 y oculta toda distancia para usuarios en **Modo Sigilo**.
* **Silencio & Notificaciones**:
  * Cada miembro puede silenciar o reactivar notificaciones por grupo; los grupos silenciados apagan el feedback sonoro y se excluyen del contador de novedades en `Hilos`.

---

## 16. Sistema de Reportes y Moderación Comunitaria

* **9 Motivos Canónicos por Severidad (`src/data/reportReasonsCatalog.ts`)**:
  * **P0 Crítica**: `Menor de edad` (`underage_suspicion`), `Contenido íntimo sin consentimiento` (`non_consensual_content`), `Amenazas o violencia` (`safety_concern`).
  * **P1 Alta**: `Acoso u odio` (`harassment_darkroom`), `Venta ilegal o drogas` (`illegal_sales_drugs`), `Perfil falso` (`catfish_fake_photos`).
  * **P2 Media**: `Fotos inapropiadas` (`inappropriate_photos`), `Spam o estafa` (`commercial_spam`), `Otro` (`other`, requiere descripción mínima de 10 caracteres).
  * El motivo legado `ghosting_abuse` se conserva solo para historial administrativo y no se expone en el formulario para no saturar la cola de moderación con conflictos cotidianos ya cubiertos por `Respect Karma Score`.
* **Bloqueo Inmediato Opcional (`hard_boundary`)**:
  * Al reportar un usuario (cuando aún no está bloqueado), el switch **"Bloquear también a [Codename]"** viene encendido por defecto para cortar el chat, revocar bóvedas privadas y ocultarlo del radar en una sola acción.
* **5 Puntos de Entrada Contextuales (Sin ruido en la grilla)**:
  1. **Perfil (`/radar/[id]`)**: menú de seguridad en cabecera y acción discreta al pie del perfil (`source: "profile"`).
  2. **Chat 1:1 (`/chat/[id]`)**: en `ChatTacticalMenu` adjuntando contexto reciente recibido (`source: "chat"`).
  3. **Límites (`/chat/[id]/boundaries`)**: acción secundaria bajo la tarjeta de Bloqueo (`source: "boundary"`).
  4. **Visor Multimedia (`ChatMediaViewerModal`)**: botón en barra superior para fotos/videos recibidos —incluyendo vista única antes de quemarse— (`source: "media_viewer"`).
  5. **Grupos (`/groups/[id]` y `/groups/[id]/info`)**: reporte por mensaje individual (`source: "group_message"`) y reporte del grupo completo (`source: "group_info"`).
  * No se muestra botón de reporte directo en tarjetas de grilla (`ProfileCard`) para preservar la limpieza visual y evitar toques accidentales.
* **Privacidad, Anti-Abuso y Cola Admin (`vessel_reports`)**:
  * Reglas estrictas en `firestore.rules`: cualquier usuario autenticado puede crear reportes con `reporterId == request.auth.uid`, prohibición de auto-reporte en usuarios, estado inicial forzado a `pending` y lectura/resolución exclusiva para administradores (`isAdmin()`).
  * Guardia anti-duplicados cliente de 24 horas por objetivo (o por mensaje en grupos) y suscripción en tiempo real en `/admin` (`ModerationTab`) ordenada por prioridad `P0 → P1 → P2`.



