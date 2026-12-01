# Habilidades, Telemetría y Experiencia Sensorial — Sistema VESSEL

Este documento detalla el catálogo de eventos, telemetría interna, disparadores acústicos de sub-graves y habilidades del sistema.

---

## 1. Arquitectura Acústica ("Silencio Editorial + 5 Señales Orgánicas", Web Audio API)

VESSEL reemplaza los ruidos continuos de interfaz por una arquitectura de **Silencio Editorial**: los botones, pestañas, filtros y tarjetas operan en silencio acústico (con micro-háptica física opcional de `8–12 ms`), reservando la síntesis Web Audio API (`SubBassAudioEngine`) exclusivamente para **5 señales orgánicas, cálidas y discretas** calibradas para parlantes móviles (`260 Hz – 660 Hz`, ondas seno/triángulo con filtro *lowpass* suave y ganancia moderada `0.09–0.16`):

| Señal / Evento | Método Canónico | Perfil Acústico | Duración |
| :--- | :--- | :--- | :---: |
| **Mensaje recibido** *(Chat 1:1 y Grupos no silenciados)* | `playMessageReceived()` | **Gota cálida** (`D4 293.66Hz → A4 440Hz`, lowpass `1600Hz`) + micro-pulso háptico. | `140 ms` |
| **Mensaje enviado** *(Chat 1:1 y Grupos)* | `playMessageSent()` | **Tap de madera suave** (`F4 349.23Hz → 280Hz`, ganancia tenue `0.09`). | `55 ms` |
| **Toque / Onda / Match** *(pulso recibido o mutuo)* | `playPulseMatch()` | **Chispa cálida** (`A4 440Hz → E5 659.25Hz`, lowpass `2000Hz`) + patrón háptico distintivo. | `220 ms` |
| **Hito confirmado** *(Pacto, llegada `<50m`, bóveda, grupo creado)* | `playMilestoneConfirm()` | **Acorde mate suave** (`D4 → F4 → A4`, 3 notas seno filtradas). | `260 ms` |
| **Alerta / Error crítico** *(fallo o alerta de seguridad)* | `playSoftAlert()` | **Pulso sordo amortiguado** (doble seno `220Hz → 165Hz`, lowpass `600Hz`, cero `sawtooth`). | `160 ms` |
| **Controles de UI** *(tabs, filtros, switches, nav)* | `playPulse()`, `playSubBass()`, `playStateSwitch()` | **100% silenciosos en audio** — disparan únicamente vibración háptica discreta si está habilitada. | — |

---

## 2. Eventos de Telemetría y Señales de Ciclo de Vida

Los siguientes eventos son despachados a través del despachador unificado de `VesselContext`:

1. `PULSE_TRANSMITTED` *(canónico)* / `SIGNAL_TRANSMITTED` *(alias legacy)*:
   - Payload: `{ targetProfileId, intensity, timestamp }`.
   - Efecto: Registra el pulso enviado y activa feedback háptico/acústico (75 Hz). Unificado bajo Regla de Negocio #8.
2. `PULSE_RETURNED`:
   - Payload: `{ fromProfileId, timestamp }`.
   - Efecto: Retribuye el pulso al remitente, actualiza `returned: true` e incrementa transmisiones.
3. `BODY_STATE_MUTATED`:
   - Payload: `{ previousState, nextState, timestamp }`.
   - Efecto: Actualiza presencia en radar y conmuta el modo del sintetizador.
4. `RENDEZVOUS_PIN_EMITTED`:
   - Payload: `{ pinCode, expiresAt, geohashCell }`.
   - Efecto: Genera cuenta regresiva de 15 minutos para encuentro efímero.
5. `NO_GHOST_DISCONNECTION_APPLIED`:
   - Payload: `{ targetProfileId, protocol, karmaPointsAwarded }`.
   - Efecto: Otorga puntos de respeto (+5) y actualiza el estado de la conexión en `boundaries`.
6. `ENCRYPTED_VAULT_REVEALED`:
   - Payload: `{ albumId, targetProfileId, durationSeconds }`.
   - Efecto: Desbloquea la bóveda temporalmente con temporizador de caducidad.
7. `APP_SETTINGS_SYNCED`:
   - Payload: `{ language, unitSystem, cloudSyncEnabled, lastBackupAt }`.
   - Efecto: Persiste preferencias globales en almacenamiento local cifrado. *Nota de Privacidad:* Los registros íntimos del `Date Diary`, botiquín Doxy-PEP y contactos de auxilio quedan estrictamente excluidos de la sincronización en nube y permanecen 100% en almacenamiento Local-First.
8. `EN_ROUTE_TRACKER_DISPATCHED`:
   - Payload: `{ targetProfileId, etaMinutes, isArrived, timestamp }`.
   - Efecto: Activa el banner HUD superior y notifica llegada a puerta (<50m).
9. `SAFETY_BEACON_DISPATCHED`:
   - Payload: `{ durationMinutes, emergencyContactLocal, triggerAlarms, isDuress }`.
   - Efecto: Inicia Dead-Man switch con cuenta regresiva en cabecera y alarma a 45 Hz.
10. `DURESS_PIN_ENGAGED`:
    - Payload: `{ pinEntered, timestamp, silentPanicFired }`.
    - Efecto: Salta de inmediato a la pantalla señuelo y dispara auxilio silencioso local.
11. `PRE_FLIGHT_CHECKLIST_COMMITTED`:
    - Payload: `{ rhythm, practices, barrier, vibe, partnerId }`.
    - Efecto: Inserta tarjeta cifrada de acuerdos en el feed del chat efímero.
12. `APP_COVER_ENGAGED`:
    - Payload: `{ trigger: "gyroscope_flip" | "escape_key" | "tap_shortcut", screen: "notepad" }`.
    - Efecto: Cubre la aplicación con el Bloc de Notas brutalista funcional.
13. `DOXYPEP_DOSE_REGISTERED`:
    - Payload: `{ trackerId, partnerCodename, doseType: "24h" | "72h", timestamp }`.
    - Efecto: Registra cumplimiento de profilaxis post-exposición en el Date Diary.
14. `HOTSPOT_CHECKIN_MUTATED`:
    - Payload: `{ hotspotId, action: "check_in" | "check_out", anonymousCount }`.
    - Efecto: Actualiza el conteo de Vessels presentes en saunas/darkrooms en tiempo real.

---

## 3. Modos de Ahorro y Sensores de Hardware

- **Battery State Monitoring (`BatteryStateEngine`)**:
  - `FOREGROUND_ACTIVE`: Muestreo de radar cada 30s.
  - `BACKGROUND_THROTTLED`: Muestreo espaciado cada 15m.
  - `GEOFENCE_PASSIVE`: Activación por eventos de cambio de celda S2.
  - `ECO_SAVER`: Desactiva animaciones continuas y baja el muestreo si la batería es <20%.
