"use client";

import React, { useState, useEffect, useMemo } from "react";
import { StaffMember, SystemFeatureFlags } from "@/types/admin";
import {
  CURRENT_SYSTEM_VERSION,
  SYSTEM_BUILD_TIMESTAMP,
  SYSTEM_BUILD_FORMATTED,
} from "@/lib/version/systemVersionMeta";
import { SYSTEM_CHANGELOG } from "@/lib/version/systemChangelog";
import {
  getSystemControlState,
  triggerForceReload,
  triggerForceLogout,
  updateFeatureFlags,
  SystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";
import {
  seedDemoProfilesToFirestore,
  purgeDemoProfilesFromFirestore,
  subscribeToDemoProfilesStatus,
  DemoDataStatus,
} from "@/lib/firebase/seedService";
import { auth } from "@/lib/firebase/config";
import { purgeLegacyEphemeralAndPactsCloud } from "@/lib/admin/adminService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AdminPageHeader,
  AlertBanner,
  Badge,
  BrutalistButton,
  ConfirmDialog,
  ConnectedButtonGroup,
  FeatureFlagCard,
  SearchInput,
  StealthCard,
  useToast,
} from "@/components/ui";
import {
  Rocket,
  RefreshCw,
  LogOut,
  Clock,
  Calendar,
  CheckCircle2,
  Zap,
  Server,
  Sliders,
  Compass,
  HeartHandshake,
  MapPin,
  Plane,
  Building2,
  CreditCard,
  Sparkles,
  ShieldAlert,
  Scale,
  Database,
  Trash2,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface SystemVersionTabProps {
  currentStaff: StaffMember;
}

export const SystemVersionTab: React.FC<SystemVersionTabProps> = ({ currentStaff }) => {
  const { showToast } = useToast();
  const [controlState, setControlState] = useState<SystemControlState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "core" | "features" | "performance">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAllChangelog, setShowAllChangelog] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const [isConfirmReloadOpen, setIsConfirmReloadOpen] = useState(false);
  const [isConfirmLogoutOpen, setIsConfirmLogoutOpen] = useState(false);
  const [isConfirmSeedOpen, setIsConfirmSeedOpen] = useState(false);
  const [isConfirmPurgeOpen, setIsConfirmPurgeOpen] = useState(false);
  const [isConfirmResetChatsOpen, setIsConfirmResetChatsOpen] = useState(false);

  const [demoStatus, setDemoStatus] = useState<DemoDataStatus>({ count: 0, hasDemoData: false });
  const [isDemoActionLoading, setIsDemoActionLoading] = useState(false);
  const [isResetChatsLoading, setIsResetChatsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getSystemControlState("real").then((state) => {
      if (isMounted) setControlState(state);
    });

    const unsub = subscribeToSystemControl((state) => {
      if (isMounted) setControlState(state);
    }, "real");

    const unsubDemo = subscribeToDemoProfilesStatus((status) => {
      if (isMounted) setDemoStatus(status);
    });

    return () => {
      isMounted = false;
      unsub();
      unsubDemo();
    };
  }, []);

  const canExecuteCommands = currentStaff.role === "superadmin";

  const notifyFeedback = (message: string, tone: "success" | "info" | "warning" = "success") => {
    setActionSuccessMsg(message);
    showToast({ message, tone });
    setTimeout(() => setActionSuccessMsg(null), 5500);
  };

  const effectiveUid = auth?.currentUser?.uid || currentStaff.id;

  const handleExecuteSeedDemo = async () => {
    setIsDemoActionLoading(true);
    try {
      audioEngine.playSubBass(60);
      const result = await seedDemoProfilesToFirestore(currentStaff.email, effectiveUid);
      setIsConfirmSeedOpen(false);
      if (result.success) {
        audioEngine.playVesselCrescendoAlert();
        notifyFeedback(
          `Ecosistema demo completo sembrado con éxito (${result.count} perfiles + chats multimedia, toques, quién te vio, grupos, álbumes, reportes y pactos).`
        );
      } else {
        notifyFeedback(`Error al sembrar demos: ${result.error || "Desconocido"}`, "warning");
      }
    } finally {
      setIsDemoActionLoading(false);
    }
  };

  const handleExecutePurgeDemo = async () => {
    setIsDemoActionLoading(true);
    try {
      audioEngine.playSubBass(45);
      const result = await purgeDemoProfilesFromFirestore(effectiveUid);
      setIsConfirmPurgeOpen(false);
      if (result.success) {
        audioEngine.playPulse();
        notifyFeedback("Base de datos limpia: datos demo purgados.");
      } else {
        notifyFeedback(`Error al purgar demos: ${result.error || "Desconocido"}`, "warning");
      }
    } finally {
      setIsDemoActionLoading(false);
    }
  };

  const handleExecuteForceReload = async () => {
    setIsLoading(true);
    try {
      audioEngine.playSubBass(60);
      const updated = await triggerForceReload(currentStaff, "real");
      setControlState(updated);
      setIsConfirmReloadOpen(false);
      notifyFeedback(
        `Señal de recarga emitida: los navegadores clientes actualizarán a ${CURRENT_SYSTEM_VERSION}.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteForceLogout = async () => {
    setIsLoading(true);
    try {
      audioEngine.playSubBass(45);
      const updated = await triggerForceLogout(currentStaff, "real");
      setControlState(updated);
      setIsConfirmLogoutOpen(false);
      notifyFeedback("Cierre forzado de sesiones ejecutado.", "warning");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFeatureFlag = async (
    flagKey: keyof SystemFeatureFlags,
    currentValue: boolean
  ) => {
    if (!canExecuteCommands || isLoading) return;
    setIsLoading(true);
    try {
      audioEngine.playPulse();
      const updated = await updateFeatureFlags(
        { [flagKey]: !currentValue },
        currentStaff,
        "real"
      );
      setControlState(updated);
      notifyFeedback(
        `Feature Flag "${flagKey}" ${!currentValue ? "activado" : "desactivado"}.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const filteredChangelog = useMemo(() => {
    return SYSTEM_CHANGELOG.filter((entry) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "features" && entry.type === "feature") ||
        (activeFilter === "core" && entry.type === "core") ||
        (activeFilter === "performance" && entry.type === "performance");

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        q === "" ||
        entry.version.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.modules.some((m) => m.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const displayedChangelog =
    showAllChangelog || searchQuery.trim() !== "" || activeFilter !== "all"
      ? filteredChangelog
      : filteredChangelog.slice(0, 3);

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Estado de versión, Feature Flags y control remoto"
        subtitle="Sincronización de clientes, activación modular en vivo y herramientas de entorno."
        icon={<Rocket className="w-5 h-5" />}
        badge={
          <Badge variant="violet" size="xs" pulse mono>
            BUILD ACTIVA: {CURRENT_SYSTEM_VERSION}
          </Badge>
        }
      />

      {actionSuccessMsg && (
        <AlertBanner
          tone="success"
          icon={<CheckCircle2 className="w-4 h-4" />}
          title={actionSuccessMsg}
        />
      )}

      {/* 1. VERSIÓN ACTIVA Y SINCRONIZACIÓN RÁPIDA DE CLIENTES */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <StealthCard tone="card" padding="md" radius="lg" className="xl:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--vessel-accent-ink)]">
              Versión desplegada en vivo
            </span>
            <div className="text-2xl font-extrabold text-glass-primary tabular-nums">
              {CURRENT_SYSTEM_VERSION}
            </div>
            <p className="text-xs text-glass-secondary leading-relaxed">
              Los clientes detectan automáticamente nuevas builds y purgan Service Worker + CacheStorage sin intervención manual.
            </p>
          </div>

          <div className="satin-well-input rounded-2xl p-3.5 space-y-1 text-xs">
            <div className="flex items-center gap-2 text-glass-muted">
              <Calendar className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" />
              <span>Fecha de Despliegue:</span>
            </div>
            <div className="text-sm font-bold text-glass-primary tabular-nums">
              {SYSTEM_BUILD_FORMATTED}
            </div>
            <div className="text-[11px] font-mono text-glass-muted truncate">
              ISO: {SYSTEM_BUILD_TIMESTAMP}
            </div>
          </div>
        </StealthCard>

        <StealthCard tone="card" padding="md" radius="lg" className="xl:col-span-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Sincronización global
              </span>
              <Badge variant="neutral" size="xs">
                Cache-Purge + Reload
              </Badge>
            </div>
            <h3 className="text-base font-bold text-glass-primary">
              Forzar actualización en navegadores clientes
            </h3>
            <p className="text-xs text-glass-secondary leading-relaxed">
              Emite una señal en tiempo real a todos los dispositivos conectados para vaciar caché local y recargar la última versión al instante.
            </p>

            {controlState?.forceReloadTimestamp ? (
              <div className="text-xs text-glass-muted satin-well-input px-3 py-2 rounded-xl tabular-nums">
                Último forzado: {new Date(controlState.forceReloadTimestamp).toLocaleString("es-AR")} ART
                {controlState.lastActionBy ? ` · Por ${controlState.lastActionBy}` : ""}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <BrutalistButton
              variant="primary"
              disabled={!canExecuteCommands || isLoading}
              onClick={() => {
                audioEngine.playPulse();
                setIsConfirmReloadOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              <span>Forzar Recarga en Todos los Clientes</span>
            </BrutalistButton>
            {!canExecuteCommands && (
              <span className="text-[11px] text-glass-muted">
                Requiere rol Superadmin
              </span>
            )}
          </div>
        </StealthCard>
      </div>

      {/* 2. FEATURE FLAGS ACTIVOS EN CLIENTE (SIN FLAGS MUERTOS) */}
      <StealthCard tone="card" padding="lg" radius="lg" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-glass-rim pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--vessel-accent-ink)]">
              <Sliders className="w-4 h-4" />
              <span>Módulos de producto</span>
            </div>
            <h3 className="text-base font-bold text-glass-primary">
              Interruptores de características (Feature Flags)
            </h3>
            <p className="text-xs text-glass-secondary">
              Activá o desactivá módulos en tiempo real para todos los clientes sin redeploy.
            </p>
          </div>
          {!canExecuteCommands && (
            <Badge variant="neutral" size="xs">
              Solo lectura (requiere Superadmin)
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          <FeatureFlagCard
            title="Noche Viva (Mapa, Hotspots y Planes)"
            description="Habilita la pestaña Noche Viva (/nightlife), mapa de calor barrial, hotspots, eventos y planes espontáneos."
            categoryLabel="Descubrimiento"
            icon={<MapPin className="w-4 h-4 text-[var(--vessel-sage-ink)]" />}
            checked={controlState?.featureFlags?.nocheVivaEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "nocheVivaEnabled",
                controlState?.featureFlags?.nocheVivaEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="emerald"
            switchAriaLabel="Toggle Noche Viva"
          />

          <FeatureFlagCard
            title="Modo Dúo (Perfiles de Pareja)"
            description="Habilita la vinculación de parejas en Mi Perfil y las insignias/tarjetas Dúo en el Radar."
            categoryLabel="Social"
            icon={<Users className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
            checked={controlState?.featureFlags?.duoModeEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "duoModeEnabled",
                controlState?.featureFlags?.duoModeEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="violet"
            switchAriaLabel="Toggle Modo Dúo"
          />

          <FeatureFlagCard
            title="Grupos Comunitarios (Chat & Cercanía)"
            description="Habilita la pestaña Grupos dentro de Hilos (/chat), creación/exploración de salas grupales y destaque de miembros cercanos."
            categoryLabel="Comunidad"
            icon={<Users className="w-4 h-4 text-[var(--vessel-sage-ink)]" />}
            checked={controlState?.featureFlags?.groupsEnabled ?? true}
            onChange={() =>
              void handleToggleFeatureFlag(
                "groupsEnabled",
                controlState?.featureFlags?.groupsEnabled ?? true
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="emerald"
            switchAriaLabel="Toggle Grupos Comunitarios"
          />

          <FeatureFlagCard
            title="El Pacto Táctico (3 pasos + PIN)"
            description="Habilita el acuerdo bilateral de horario, lugar y PIN mutuo dentro del chat."
            categoryLabel="Encuentros"
            icon={<HeartHandshake className="w-4 h-4 text-bloodNeon" />}
            checked={controlState?.featureFlags?.pactAgreementEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "pactAgreementEnabled",
                controlState?.featureFlags?.pactAgreementEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="blood"
            switchAriaLabel="Toggle El Pacto"
          />

          <FeatureFlagCard
            title="Pases Finde y Noche (Experimental)"
            description="Ofrece pases cortos de 24h y 72h como alternativa flexible dentro de /upgrade."
            categoryLabel="Monetización"
            icon={<CreditCard className="w-4 h-4 text-[var(--vessel-amber-ink)]" />}
            checked={controlState?.featureFlags?.weekendPassEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "weekendPassEnabled",
                controlState?.featureFlags?.weekendPassEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="violet"
            switchAriaLabel="Toggle Pases Finde"
          />

          <FeatureFlagCard
            title="Modo Viajero y Exploración de Zonas"
            description="Habilita el explorador de ciudades argentinas y barrios en Radar (/radar/travel) junto con el aviso 'Viajo pronto'."
            categoryLabel="Descubrimiento"
            icon={<Plane className="w-4 h-4 text-[var(--vessel-amber-ink)]" />}
            checked={controlState?.featureFlags?.travelModeEnabled ?? true}
            onChange={() =>
              void handleToggleFeatureFlag(
                "travelModeEnabled",
                controlState?.featureFlags?.travelModeEnabled ?? true
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="amber"
            switchAriaLabel="Toggle Modo Viajero"
          />

          <FeatureFlagCard
            className="lg:col-span-2 xl:col-span-3"
            title="Eventos Comerciales de Organizadores (Boliches, Fiestas & Marcas B2B)"
            description="Habilita la publicación de fiestas oficiales y eventos nocturnos de organizadores verificados dentro de Noche Viva."
            categoryLabel="Noche Viva · B2B Comercial"
            icon={<Building2 className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
            checked={controlState?.featureFlags?.organizerEventsEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "organizerEventsEnabled",
                controlState?.featureFlags?.organizerEventsEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="violet"
            switchAriaLabel="Toggle Eventos de Organizadores"
            legalDisclosureTitle="Marco legal, fiscal y regulatorio (B2B Nocturnidad)"
            legalDisclosureIcon={<Scale className="w-4 h-4" />}
            legalDisclosureTone="violet"
            legalDisclosureContent={
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-glass-secondary">
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    1. Régimen Tributario & Facturación (ARCA / AFIP)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    VESSEL opera como tablón informativo sin recaudación directa sobre tickets comerciales; los cobros deben derivarse a plataformas externas de organizadores con CUIT verificado.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    2. Defensa del Consumidor (Ley 24.240)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Los Términos estipulan que VESSEL no es organizador ni garante del evento físico ante cancelaciones o cambios de line-up atribuibles al local.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    3. Seguridad Nocturna, Aforo y Habilitación (AGC / ReBA)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Se requiere verificar personería jurídica y habilitación vigente antes de otorgar la insignia a locales bailables o eventos comerciales.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    4. Derecho de Admisión y No Discriminación (Ley 26.370)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Conductas discriminatorias o violentas en puerta implican revocación inmediata de insignia y publicación.
                  </p>
                </div>
              </div>
            }
          />

          <FeatureFlagCard
            className="lg:col-span-2 xl:col-span-3"
            title="Aviso Clínico Anónimo de ITS a Contactos Recientes"
            description="Permite notificar diagnósticos o sospechas de ITS de forma anónima a contactos recientes (7, 14 o 30 días). Si está apagado, canaliza exclusivamente a red pública de salud."
            categoryLabel="Salud Sexual · Hábeas Data"
            icon={<ShieldAlert className="w-4 h-4 text-bloodNeon" />}
            checked={controlState?.featureFlags?.anonymousStiAlertEnabled ?? false}
            onChange={() =>
              void handleToggleFeatureFlag(
                "anonymousStiAlertEnabled",
                controlState?.featureFlags?.anonymousStiAlertEnabled ?? false
              )
            }
            disabled={!canExecuteCommands || isLoading}
            switchVariant="blood"
            switchAriaLabel="Toggle Aviso Anónimo de ITS"
            legalDisclosureTitle="Marco legal de datos sensibles y protocolo anti-acoso"
            legalDisclosureIcon={<Scale className="w-4 h-4" />}
            legalDisclosureTone="danger"
            legalDisclosureContent={
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-glass-secondary">
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    1. Ley 25.326 de Protección de Datos Personales (Datos Sensibles)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Las alertas operan bajo k-anonimato sin almacenar vínculos médicos identificables atribuibles a personas físicas específicas.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    2. Prevención de Abuso, Venganza y Acoso (Anti-Griefing)
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Cooldown estricto de 14 días por cuenta y mensaje clínico despersonalizado sin individualizar al remitente.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    3. Límites de Responsabilidad Médica y Sanitaria
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    VESSEL no es prestador médico ni laboratorio; no emite diagnósticos ni valida serologías.
                  </p>
                </div>
                <div className="satin-surface-card p-3 rounded-xl space-y-1">
                  <div className="font-bold text-glass-primary">
                    4. Canalización a Red Pública de Salud & Doxy-PEP
                  </div>
                  <p className="text-[11px] text-glass-muted leading-relaxed">
                    Derivación directa a CeSACs, guardias para PEP/Doxy-PEP 72h y Línea 0800-222-3444.
                  </p>
                </div>
              </div>
            }
          />
        </div>
      </StealthCard>

      {/* 3. ZONA AVANZADA Y LABORATORIO DE DEMOS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <StealthCard tone="card" padding="md" radius="lg" className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-bloodNeon flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Seguridad de sesiones
              </span>
              <Badge variant="danger" size="xs">
                Crítico
              </Badge>
            </div>
            <h3 className="text-base font-bold text-glass-primary">
              Cerrar sesiones activas globalmente
            </h3>
            <p className="text-xs text-glass-secondary leading-relaxed">
              Invalida todas las sesiones de clientes activos y solicita nueva autenticación en caso de mantenimiento o emergencia operativa.
            </p>
          </div>

          <BrutalistButton
            variant="danger"
            disabled={!canExecuteCommands || isLoading}
            onClick={() => {
              audioEngine.playSubBass(45);
              setIsConfirmLogoutOpen(true);
            }}
            className="w-full sm:w-auto self-start"
          >
            <LogOut className="w-4 h-4" />
            <span>Forzar Cierre de Sesiones Activas</span>
          </BrutalistButton>
        </StealthCard>

        <StealthCard tone="card" padding="md" radius="lg" className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                <Database className="w-4 h-4" />
                Laboratorio de entorno (Firestore)
              </span>
              <Badge variant={demoStatus.hasDemoData ? "violet" : "neutral"} size="xs">
                {demoStatus.hasDemoData ? `${demoStatus.count} demos activos` : "Base limpia"}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-glass-primary">
              Datos de demostración (isDemo)
            </h3>
            <p className="text-xs text-glass-secondary leading-relaxed">
              Siembra 110 perfiles (<code className="font-mono">isDemo: true</code>), chats multimedia completos (normal, efímero, blur, temporal, álbumes y salida con onda), toques de 3 estados + prioritario, quién te vio, grupos, álbumes públicos/privados + auditoría, testimonios, reportes de moderación, pacto, agenda, favoritos, límites y salud PrEP/Doxy-PEP; o purga todo dejando únicamente datos reales.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <BrutalistButton
              variant="primary"
              disabled={!canExecuteCommands || isDemoActionLoading}
              isLoading={isDemoActionLoading}
              onClick={() => {
                audioEngine.playPulse();
                setIsConfirmSeedOpen(true);
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Sembrar Demos</span>
            </BrutalistButton>

            <BrutalistButton
              variant="danger"
              disabled={!canExecuteCommands || isDemoActionLoading || !demoStatus.hasDemoData}
              onClick={() => {
                audioEngine.playSubBass(50);
                setIsConfirmPurgeOpen(true);
              }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Purgar Demos</span>
            </BrutalistButton>
          </div>

          <BrutalistButton
            variant="outline"
            disabled={!canExecuteCommands || isResetChatsLoading}
            isLoading={isResetChatsLoading}
            onClick={() => {
              audioEngine.playSubBass(50);
              setIsConfirmResetChatsOpen(true);
            }}
            className="w-full"
          >
            <Trash2 className="w-4 h-4" />
            <span>Limpiar efímeros y pactos</span>
          </BrutalistButton>
        </StealthCard>
      </div>

      {/* 4. HISTORIAL DE VERSIONES / CHANGELOG COMPACTO */}
      <StealthCard tone="card" padding="lg" radius="lg" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-glass-primary flex items-center gap-2">
              <Server className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
              <span>Historial de Versiones & Changelog Oficial</span>
            </h3>
            <p className="text-xs text-glass-secondary mt-0.5">
              Registro de versiones desplegadas, mejoras de producto y parches.
            </p>
          </div>

          <ConnectedButtonGroup
            scheme="standard"
            size="sm"
            ariaLabel="Filtrar historial por categoría"
            value={activeFilter}
            onChange={setActiveFilter}
            options={[
              { value: "all", label: "Todos" },
              { value: "core", label: "Core" },
              { value: "features", label: "Features" },
              { value: "performance", label: "Rendimiento" },
            ]}
          />
        </div>

        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Buscar por versión (v2.x), palabra clave o módulo..."
          ariaLabel="Buscar en changelog del sistema"
        />

        <div className="space-y-3 pt-1">
          {displayedChangelog.map((entry) => (
            <div
              key={entry.version}
              className={`rounded-2xl p-4 space-y-2 ${
                entry.isCurrent
                  ? "bg-electricViolet/10 ring-1 ring-inset ring-electricViolet/35"
                  : "satin-well-input"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-glass-primary tabular-nums">
                    {entry.version}
                  </span>
                  {entry.isCurrent && (
                    <Badge variant="violet" size="xs">
                      Activa en vivo
                    </Badge>
                  )}
                  <Badge
                    variant={
                      entry.type === "feature"
                        ? "emerald"
                        : entry.type === "core"
                        ? "violet"
                        : "cyan"
                    }
                    size="xs"
                  >
                    {entry.type}
                  </Badge>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-glass-muted tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" />
                  <span>{entry.formattedDate}</span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-glass-primary">{entry.title}</h4>
              <p className="text-xs text-glass-secondary leading-relaxed">
                {entry.description}
              </p>

              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {entry.modules.map((m) => (
                  <Badge key={m} variant="neutral" size="xs">
                    #{m}
                  </Badge>
                ))}
              </div>
            </div>
          ))}

          {filteredChangelog.length === 0 && (
            <div className="py-8 text-center text-xs text-glass-muted">
              No se encontraron versiones que coincidan con la búsqueda.
            </div>
          )}

          {filteredChangelog.length > 3 && searchQuery.trim() === "" && activeFilter === "all" && (
            <BrutalistButton
              variant="ghost"
              size="sm"
              onClick={() => setShowAllChangelog((prev) => !prev)}
              className="w-full text-xs text-[var(--vessel-accent-ink)]"
            >
              {showAllChangelog ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>Mostrar solo las últimas 3 builds</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>Ver historial completo ({filteredChangelog.length} versiones)</span>
                </>
              )}
            </BrutalistButton>
          )}
        </div>
      </StealthCard>

      {/* DIÁLOGOS DE CONFIRMACIÓN ESTANDARIZADOS DE BIBLIOTECA */}
      <ConfirmDialog
        isOpen={isConfirmReloadOpen}
        onClose={() => setIsConfirmReloadOpen(false)}
        onConfirm={handleExecuteForceReload}
        tone="primary"
        isLoading={isLoading}
        title="¿Forzar Recarga en Todos los Clientes?"
        description={`Todos los dispositivos conectados limpiarán CacheStorage y recargarán automáticamente a la versión ${CURRENT_SYSTEM_VERSION}.`}
        confirmLabel="Confirmar & Forzar Recarga"
        cancelLabel="Cancelar"
      />

      <ConfirmDialog
        isOpen={isConfirmLogoutOpen}
        onClose={() => setIsConfirmLogoutOpen(false)}
        onConfirm={handleExecuteForceLogout}
        tone="danger"
        isLoading={isLoading}
        title="¿Forzar Cierre de Sesiones de Usuarios?"
        description="Esta acción cerrará las sesiones activas de todos los usuarios y solicitará volver a iniciar sesión."
        confirmLabel="Confirmar & Cerrar Sesiones"
        cancelLabel="Cancelar"
      />

      <ConfirmDialog
        isOpen={isConfirmSeedOpen}
        onClose={() => setIsConfirmSeedOpen(false)}
        onConfirm={handleExecuteSeedDemo}
        tone="primary"
        isLoading={isDemoActionLoading}
        title="¿Sembrar 110 Perfiles Demo en BD?"
        description="Inyectará 110 perfiles demo en Firestore junto con conversaciones multimedia, toques (entrantes, prioritarios y onda mutua), quién te vio, grupos, álbumes + auditoría, testimonios, reportes de moderación, pacto, agenda, favoritos, límites y salud PrEP/Doxy-PEP."
        confirmLabel="Confirmar & Sembrar en BD"
        cancelLabel="Cancelar"
      />

      <ConfirmDialog
        isOpen={isConfirmPurgeOpen}
        onClose={() => setIsConfirmPurgeOpen(false)}
        onConfirm={handleExecutePurgeDemo}
        tone="danger"
        isLoading={isDemoActionLoading}
        title="¿Purgar Perfiles Demo de Firestore?"
        description="Eliminará todos los documentos con isDemo: true dejando únicamente usuarios reales en el Radar."
        confirmLabel="Confirmar & Purgar BD"
        cancelLabel="Cancelar"
      />

      <ConfirmDialog
        isOpen={isConfirmResetChatsOpen}
        onClose={() => setIsConfirmResetChatsOpen(false)}
        onConfirm={async () => {
          setIsResetChatsLoading(true);
          try {
            const res = await purgeLegacyEphemeralAndPactsCloud(currentStaff);
            setIsConfirmResetChatsOpen(false);
            notifyFeedback(
              `Limpieza completada: ${res.deletedMessages} efímeros y ${res.deletedPacts} pactos eliminados en ${res.scannedChats} chats.`,
              "success"
            );
          } finally {
            setIsResetChatsLoading(false);
          }
        }}
        tone="danger"
        isLoading={isResetChatsLoading}
        title="¿Limpiar mensajes efímeros y pactos?"
        description="Elimina de Firestore y del almacenamiento local los mensajes efímeros antiguos, pins obsoletos y pactos previos sin borrar chats normales."
        confirmLabel="Confirmar limpieza"
        cancelLabel="Cancelar"
      />
    </div>
  );
};
