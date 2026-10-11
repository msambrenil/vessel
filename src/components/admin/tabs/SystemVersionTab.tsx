"use client";

import React, { useState, useEffect, useMemo } from "react";
import { StaffMember, SystemFeatureFlags } from "@/types/admin";
import {
  CURRENT_SYSTEM_VERSION,
  SYSTEM_BUILD_TIMESTAMP,
  SYSTEM_BUILD_FORMATTED,
  SYSTEM_CHANGELOG,
  SystemVersionEntry,
} from "@/lib/version/systemVersion";
import {
  getSystemControlState,
  triggerForceReload,
  triggerForceLogout,
  updateFeatureFlags,
  SystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getActiveAppMode } from "@/lib/storage/localStorageSync";
import { BrutalistSwitch } from "@/components/ui/BrutalistSwitch";
import {
  Rocket,
  RefreshCw,
  LogOut,
  Clock,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Check,
  Zap,
  Info,
  Server,
  Terminal,
  Sliders,
  Radio,
  Compass,
  HeartHandshake,
  MapPin,
  Building2,
  CreditCard,
  Sparkles,
  ShieldAlert,
  Scale,
  FileText,
  HeartPulse,
  Ticket,
} from "lucide-react";

interface SystemVersionTabProps {
  currentStaff: StaffMember;
}

