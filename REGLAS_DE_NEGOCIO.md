# Reglas de Negocio y Producto — Sistema VESSEL

Este documento establece las reglas de negocio, políticas de producto y restricciones funcionales inmutables de **VESSEL**. Cualquier modificación requiere análisis de impacto y confirmación previa.

---

## 1. Modelo de Cuotas y Membresías (Plan Gratuito vs VESSEL UNLIMITED)

* **Plan Gratuito (`free`)**:
  * Máximo **1 Álbum Público** en el perfil (fotos y clips de muestra).
  * Máximo **1 Bóveda Privada** con acceso bajo autorización y temporizador de 10s.
  * Carga directa de fotos y videos desde celular o notebook.
  * Acceso completo a la Matriz, Radar de proximidad y Darkroom Chat en radio local de **hasta 10 km (10.000m)**.
  * **Exploración de la Matriz (Cuota de 99 Perfiles & Paridad Grindr)**:
    * Las **primeras 99 personas** en la Matriz (posiciones 1 a 99) son 100% accesibles: cualquier usuario puede abrir su ficha completa (`ProfileDetailModal` y `TacticalProfileModal`).
    * **Card Promocional Táctica tras el Perfil 99**: Inmediatamente a continuación del perfil 99 (posición visual 100), se presenta una tarjeta promocional de `VESSEL UNLIMITED` explicando el límite de radar gratuito y ofreciendo desbloquear la comunidad completa en 1 tap.
    * **Perfiles Más Allá de 99 (100+)**: Para usuarios del plan gratuito, los perfiles a partir del número 100 se muestran en modo restringido (`🔒 UNLIMITED`); hacer click en su tarjeta o píldoras no abre el perfil sino que dispara el paywall modal de membresía (`UnlimitedPaywallModal`).
  * **Alcance Táctico a Distancia (> 10 km)**:
    * Los perfiles lejanos se visualizan con **Intriga Táctica** (desenfoque de silueta `blur-[8px]` y biografía clasificada).
    * El envío de **Pulsos Rápidos (1-Tap)** se mantiene gratuito e ilimitado para expresar atracción.
    * El **Darkroom Chat** con perfiles a más de 10 km es **gratuito si existe Sintonía Mutua** (ambos perfiles se enviaron o devolvieron un pulso recíproco).
    * Sin sintonía mutua, el chat directo inmediato a más de 10 km requiere `VESSEL UNLIMITED`.
* **Membresía Oficial: `VESSEL UNLIMITED` (`unlimited`)**:
  * **Lema Oficial**: *"Álbumes, bóvedas y señales ilimitadas."*
  * **Desbloqueo Total de la Matriz (Sin Topes)**: Acceso irrestricto a todos los perfiles de la matriz (100+ personas sin límite) y desaparición automática de cards promocionales de cuota.
  * **Transmisión Satelital de Largo Alcance (>10 km)**: Visualización 100% nítida de fotos, biografías completas y apertura de Darkroom Chat inmediato con perfiles a cualquier distancia sin esperar respuesta al pulso (*Skip the line*).
  * **Álbumes Públicos & Bóvedas Privadas Ilimitadas**: Creación de multi-bóvedas temáticas (*Sensual, Kink, Gym, Cruising*).
  * **Clips de Video en Alta Definición**: Carga y reproducción de video-loops HD en galerías y bóvedas.
  * **Llaves de Acceso Granulares**: Autorización individual de álbumes específicos para cada match o contacto.
  * **Temporizador Efímero Configurable**: Ajuste de duración (10s, 30s, 60s o ilimitado).
  * **Radar Táctico & Boost de Presencia**: Mayor visibilidad en la matriz sin comprometer la privacidad geoespacial.

---

## 2. Protocolo de Doble Consentimiento en Testimonios

* **Condición de Emisión**: Un usuario **A** solo puede dejar un testimonio sobre el usuario **B** si existe un encuentro físico validado mediante:
  1. Coincidencia de proximidad física (*Geofencing <50m*).
  2. Intercambio y validación exitosa de un *Rendezvous PIN*.
  3. Acuerdo mutuo explícito en el canal de chat.
* **Control de Visibilidad**: El usuario receptor (**B**) tiene control absoluto y unilateral sobre la publicación: puede marcar el testimonio como *Público* en su perfil o mantenerlo *Oculto*, previniendo difamación o toxicidad.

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

* **Prohibición de Ambigüedad Social**: La plataforma evita desaparecer sin explicación pero mantiene el control simple en 3 acciones de 1 toque desde `/chat/[id]/boundaries`:
  1. **Silenciar**: Apaga notificaciones y vibración del hilo sin cerrar la charla ni ocultar el perfil.
  2. **Despedirse con buena onda (+5 Respeto)**: Envía un mensaje breve respetuoso prearmado y archiva el chat en modo Solo Lectura.
  3. **Bloquear**: Desconecta el chat de inmediato, revoca llaves de álbumes privados y oculta el perfil del radar.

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

