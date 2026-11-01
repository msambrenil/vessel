"use client";

import React, { useState, useRef } from "react";
import {
  useSettings,
  useAuth,
  useLogistics,
  useRadarMatrix,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import {
  Globe,
  Ruler,
  Cloud,
  RefreshCw,
  Download,
  Upload,
  Volume2,
  Shield,
  Trash2,
  Sliders,
  Sparkles,
  Lock,
  LogOut,
  UserCheck,
  Zap,
  CheckCircle2,
  LayoutDashboard,
  Terminal,
  Sun,
  Moon,
  Laptop,
  Palette,
} from "lucide-react";
import Link from "next/link";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { checkIsAdminAuthorized } from "@/lib/admin/adminService";
import { BrutalistButton, BrutalistSwitch, SegmentedTabGroup } from "@/components/ui";
import { createVipInviteCode } from "@/lib/firebase/inviteService";

export const AppSettingsSection: React.FC = () => {
  const {
    appSettings,
    updateAppSettings,
    language,
    setLanguage,
    unitSystem,
    setUnitSystem,
    t,
    isSyncingCloud,
    syncCloudNow,
    exportBackupData,
    cleanupUserSessionData,
    glassAppearance,
    resolvedGlassTheme,
    setGlassAppearance,
  } = useSettings();
  const {
    logout,
    currentUserUid,
    authUser,
    isAuthenticated,
    isAnonymous,
    openAuthModal,
    isCloudConnected,
  } = useAuth();
  const {
    isGpsHibernating,
    confirmPartyArrivalLock,
    checkOutOfEvent,
    activeCheckin,
  } = useLogistics();
  const { profiles } = useRadarMatrix();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPurgeConfirmOpen, setIsPurgeConfirmOpen] = useState(false);
  const [customVipCode, setCustomVipCode] = useState("VESSEL-VIP-01");
  const [isCreatingVip, setIsCreatingVip] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateAndCopyVipLink = async () => {
    setIsCreatingVip(true);
    audioEngine.playPulse();
    const res = await createVipInviteCode({
      code: customVipCode || "VESSEL-VIP",
      maxUses: 20,
      createdByUid: authUser?.uid || currentUserUid,
    });
    setIsCreatingVip(false);
    try {
      await navigator.clipboard.writeText(res.shareUrl);
      showToast(
        language === "es"
          ? `Link VIP (${res.code}) copiado al portapapeles`
          : `VIP Link (${res.code}) copied to clipboard`
      );
    } catch {
      showToast(res.shareUrl);
    }
  };

  const handleTestSound = () => {
    audioEngine.playVesselCrescendoAlert();
    showToast(
      language === "es"
        ? "Crescendo Háptico VESSEL (15ms ➔ 180ms + Sub-Bass 45-88Hz) emitido"
        : "VESSEL Crescendo Haptic & Sub-Bass emitted"
    );
  };

  const handleExportBackup = () => {
    const data = exportBackupData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vessel-backup-${getLocalTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    audioEngine.playSignalSent();
    showToast(t.settings.backupExportedSuccess);
  };

  const handleConfirmPurge = () => {
    audioEngine.playPulse();
    cleanupUserSessionData();
    setIsPurgeConfirmOpen(false);
    showToast(t.settings.purgedSuccess);
  };

  const handleImportBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.settings) {
          updateAppSettings(parsed.settings);
        }
        audioEngine.playSignalSent();
        showToast(
          language === "es"
            ? "Copia de seguridad restaurada con éxito"
            : "Backup restored successfully"
        );
      } catch {
        showToast(
          language === "es"
            ? "Error: el archivo JSON no es válido"
            : "Error: Invalid JSON backup file"
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="satin-surface-card rounded-2xl border-none p-4 space-y-6 shadow-card text-glass-primary">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-electricViolet text-white font-bold text-xs px-4 py-2 rounded-full shadow-violet-soft animate-in fade-in zoom-in-95">
          {toastMessage}
        </div>
      )}

      {/* 0. PANEL DE CONTROL ADMIN: CONMUTADOR DE MODO + PASES VIP + GPS 30M / FIESTA (Solo Admin / Local Dev) */}
      {(isLocalEnvironment() || (authUser?.email && checkIsAdminAuthorized(authUser.email))) && (
        <div className="satin-surface-card rounded-2xl p-3.5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-electricViolet" />
            <span className="text-xs font-bold text-glass-primary uppercase tracking-wider">
              {language === "es" ? "Consola Admin & Control de Entorno" : "Admin Console & Mode Control"}
            </span>
          </div>
          <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-electricViolet/20 text-electricViolet-glow border-0 shadow-sm font-bold">
            ADMIN
          </span>
        </div>

        {/* Entorno de Ejecución Activo */}
        <div className="flex items-center justify-between p-3 rounded-xl satin-well-input border-0 text-[10px] font-mono uppercase tracking-wider shadow-sm">
          <span className="text-glass-secondary">{language === "es" ? "Entorno Operativo" : "Operating Environment"}</span>
          <span className="text-emerald-500 font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{`FIRESTORE REAL-TIME (${profiles.length} ACTIVOS)`}</span>
          </span>
        </div>

        {/* Estado de GPS 30m & Modo Fiesta ("Llegué" -> Hibernación de GPS) */}
        <div className="p-3 rounded-xl satin-well-input border-0 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-glass-secondary">
              {language === "es" ? "Estado de Radar & GPS" : "Radar & GPS State"}
            </span>
            <span className="text-[10px] font-mono font-bold text-electricViolet">
              {isGpsHibernating || activeCheckin
                ? language === "es"
                  ? "⚡ ANCLADO EN FIESTA (GPS EN HIBERNACIÓN · TTL 4H)"
                  : "⚡ PARTY ANCHORED (GPS HIBERNATING · 4H TTL)"
                : language === "es"
                ? "📡 WAKE-ON-OPEN ACTIVO (EXPIRA EN 30 MIN)"
                : "📡 WAKE-ON-OPEN ACTIVE (30M TTL)"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <BrutalistButton
              variant={isGpsHibernating || activeCheckin ? "primary" : "secondary"}
              size="sm"
              onClick={() => {
                if (isGpsHibernating || activeCheckin) {
                  checkOutOfEvent();
                  showToast(
                    language === "es"
                      ? "Saliste del Modo Fiesta. GPS Wake-on-Open (30m) restaurado."
                      : "Party Mode exited. 30m Wake-on-Open GPS restored."
                  );
                } else {
                  confirmPartyArrivalLock("CLUB VESSEL");
                  showToast(
                    language === "es"
                      ? "¡Llegaste a la Fiesta! Perfil anclado 4h y GPS en hibernación para cuidar tu batería."
                      : "Party Arrival Confirmed! Profile anchored 4h & GPS hibernated."
                  );
                }
              }}
              className="h-10 px-2.5 rounded-[14px] text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer border-0"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {isGpsHibernating || activeCheckin
                  ? language === "es"
                    ? "Salir de Fiesta (Reactivar GPS)"
                    : "Leave Party (Wake GPS)"
                  : language === "es"
                  ? "📍 Llegué a la Fiesta (Apagar GPS)"
                  : "📍 Arrived at Party (Hibernate GPS)"}
              </span>
            </BrutalistButton>

            <BrutalistButton
              variant="secondary"
              size="sm"
              onClick={handleTestSound}
              className="h-10 px-2.5 rounded-[14px] text-xs font-sans font-medium text-electricViolet flex items-center justify-center gap-1.5 transition-all cursor-pointer border-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{language === "es" ? "Vibración Crescendo" : "Crescendo Haptic"}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Generador de Códigos VIP */}
        <div className="space-y-2 pt-1 border-0">
          <label
            htmlFor="admin-custom-vip-code-input"
            className="text-[11px] text-glass-secondary leading-relaxed block"
          >
            {language === "es"
              ? "Generar y copiar link VIP (?vip=CODIGO) para invitar nuevos usuarios:"
              : "Generate and copy VIP link (?vip=CODE) to invite new users:"}
          </label>
          <div className="flex gap-2">
            <input
              id="admin-custom-vip-code-input"
              type="text"
              value={customVipCode}
              onChange={(e) => setCustomVipCode(e.target.value.toUpperCase())}
              placeholder="VESSEL-VIP-01"
              className="flex-1 h-11 min-h-[44px] px-3 rounded-[14px] satin-well-input border-0 text-base sm:text-xs font-mono uppercase tracking-wider text-glass-primary placeholder:text-glass-muted focus:ring-1 focus:ring-electricViolet focus:outline-none shadow-inner"
            />
            <BrutalistButton
              variant="primary"
              size="default"
              disabled={isCreatingVip}
              onClick={handleCreateAndCopyVipLink}
              className="px-4 h-11 rounded-[14px] text-xs font-sans font-medium transition-all cursor-pointer shrink-0 border-0 shadow-violet-soft"
            >
              {isCreatingVip
                ? "..."
                : language === "es"
                ? "Crear y Copiar Link"
                : "Create & Copy Link"}
            </BrutalistButton>
          </div>
        </div>
      </div>
      )}


      {/* SECCIÓN APARIENCIA: APPLE LIQUID GLASS & LIQUID MORPH (DUAL APPEARANCE) */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider font-mono">
            <Palette className="w-4 h-4" />
            <span>{language === "es" ? "Apariencia // Apple Liquid Glass" : "Appearance // Apple Liquid Glass"}</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-electricViolet/20 text-electricViolet-glow font-bold border-none">
            iOS 26 Liquid Morph
          </span>
        </div>

        <div className="satin-surface-card rounded-[20px] p-3.5 border-none space-y-3.5 shadow-card text-glass-primary">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-glass-primary block">
                {language === "es" ? "Tema de Superficie y Óptica" : "Surface Theme & Optics"}
              </span>
              <p className="text-[10.5px] text-glass-secondary mt-0.5">
                {language === "es"
                  ? "Refracción cristalina con física Liquid Morph. Mantiene aislamiento Cinema en visores multimedia."
                  : "Refractive dynamic glass with Liquid Morph physics. Preserves Cinema isolation in media lightboxes."}
              </p>
            </div>
          </div>

          {/* 3-State SegmentedTabGroup: Oscuro, Claro, Automático */}
          <SegmentedTabGroup
            tabs={[
              {
                id: "dark",
                label: language === "es" ? "Oscuro" : "Dark",
                icon: <Moon className="w-3.5 h-3.5" />,
              },
              {
                id: "light",
                label: language === "es" ? "Claro" : "Light",
                icon: <Sun className="w-3.5 h-3.5" />,
              },
              {
                id: "system",
                label: language === "es" ? "Automático" : "System",
                icon: <Laptop className="w-3.5 h-3.5" />,
              },
            ]}
            activeTab={glassAppearance}
            onChange={(id) => setGlassAppearance(id as "dark" | "light" | "system")}
            variant="obsidian"
            size="default"
            className="w-full"
            ariaLabel={language === "es" ? "Selector de apariencia" : "Appearance mode selector"}
          />

          {/* Interactive Mini Preview Cards: Liquid Glass Oscuro vs Liquid Glass Claro */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Dark Mode Card */}
            <button
              type="button"
              onClick={() => setGlassAppearance("dark")}
              className={`p-3 rounded-2xl text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-28 border-0 ${
                glassAppearance === "dark" || (glassAppearance === "system" && resolvedGlassTheme === "dark")
                  ? "ring-2 ring-electricViolet shadow-violet-soft bg-[#070709]"
                  : "ring-1 ring-white/12 shadow-card bg-[#070709]/85 opacity-80 hover:opacity-100"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase text-purple-300 flex items-center gap-1">
                    <Moon className="w-3 h-3" />
                    <span>Oscuro</span>
                  </span>
                  {(glassAppearance === "dark" || (glassAppearance === "system" && resolvedGlassTheme === "dark")) && (
                    <span className="text-[9px] font-mono font-bold text-electricViolet-glow bg-electricViolet/20 px-1.5 py-0.2 rounded-full">
                      ✓ {glassAppearance === "system" ? "Auto" : "Activo"}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-neutral-300 font-sans line-clamp-1">
                  Obsidiana & Cristal Ahumado
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <div className="w-6 h-6 rounded-lg bg-electricViolet/30 flex items-center justify-center text-white text-[10px]">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="h-2 w-16 bg-white/20 rounded-full" />
              </div>
            </button>

            {/* Light Mode Card */}
            <button
              type="button"
              onClick={() => setGlassAppearance("light")}
              className={`p-3 rounded-2xl text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-28 border-0 ${
                glassAppearance === "light" || (glassAppearance === "system" && resolvedGlassTheme === "light")
                  ? "ring-2 ring-electricViolet shadow-violet-soft bg-[#F2F4F8]"
                  : "ring-1 ring-slate-900/12 shadow-sm bg-[#E8ECF2] opacity-85 hover:opacity-100"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black uppercase text-purple-700 flex items-center gap-1">
                    <Sun className="w-3 h-3" />
                    <span>Claro</span>
                  </span>
                  {(glassAppearance === "light" || (glassAppearance === "system" && resolvedGlassTheme === "light")) && (
                    <span className="text-[9px] font-mono font-bold text-purple-700 bg-purple-200/80 px-1.5 py-0.2 rounded-full">
                      ✓ {glassAppearance === "system" ? "Auto" : "Activo"}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-neutral-700 font-sans line-clamp-1">
                  Alabastro & Cristal Perlado
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <div className="w-6 h-6 rounded-lg bg-purple-600 flex items-center justify-center text-white text-[10px]">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="h-2 w-16 bg-neutral-400 rounded-full" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 1. PREFERENCIAS GENERALES: IDIOMA & UNIDADES */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider">
          <Globe className="w-4 h-4" />
          <span>{t.settings.sectionGeneral}</span>
        </div>

        {/* Selector de Idioma */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-2 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-glass-primary">
              {t.settings.languageLabel}
            </span>
            <span className="text-[10px] text-glass-secondary">
              {t.settings.languageDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <BrutalistButton
              variant={language === "es" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setLanguage("es");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "es"}
              className="p-3 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>🇦🇷</span>
              <span>Español (Rioplatense)</span>
            </BrutalistButton>

            <BrutalistButton
              variant={language === "en" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setLanguage("en");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "en"}
              className="p-3 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>🇬🇧</span>
              <span>English</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Selector de Sistema de Unidad */}
        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-2 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-glass-secondary" />
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.unitSystemLabel}
              </span>
            </div>
            <span className="text-[10px] text-glass-secondary">
              {t.settings.unitSystemDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <BrutalistButton
              variant={unitSystem === "metric" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setUnitSystem("metric");
                audioEngine.playPulse();
              }}
              aria-pressed={unitSystem === "metric"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>📏 {t.settings.metricOption}</span>
            </BrutalistButton>

            <BrutalistButton
              variant={unitSystem === "imperial" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setUnitSystem("imperial");
                audioEngine.playPulse();
              }}
              aria-pressed={unitSystem === "imperial"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>📐 {t.settings.imperialOption}</span>
            </BrutalistButton>
          </div>
        </div>
      </div>

      {/* 2. ALMACENAMIENTO & SINCRONIZACIÓN */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider font-mono">
          <Cloud className="w-4 h-4" />
          <span>{t.settings.sectionStorage}</span>
        </div>

        {/* Cloud Sync */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.settings.cloudSyncLabel}</span>
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border-0 ${isCloudConnected ? "bg-emerald-500/20 text-emerald-400" : "bg-purple-950/40 text-purple-300"}`}>
                  {isCloudConnected
                    ? (language === "es" ? "NUBE CONECTADA" : "CLOUD ONLINE")
                    : (language === "es" ? "MEMORIA LOCAL" : "LOCAL CACHE")}
                </span>
              </div>
              <p className="text-[10px] text-glass-secondary mt-0.5">
                {t.settings.cloudSyncDesc}
              </p>
              {currentUserUid && currentUserUid !== "local-user" && (
                <p className="text-[9px] text-glass-muted font-mono mt-0.5 truncate">
                  UID: {currentUserUid}
                </p>
              )}
            </div>

            <BrutalistSwitch
              checked={appSettings.cloudSyncEnabled}
              onChange={(val) =>
                updateAppSettings({
                  cloudSyncEnabled: val,
                })
              }
              variant="emerald"
              aria-label="Activar o desactivar sincronización en la nube"
            />
          </div>

          <div className="flex items-center justify-between pt-1 border-0 text-[10px]">
            <span className="text-glass-secondary">
              {t.settings.lastSyncLabel}{" "}
              <strong className="text-glass-primary">
                {appSettings.lastCloudSyncAt || t.settings.neverSynced}
              </strong>
            </span>

            <BrutalistButton
              variant="secondary"
              size="sm"
              disabled={isSyncingCloud}
              onClick={syncCloudNow}
              className="px-3 py-2 min-h-[40px] rounded-[14px] flex items-center gap-1.5 font-medium transition-all disabled:opacity-50 cursor-pointer border-0 shadow-sm text-xs font-sans"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncingCloud ? "animate-spin text-electricViolet-glow" : ""}`}
              />
              <span>{isSyncingCloud ? t.settings.syncing : t.settings.syncNowBtn}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Backup Local */}
        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-2.5 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.autoBackupLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.autoBackupDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.autoBackupEnabled}
              onChange={(val) =>
                updateAppSettings({
                  autoBackupEnabled: val,
                })
              }
              variant="violet"
              aria-label="Activar o desactivar backup automático"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <BrutalistButton
              variant="secondary"
              size="default"
              onClick={handleExportBackup}
              className="p-2.5 min-h-[44px] border-0 rounded-[14px] text-[11px] font-sans font-medium text-glass-primary flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{t.settings.exportBackupBtn}</span>
            </BrutalistButton>

            <BrutalistButton
              variant="secondary"
              size="default"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 min-h-[44px] border-0 rounded-[14px] text-[11px] font-sans font-medium text-glass-secondary hover:text-glass-primary flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.settings.importBackupBtn}</span>
            </BrutalistButton>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportBackupFile}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* 3. EXPERIENCIA SENSORIAL */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider font-mono">
          <Volume2 className="w-4 h-4" />
          <span>{t.settings.sectionSensory}</span>
        </div>

        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.soundLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.soundDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.soundEnabled}
              onChange={(val) =>
                updateAppSettings({ soundEnabled: val })
              }
              variant="violet"
              icon="bell"
              aria-label="Activar o desactivar sonido analógico"
            />
          </div>

          {/* Toggle Háptico Táctil */}
          <div className="flex items-center justify-between pt-2 border-0">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.hapticLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.hapticDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.hapticFeedbackEnabled}
              onChange={(val) => {
                updateAppSettings({ hapticFeedbackEnabled: val });
                if (val) {
                  audioEngine.triggerTacticalPulse();
                }
              }}
              variant="violet"
              aria-label="Activar o desactivar respuesta háptica vibratoria"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-0">
            <BrutalistButton
              variant="secondary"
              size="default"
              onClick={handleTestSound}
              className="py-2 px-3 min-h-[44px] text-xs font-sans font-medium text-electricViolet-glow hover:text-white bg-electricViolet/15 hover:bg-electricViolet/25 rounded-[14px] border-0 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.settings.testToneBtn}</span>
            </BrutalistButton>
          </div>
        </div>
      </div>

      {/* 4. PRIVACIDAD & PURGA */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-bloodNeon uppercase tracking-wider font-mono">
          <Shield className="w-4 h-4" />
          <span>{t.settings.sectionPrivacy}</span>
        </div>

        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.strictAntiTriangulationLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.strictAntiTriangulationDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.antiTriangulationStrict}
              onChange={(val) =>
                updateAppSettings({
                  antiTriangulationStrict: val,
                })
              }
              variant="emerald"
              icon="lock"
              aria-label="Activar o desactivar anti-triangulación estricta"
            />
          </div>

          <div className="pt-2 border-0 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-bloodNeon">
                {t.settings.purgeTitle}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.purgeDesc}
              </p>
            </div>

            {isPurgeConfirmOpen ? (
              <div className="flex items-center gap-2 flex-shrink-0">
                <BrutalistButton
                  variant="ghost"
                  size="compact"
                  onClick={() => setIsPurgeConfirmOpen(false)}
                >
                  Cancelar
                </BrutalistButton>
                <BrutalistButton
                  variant="danger"
                  size="compact"
                  onClick={handleConfirmPurge}
                >
                  Sí, Purgar
                </BrutalistButton>
              </div>
            ) : (
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => setIsPurgeConfirmOpen(true)}
                className="flex-shrink-0 !bg-bloodNeon/15 !border-0 !text-bloodNeon hover:!bg-bloodNeon hover:!text-white shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.settings.purgeBtn}</span>
              </BrutalistButton>
            )}
          </div>
        </div>
      </div>

      {/* 5. SESIÓN & CUENTA DE LA APP */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-glass-secondary uppercase tracking-wider font-mono">
          <UserCheck className="w-4 h-4 text-electricViolet-glow" />
          <span>{t.settings.sectionSession}</span>
        </div>

        {/* Información del Estado de Cuenta */}
        <div className="satin-well-input rounded-2xl p-4 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-glass-primary block">
                {isAuthenticated ? (authUser?.email || "Cuenta Permanente") : "Cuenta Temporal (Invitado)"}
              </span>
              <span className="text-[10px] text-glass-secondary font-mono">
                {isAuthenticated ? `UID: ${currentUserUid}` : "Modo Exploración Anónima"}
              </span>
            </div>

            <span
              className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border-0 shadow-sm ${
                isAuthenticated
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-purple-950/40 text-purple-300"
              }`}
            >
              {isAuthenticated ? "VERIFICADA" : "TEMPORAL"}
            </span>
          </div>

          {/* Banner y Botón de Vinculación si no está autenticado */}
          {!isAuthenticated ? (
            <div className="p-3 bg-purple-950/20 border-0 rounded-2xl space-y-2.5 shadow-sm">
              <p className="text-xs text-glass-secondary leading-relaxed">
                {t.auth.guestWarning}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <BrutalistButton
                  variant="primary"
                  onClick={() => openAuthModal("link")}
                >
                  <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Vincular Cuenta</span>
                </BrutalistButton>
                <BrutalistButton
                  variant="secondary"
                  onClick={() => openAuthModal("login")}
                >
                  Iniciar Sesión
                </BrutalistButton>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1 border-0">
              <span className="text-[10px] text-glass-secondary">
                Proveedor: <strong className="text-glass-primary uppercase font-mono">{authUser?.providerData[0]?.providerId.split(".")[0] || "Email"}</strong>
              </span>
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => {
                  if (window.confirm(t.settings.logoutConfirmDesc)) {
                    logout();
                    showToast(language === "es" ? "Sesión cerrada de forma segura" : "Logged out securely");
                  }
                }}
              >
                <LogOut className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t.settings.logoutBtn}</span>
              </BrutalistButton>
            </div>
          )}
        </div>
      </div>

      {/* 6. CONSOLA OPERATIVA & PERSONAL (ADMIN / STAFF) */}
      {(isLocalEnvironment() || (authUser?.email && checkIsAdminAuthorized(authUser.email))) && (
        <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-glass-secondary uppercase tracking-wider font-mono">
          <Terminal className="w-4 h-4 text-electricViolet-glow" />
          <span>Acceso Operativo // Staff & Admin</span>
        </div>

        <div className="satin-well-input rounded-2xl p-4 border-none space-y-3 shadow-card text-glass-primary">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-glass-primary font-mono flex items-center gap-2">
                <span>VESSEL OPS // COMMAND CENTER</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-electricViolet/20 text-electricViolet-glow font-bold border-0 shadow-sm">
                  STAFF
                </span>
              </div>
              <p className="text-[11px] text-glass-secondary mt-1 leading-relaxed">
                Portal de administración con telemetría en vivo, gestión 360° de usuarios, asignación de membresías y resolución de denuncias.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Link
              href="/admin"
              className="flex-1 py-2.5 px-4 rounded-xl bg-electricViolet hover:bg-electricViolet-glow text-white font-extrabold text-xs font-mono tracking-wider flex items-center justify-center gap-2 transition-all shadow-violet-soft cursor-pointer border-0"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>CONSOLA ADMIN (/admin)</span>
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* Kernel & Version info */}
      <div className="pt-2 text-center text-[10px] font-mono text-neutral-500">
        <span>{t.settings.systemStatus}</span>
      </div>
    </div>
  );
};