export const SystemVersionTab: React.FC<SystemVersionTabProps> = ({ currentStaff }) => {
  const appMode = getActiveAppMode();
  const [controlState, setControlState] = useState<SystemControlState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Estados de modales de confirmación
  const [isConfirmReloadOpen, setIsConfirmReloadOpen] = useState(false);
  const [isConfirmLogoutOpen, setIsConfirmLogoutOpen] = useState(false);

  // Cargar estado inicial y suscribirse en tiempo real
  useEffect(() => {
    let isMounted = true;
    getSystemControlState(appMode).then((state) => {
      if (isMounted) setControlState(state);
    });

    const unsub = subscribeToSystemControl((state) => {
      if (isMounted) setControlState(state);
    }, appMode);

    return () => {
      isMounted = false;
      unsub();
    };
  }, [appMode]);

  // Manejo de comando: Forzar recarga de versión
  const handleExecuteForceReload = async () => {
    setIsLoading(true);
    try {
      audioEngine.playSubBass(60);
      const updated = await triggerForceReload(currentStaff, appMode);
      setControlState(updated);
      setIsConfirmReloadOpen(false);
      setActionSuccessMsg(
        `¡Señal de recarga enviada con éxito! Todos los navegadores clientes actualizarán a ${CURRENT_SYSTEM_VERSION}.`
      );
      setTimeout(() => setActionSuccessMsg(null), 6000);
    } catch (err) {
      console.error("Error forzando recarga:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Manejo de comando: Forzar cierre de sesiones
  const handleExecuteForceLogout = async () => {
    setIsLoading(true);
    try {
      audioEngine.playSubBass(45);
      const updated = await triggerForceLogout(currentStaff, appMode);
      setControlState(updated);
      setIsConfirmLogoutOpen(false);
      setActionSuccessMsg(
        "¡Cierre forzado de sesiones ejecutado! Los usuarios deberán re-autenticarse."
      );
      setTimeout(() => setActionSuccessMsg(null), 6000);
    } catch (err) {
      console.error("Error forzando cierre de sesión:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Manejo de comando: Alternar Feature Flags en tiempo real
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
        appMode
      );
      setControlState(updated);
      setActionSuccessMsg(
        `Feature Flag "${flagKey}" actualizado a ${!currentValue ? "ACTIVADO" : "DESACTIVADO"}.`
      );
      setTimeout(() => setActionSuccessMsg(null), 5000);
    } catch (err) {
      console.error("Error actualizando feature flag:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrado reactivo de versiones y changelog
  const filteredChangelog = useMemo(() => {
    return SYSTEM_CHANGELOG.filter((entry) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "features" && entry.type === "feature") ||
        (activeFilter === "bugfix" && entry.type === "bugfix") ||
        (activeFilter === "core" && entry.type === "core") ||
        (activeFilter === "performance" && entry.type === "performance");

      const matchesSearch =
        searchQuery.trim() === "" ||
        entry.version.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.modules.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const canExecuteCommands = currentStaff.role === "superadmin";

  return (
    <div className="space-y-6">
      {/* 1. CABECERA MAESTRA: VERSIÓN ACTUAL, FECHA/HORA & ESTADO */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-surface p-5 sm:p-6 shadow-card-elevation space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[10px] font-mono uppercase tracking-widest text-electricViolet font-bold">
                TELEMETRÍA DE DESPLIEGUE // VERSIÓN EN VIVO
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-electricViolet/20 text-electricViolet-glow border border-electricViolet/40 flex items-center gap-1.5 shadow-[0_0_12px_rgba(168,85,247,0.3)]">
                <span className="w-2 h-2 rounded-full bg-electricViolet-glow animate-ping" />
                <span>BUILD ACTIVA: {CURRENT_SYSTEM_VERSION}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black font-mono text-white tracking-tight mt-1">
              Estado de Versión & Control Remoto
            </h2>
            <p className="text-xs text-neutral-400 mt-1 max-w-3xl leading-relaxed">
              Monitoreo del release en producción y herramientas de sincronización forzada para erradicar el estancamiento de caché en navegadores móviles (iOS / Android).
            </p>
          </div>

          {/* Tarjeta de Resumen con Fecha y Hora */}
          <div className="flex items-center gap-4 bg-black/40 border border-white/10 rounded-xl p-3 sm:p-3.5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                <Calendar className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>Fecha de Despliegue:</span>
              </div>
              <div className="text-sm font-bold font-mono text-white">
                {SYSTEM_BUILD_FORMATTED}
              </div>
              <div className="text-[10px] font-mono text-neutral-500">
                ISO: {SYSTEM_BUILD_TIMESTAMP}
              </div>
            </div>
          </div>
        </div>

        {/* Notificación de Éxito al Ejecutar Comando */}
        {actionSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-xs flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* 2. ZONA DE COMANDOS TÁCTICOS: FORZAR RECARGA & FORZAR LOGOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Comando 1: Forzar Carga de Última Versión */}
        <div className="rounded-2xl border border-white/10 bg-obsidian-surface p-5 space-y-4 shadow-card-elevation flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-electricViolet-glow font-bold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                SINCRONIZACIÓN DE CLIENTES
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-neutral-400 border border-white/10">
                CACHE-PURGE + RELOAD
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white">
              Forzar Carga de Última Versión
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Emite una señal en tiempo real a todos los móviles y navegadores web activos para que purguen de inmediato sus cachés locales (Service Worker, CacheStorage, HTTP disk cache) y recarguen automáticamente el código más reciente.
            </p>

            {controlState?.forceReloadTimestamp ? (
              <div className="text-[10px] font-mono text-neutral-500 bg-black/30 p-2 rounded-lg border border-white/5 space-y-0.5">
                <div>Último forzado: {new Date(controlState.forceReloadTimestamp).toLocaleString("es-AR")} ART</div>
                {controlState.lastActionBy && <div>Por: {controlState.lastActionBy}</div>}
              </div>
            ) : null}
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={!canExecuteCommands || isLoading}
              onClick={() => {
                audioEngine.playPulse();
                setIsConfirmReloadOpen(true);
              }}
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer touch-manipulation ${
                canExecuteCommands
                  ? "bg-electricViolet hover:bg-electricViolet-glow text-white shadow-violet-soft"
                  : "bg-white/5 text-neutral-500 cursor-not-allowed border border-white/5"
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Forzar Recarga en Todos los Clientes</span>
            </button>
            {!canExecuteCommands && (
              <p className="text-[10px] font-mono text-neutral-500 text-center mt-1.5">
                * Requiere rol Superadmin para emitir señales maestras
              </p>
            )}
          </div>
        </div>

        {/* Comando 2: Forzar Cierre de Sesión Global */}
        <div className="rounded-2xl border border-white/10 bg-obsidian-surface p-5 space-y-4 shadow-card-elevation flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-bloodNeon font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                SEGURIDAD & SESIONES
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-bloodNeon/15 text-bloodNeon border border-bloodNeon/30">
                AUTH INVALIDATION
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white">
              Forzar Cierre de Sesiones de Usuarios
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Invalida las credenciales de sesión en toda la app móvil. Cualquier usuario conectado será desconectado limpiamente de inmediato y deberá volver a identificarse (ideal ante rotaciones de claves o parches críticos).
            </p>

            {controlState?.forceLogoutTimestamp ? (
              <div className="text-[10px] font-mono text-neutral-500 bg-black/30 p-2 rounded-lg border border-white/5 space-y-0.5">
                <div>Último forzado: {new Date(controlState.forceLogoutTimestamp).toLocaleString("es-AR")} ART</div>
                {controlState.lastActionBy && <div>Por: {controlState.lastActionBy}</div>}
              </div>
            ) : null}
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={!canExecuteCommands || isLoading}
              onClick={() => {
                audioEngine.playSubBass(50);
                setIsConfirmLogoutOpen(true);
              }}
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer touch-manipulation ${
                canExecuteCommands
                  ? "bg-bloodNeon/20 hover:bg-bloodNeon/30 border border-bloodNeon/50 text-bloodNeon shadow-[0_0_15px_rgba(255,0,85,0.2)]"
                  : "bg-white/5 text-neutral-500 cursor-not-allowed border border-white/5"
              }`}
            >
              <LogOut className="w-4 h-4" />
              <span>Forzar Cierre de Sesiones Activas</span>
            </button>
            {!canExecuteCommands && (
              <p className="text-[10px] font-mono text-neutral-500 text-center mt-1.5">
                * Requiere rol Superadmin para invalidar sesiones globales
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2.5 INTERRUPTORES DE CARACTERÍSTICAS (FEATURE FLAGS & MIGRACIÓN AL ORBE) */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-surface p-5 sm:p-6 space-y-5 shadow-card-elevation">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-electricViolet font-bold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                CONTROL DE DESPLIEGUE MODULAR
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-electricViolet/15 text-electricViolet border border-electricViolet/30">
                FASE 0 — BASE TÉCNICA
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-1">
              Interruptores de Características (Feature Flags)
            </h3>
            <p className="text-xs text-neutral-400">
              Activa o desactiva módulos de la visión de primeros principios en tiempo real para todos los clientes sin requerir despliegue de código.
            </p>
          </div>
          {!canExecuteCommands && (
            <span className="text-[10px] font-mono text-neutral-500 self-start sm:self-auto">
              * Solo lectura (requiere superadmin)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Flag 1: Shell 3.0 & Orbe */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-electricViolet" />
                  <span>Shell 3.0: Navegación &amp; Orbe</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Activa la barra ergonómica de 3 accesos con el Orbe central y la Marea a pantalla completa.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.orbNavigationEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "orbNavigationEnabled",
                    controlState?.featureFlags?.orbNavigationEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="violet"
                aria-label="Toggle Shell 3.0 &amp; Orbe"
              />
            </div>
          </div>

          {/* Flag 2: Eco Diario */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Eco: Ritual de Audio (20:00)</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Habilita la pregunta cultural diaria de 5-15s en formato &quot;dar para recibir&quot;.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.ecoDailyPromptEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "ecoDailyPromptEnabled",
                    controlState?.featureFlags?.ecoDailyPromptEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="violet"
                aria-label="Toggle Eco Diario"
              />
            </div>
          </div>

          {/* Flag 3: Resonancia en Servidor */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Resonancia Recíproca Segura</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Cálculo del Mapa de Deseo en endpoint backend con protección anti-sondeo.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.desireResonanceEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "desireResonanceEnabled",
                    controlState?.featureFlags?.desireResonanceEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="violet"
                aria-label="Toggle Resonancia Recíproca"
              />
            </div>
          </div>

          {/* Flag 4: El Pacto */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-bloodNeon" />
                  <span>El Pacto (Deslizar para Aceptar)</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Unifica Pre-Flight, Ficha de Hospedaje y Salida en una tarjeta única de encuentro.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.pactAgreementEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "pactAgreementEnabled",
                    controlState?.featureFlags?.pactAgreementEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="blood"
                aria-label="Toggle El Pacto"
              />
            </div>
          </div>

          {/* Flag 5: Noche Viva */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Noche Viva &amp; Planes de Usuarios</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Mapa de calor barrial con k-anonimato y planes comunitarios espontáneos.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.nocheVivaEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "nocheVivaEnabled",
                    controlState?.featureFlags?.nocheVivaEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="emerald"
                aria-label="Toggle Noche Viva"
              />
            </div>
          </div>

          {/* Flag 6: Eventos de Organizadores B2B & Boliches (Con Desglose Legal y Regulatorio) */}
          <div className="p-4 sm:p-5 rounded-xl border border-purple-500/30 bg-purple-950/15 space-y-4 md:col-span-2 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-purple-400 font-bold flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    NOCHE VIVA // B2B COMERCIAL &amp; NOCTURNIDAD
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded border font-bold ${
                    controlState?.featureFlags?.organizerEventsEnabled
                      ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                      : "bg-white/5 text-neutral-400 border-white/10"
                  }`}>
                    {controlState?.featureFlags?.organizerEventsEnabled ? "MÓDULO ACTIVO" : "MÓDULO INACTIVO"}
                  </span>
                </div>
                <h4 className="text-sm font-bold font-mono text-white flex items-center gap-2">
                  <span>Eventos Comerciales de Organizadores (Boliches, Fiestas &amp; Marcas B2B)</span>
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  Habilita la publicación de fiestas oficiales, saunas y eventos de productores nocturnos en el feed de Noche Viva, mostrando insignias de Organizador Verificado 🪩, dirección física y precios de entradas con enlaces directos.
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-start shrink-0">
                <span className="text-xs font-mono font-bold text-neutral-400">
                  {controlState?.featureFlags?.organizerEventsEnabled ? "ON" : "OFF"}
                </span>
                <BrutalistSwitch
                  checked={controlState?.featureFlags?.organizerEventsEnabled ?? false}
                  onChange={() =>
                    handleToggleFeatureFlag(
                      "organizerEventsEnabled",
                      controlState?.featureFlags?.organizerEventsEnabled ?? false
                    )
                  }
                  disabled={!canExecuteCommands || isLoading}
                  size="md"
                  variant="violet"
                  aria-label="Toggle Eventos de Organizadores"
                />
              </div>
            </div>

            {/* Panel de Advertencias Legales, Fiscales y Regulatorias */}
            <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-purple-300 font-bold uppercase tracking-wider text-[11px] border-b border-white/10 pb-2">
                <Scale className="w-3.5 h-3.5 text-purple-400" />
                <span>MARCO LEGAL, FISCAL Y REGULATORIO A CONSIDERAR ANTES DE ACTIVAR:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-sans text-neutral-300 leading-relaxed">
                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-purple-400">1.</span>
                    <span>Régimen Tributario &amp; Facturación (ARCA / AFIP)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    La intermediación o cobro de comisiones sobre tickets comerciales activa obligaciones tributarias ante ARCA (ex-AFIP) como agente de recaudación o intermediario de servicios digitales (RG 5329), IVA sobre comisiones e Ingresos Brutos (Convenio Multilateral en CABA/PBA). VESSEL opera como tablón informativo sin recaudación directa; los cobros deben derivarse a plataformas externas de los propios organizadores con CUIT verificado.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-purple-400">2.</span>
                    <span>Defensa del Consumidor (Ley 24.240)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    Cancelaciones de fechas, sobreventa o alteración de line-ups pueden generar reclamos solidarios si la app no delimita su rol. Los Términos y Condiciones deben estipular expresamente que VESSEL no es organizador, productor ni garante del evento físico, eximiendo a la plataforma de reintegros por fallas atribuibles al local comercial.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-purple-400">3.</span>
                    <span>Seguridad Nocturna, Aforo y Habilitación (AGC / ReBA)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    Locales bailables y boliches están sujetos a rigurosas inspecciones de Bomberos, límites de aforo y habilitaciones comerciales (Agencia Gubernamental de Control en CABA, Registro Provincial ReBA en PBA). Publicitar recintos clausurados o clandestinos expone a la plataforma a sanciones contravencionales. Se requiere verificar personería jurídica y habilitación vigente antes de otorgar la insignia.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-purple-400">4.</span>
                    <span>Derecho de Admisión y No Discriminación (Ley 26.370)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    La Ley 26.370 prohíbe taxativamente la discriminación arbitraria por orientación sexual, identidad de género, expresión corporal o vestimenta. Si un organizador verificado incurre en conductas discriminatorias o violentas en puerta denunciadas por usuarios de VESSEL, su insignia y publicación serán revocadas de inmediato.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Flag 8: Aviso Anónimo de ITS a Contactos Recientes (Con Desglose Legal y de Salud) */}
          <div className="p-4 sm:p-5 rounded-xl border border-red-500/30 bg-red-950/15 space-y-4 md:col-span-2 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    SALUD SEXUAL &amp; BIOÉTICA // HÁBEAS DATA
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded border font-bold ${
                    controlState?.featureFlags?.anonymousStiAlertEnabled
                      ? "bg-red-500/20 text-red-300 border-red-500/40"
                      : "bg-white/5 text-neutral-400 border-white/10"
                  }`}>
                    {controlState?.featureFlags?.anonymousStiAlertEnabled ? "MÓDULO ACTIVO" : "MÓDULO INACTIVO"}
                  </span>
                </div>
                <h4 className="text-sm font-bold font-mono text-white flex items-center gap-2">
                  <span>Aviso Clínico Anónimo de ITS a Contactos Recientes</span>
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  Permite a los usuarios notificar diagnósticos o sospechas de ITS de forma 100% anónima a parejas registradas en su Agenda de Encuentros (7, 14 o 30 días). Si se desactiva, el modal entra en modo pausa regulatoria y canaliza a los usuarios exclusivamente hacia centros de salud públicos (CeSACs, hospitales y Doxy-PEP).
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-start shrink-0">
                <span className="text-xs font-mono font-bold text-neutral-400">
                  {controlState?.featureFlags?.anonymousStiAlertEnabled ? "ON" : "OFF"}
                </span>
                <BrutalistSwitch
                  checked={controlState?.featureFlags?.anonymousStiAlertEnabled ?? false}
                  onChange={() =>
                    handleToggleFeatureFlag(
                      "anonymousStiAlertEnabled",
                      controlState?.featureFlags?.anonymousStiAlertEnabled ?? false
                    )
                  }
                  disabled={!canExecuteCommands || isLoading}
                  size="md"
                  variant="blood"
                  aria-label="Toggle Aviso Anónimo de ITS"
                />
              </div>
            </div>

            {/* Panel de Advertencias Legales, Privacidad y Bioética */}
            <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-red-300 font-bold uppercase tracking-wider text-[11px] border-b border-white/10 pb-2">
                <Scale className="w-3.5 h-3.5 text-red-400" />
                <span>MARCO LEGAL DE DATOS SENSIBLES, PRIVACIDAD Y PROTOCOLO ANTI-ACOSO:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-sans text-neutral-300 leading-relaxed">
                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-red-400">1.</span>
                    <span>Ley 25.326 de Protección de Datos Personales (Datos Sensibles)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    Los datos sobre la salud y la vida sexual son calificados expresamente como &quot;Datos Sensibles&quot; (Arts. 2, 7 y 8 de la Ley 25.326 de Hábeas Data en Argentina). Su tratamiento automatizado exige consentimiento informado y desvinculación criptográfica irreversible. VESSEL no almacena relaciones identificables en base de datos: las alertas operan bajo k-anonimato para asegurar que ninguna auditoría judicial o filtración técnica pueda asociar una persona física con un diagnóstico específico.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-red-400">2.</span>
                    <span>Prevención de Abuso, Venganza y Acoso (Anti-Griefing)</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    Riesgo de que usuarios utilicen la función maliciosamente para generar pánico moral, extorsión o desprestigio hacia exparejas. Para neutralizarlo: (a) Se aplica un límite de frecuencia estricto (cooldown de 14 días por cuenta); (b) El texto emitido a los receptores es clínico, preventivo y despersonalizado (&quot;Un contacto reciente sugirió un chequeo de rutina&quot;), sin acusaciones, culpabilización ni detalles que individualicen al remitente.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-red-400">3.</span>
                    <span>Límites de Responsabilidad Médica y Sanitaria</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    VESSEL es una red social y de encuentro entre pares, no un prestador médico habilitado ni un laboratorio de análisis clínicos. La plataforma no emite diagnósticos ni valida serologías. La interfaz contiene descargos expresos eximiendo a VESSEL de responsabilidad por falsos positivos o negativos, canalizando siempre a centros públicos de testeo.
                  </p>
                </div>

                <div className="bg-white/[0.02] p-2.5 rounded-lg border border-white/5 space-y-1">
                  <div className="font-mono text-white font-bold flex items-center gap-1.5 text-[11px]">
                    <span className="text-red-400">4.</span>
                    <span>Canalización a Red Pública de Salud &amp; Doxy-PEP</span>
                  </div>
                  <p className="text-neutral-400 text-[10px]">
                    Tanto con el módulo activo como inactivo, la app provee asistencia directa hacia los Centros de Salud y Acción Comunitaria (CeSACs en CABA), guardias de infectología hospitalaria para Profilaxis Post-Exposición (PEP y Doxy-PEP dentro de las 72 hs) y la Línea Nacional de Salud Sexual 0800-222-3444 del Ministerio de Salud.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Flag 7: Pases Finde / Noche */}
          <div className="p-4 rounded-xl border border-white/5 bg-black/40 space-y-3 md:col-span-2">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-amber-300" />
                  <span>Pases Finde &amp; Noche (Monetización Flexible)</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Ofrece pases cortos de 24h y 72h vía Mercado Pago en lugar del bloqueo rígido de 99 perfiles.
                </p>
              </div>
              <BrutalistSwitch
                checked={controlState?.featureFlags?.weekendPassEnabled ?? false}
                onChange={() =>
                  handleToggleFeatureFlag(
                    "weekendPassEnabled",
                    controlState?.featureFlags?.weekendPassEnabled ?? false
                  )
                }
                disabled={!canExecuteCommands || isLoading}
                size="sm"
                variant="violet"
                aria-label="Toggle Pases Finde"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. HISTORIAL COMPLETO DE CAMBIOS (CHANGELOG & RELEASE LOG) */}
      <div className="rounded-2xl border border-white/10 bg-obsidian-surface p-5 sm:p-6 space-y-5 shadow-card-elevation">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold font-mono text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-electricViolet-glow" />
              <span>Historial de Versiones & Changelog Oficial</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Registro inmutable de versiones desplegadas, parches, refactors y mejoras arquitectónicas.
            </p>
          </div>

          {/* Filtros por Categoría */}
          <div className="flex items-center gap-1.5 flex-wrap bg-black/40 p-1 rounded-xl border border-white/10">
            {[
              { id: "all", label: "Todos" },
              { id: "core", label: "Core" },
              { id: "features", label: "Features" },
              { id: "performance", label: "Rendimiento" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFilter(f.id);
                  audioEngine.playPulse();
                }}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  activeFilter === f.id
                    ? "bg-electricViolet text-white shadow-violet-soft"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Buscador de Versiones */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por versión (v2.x), palabra clave, módulo o cambio..."
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-electricViolet"
          />
        </div>

        {/* Lista de Entradas de Versión */}
        <div className="space-y-4 pt-2">
          {filteredChangelog.map((entry) => (
            <div
              key={entry.version}
              className={`rounded-xl border p-4 sm:p-5 transition-all ${
                entry.isCurrent
                  ? "bg-electricViolet/10 border-electricViolet/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]"
                  : "bg-black/40 border-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-base font-black font-mono text-white">
                    {entry.version}
                  </span>
                  {entry.isCurrent && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-electricViolet text-white shadow-violet-soft">
                      ACTIVA EN VIVO
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border ${
                      entry.type === "core"
                        ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                        : entry.type === "feature"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-blue-500/20 text-blue-300 border-blue-500/40"
                    }`}
                  >
                    {entry.type}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                  <Clock className="w-3.5 h-3.5 text-electricViolet-glow" />
                  <span>{entry.formattedDate}</span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-white font-mono mt-2">
                {entry.title}
              </h4>
              <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                {entry.description}
              </p>

              {/* Módulos Afectados */}
              <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                {entry.modules.map((m) => (
                  <span
                    key={m}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-400"
                  >
                    #{m}
                  </span>
                ))}
              </div>

              {/* Lista Detallada de Cambios */}
              {entry.changes && entry.changes.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-white/10 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block">
                    Modificaciones implementadas:
                  </span>
                  <ul className="space-y-1 text-xs text-neutral-300 font-mono">
                    {entry.changes.map((change, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-electricViolet-glow font-bold">•</span>
                        <span className="leading-relaxed">{change}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          {filteredChangelog.length === 0 && (
            <div className="text-center py-8 text-neutral-500 font-mono text-xs">
              No se encontraron versiones que coincidan con la búsqueda.
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: CONFIRMACIÓN DE FORZAR RECARGA */}
      {isConfirmReloadOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsConfirmReloadOpen(false)}
        >
          <div
            className="w-full max-w-md bg-obsidian-surface border border-electricViolet/50 rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-electricViolet/20 border border-electricViolet/40 text-electricViolet-glow">
                <RefreshCw className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h3 className="text-base font-bold font-mono text-white">
                  ¿Forzar Recarga en Todos los Clientes?
                </h3>
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                  Acción de Difusión Global
                </span>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed font-mono">
              Esta acción emitirá una señal que instruirá a todos los teléfonos y navegadores conectados a:
            </p>
            <ul className="text-xs text-neutral-400 font-mono space-y-1 pl-2">
              <li>1. Vaciar CacheStorage y Service Worker caches.</li>
              <li>2. Reclamar el nuevo Service Worker activo.</li>
              <li>3. Recargar inmediatamente a la versión {CURRENT_SYSTEM_VERSION}.</li>
            </ul>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsConfirmReloadOpen(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-mono font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleExecuteForceReload}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-electricViolet hover:bg-electricViolet-glow text-white text-xs font-mono font-bold uppercase tracking-wider shadow-violet-soft cursor-pointer flex items-center gap-2"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>Confirmar & Forzar Recarga</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRMACIÓN DE FORZAR CIERRE DE SESIÓN */}
      {isConfirmLogoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsConfirmLogoutOpen(false)}
        >
          <div
            className="w-full max-w-md bg-obsidian-surface border border-bloodNeon/50 rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-bloodNeon/20 border border-bloodNeon text-bloodNeon">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-mono text-white">
                  ¿Forzar Cierre de Sesiones de Usuarios?
                </h3>
                <span className="text-[10px] font-mono text-bloodNeon uppercase tracking-wider font-bold">
                  Acción Destructiva de Seguridad
                </span>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed font-mono">
              Esta acción invalidará las sesiones de TODOS los usuarios activos de la aplicación.
            </p>
            <p className="text-xs text-neutral-400 font-mono">
              Los usuarios serán desconectados inmediatamente y se les pedirá volver a iniciar sesión con sus credenciales habituales.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsConfirmLogoutOpen(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-mono font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleExecuteForceLogout}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-bloodNeon hover:bg-bloodNeon/80 text-white text-xs font-mono font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(255,0,85,0.4)] cursor-pointer flex items-center gap-2"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                <span>Confirmar & Cerrar Sesiones</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