* **Privacidad Absoluta de la Agenda (`/diary`)**: Estructura simple en **2 pestañas (`Próximos` + `Historial`)** almacenada localmente sin sincronizaciones de CRM complejas, con puntaje individual (`1–5★`), estado de repetición (`Sí / Tal vez / No`) y notas privadas colapsables.
* **Salud Sexual y Emergencias (`/safety` y tarjeta en `Perfil → Seguridad`)**: Enfoque exclusivo en cuidado sexual preventivo (`Doxy-PEP 72h`, calendario `PrEP 90 días`, aviso anónimo de exposición a ITS) y líneas oficiales (`107` Emergencias Médicas / `0800-222-3444` Salud Sexual), sin trackers ni menciones de sustancias.

---

## 8. Sistema de Pulsos (Interacción Rápida & Telemetría Estandarizada)

* **Denominación Estandarizada Universal**:
  * La interacción rápida de 1-tap (equivalente a los *Taps* de Grindr o *Flash* de The Blowers) se denomina oficialmente **"Pulso"** (en plural **"Pulsos"** / en inglés **"Pulse"** / **"Pulses"**).
  * La acción se unifica bajo el término **"Mandar Pulso"** (*"Send Pulse"*), con estado **"Pulso enviado"** (*"Pulse sent"*), independientemente del rol del usuario (activo, pasivo, versátil, etc.).
  * Los botones conservan su iconografía táctica o de rol (ej. 🍑, 🍆, ⚡), pero con semántica y feedback unificado.
* **Bandeja de Pulsos Integrada en HILOS**:
  * La gestión de pulsos (toques) entrantes, mutuos y enviados está integrada directamente en la bandeja de **"HILOS"** (`/chat`), como sub-pestaña de primer nivel (`"Pulsos"`), optimizando la ergonomía mobile y eliminando pantallas huérfanas.
  * Informa en tiempo real con un badge dinámico en la barra inferior (nodo `HILOS`) la suma combinada de toques entrantes y mensajes no leídos.
  * Permite consultar la lista de perfiles que te enviaron un pulso (con distancia aproximada y tiempo transcurrido), devolver el pulso con 1-tap y abrir el chat efímero inmediatamente.
  * Incluye la sub-pestaña **"Enviados"** para auditar a qué perfiles se emitieron pulsos desde la grilla o el radar.

---

## 14. Arquitectura de Navegación Canónica y Ergonomía Thumb-First

* **Barra de Navegación Inferior (`BrutalistNav`)**:
  * Dock suspendido ergonómico con 4 nodos por defecto (**`Radar`**, **`Hilos`**, **`Agenda`**, **`Perfil`**) que escala automáticamente a 5 nodos (**`+ Noche`**) cuando el flag administrativo `nocheVivaEnabled` está encendido:
    1. **`Radar`** (`/radar`): Grilla geoespacial, presencia unificada (*Ahora / Hoy / Modo Tranqui*), Filtros limpios y Modo Viajero (`/radar/travel`).
    2. **`Hilos`** (`/chat`): Bandeja integrada de **Chats** y **Pulsos/Toques** entrantes, mutuos y enviados.
    3. **`Noche`** (`/nightlife`, *Feature Flag Admin `nocheVivaEnabled`, `false` por defecto*): Eventos nocturnos, mapa de calor y hotspots cuando existe densidad real por barrio.
    4. **`Agenda`** (`/diary`): Tus próximos pactos/encuentros e historial privado simple con calificación de 1 a 5 estrellas.
    5. **`Perfil`** (`/account`): Identidad, estado corporal, álbumes, morbos ciegos (`Kinks`), logística, **Seguridad & Salud Sexual** (`/account/security` + `/safety`) y ajustes.
* **Depuración Ergonómica de la Cabecera (`BrutalistHeader`)**:
  * La cabecera superior conserva únicamente el logo `VESSEL`, el estado de red/sincronización y la píldora activa de Rendezvous PIN cuando existe un encuentro en curso.

---

## 9. Logística de Encuentro & Doble Consentimiento Sexual (Pre-Flight)

* **Ficha de Hospedaje Táctica**:
  * Transparencia logística estricta: especifica si se tiene lugar para recibir (`hasPlace`), tipo de vivienda (`solo`, `roommates`, `partner_aware`, `hotel`), comodidades inmediatas (*ducha lista, toallas limpias, ascensor, AC/calefacción*) e insumos (*preservativos, lubricante, toallitas*).
  * Los perfiles con `hasPlace: true` pueden ser filtrados de inmediato en la matriz bajo la condición *"Tiene lugar YA"*.
* **Pacto Táctico de Encuentro (3 Pasos)**:
  * Consolida la coordinación antes de verse en `/chat/[id]/pact`: dónde y cuándo (waypoint público Fase 1 → dirección privada Fase 2 al confirmar + aviso en camino), cuidados/despedida (`PrEP + I=I`, `Doxy-PEP`, `Preservativo` y protocolo de salida) y firma por deslizamiento con PIN bilateral.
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


