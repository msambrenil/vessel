"use client";

import React, { useState } from "react";
import { useChat, useRadarMatrix, useSettings, createFallbackProfile } from "@/context/VesselContext";
import {
  X,
  ShieldCheck,
  Ghost,
  Lock,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  MessageSquare,
  Sparkles,
  Zap,
  Check,
  AlertTriangle,
  RotateCcw,
  Sliders,
} from "lucide-react";
import { BrutalistSelect, BrutalistSwitch, BrutalistButton, BrutalistModal } from "@/components/ui";
import {
  BOUNDARY_PROTOCOLS_CATALOG,
  BoundaryProtocolItem,
} from "@/data/energyCatalog";
import {
  BoundaryProtocolType,
  ChatBoundaryStatus,
  RadarBoundaryVisibility,
  UserBoundarySetting,
} from "@/types/vessel";
import { KIND_CLOSURE_MESSAGES } from "@/data/energyCatalog";

interface BoundaryManagerModalProps {
  profileId: string;
  onClose: () => void;
  embedded?: boolean;
}

const PROTOCOL_NAMES: Record<"es" | "en", Record<string, string>> = {
  es: {
    polite_archive: "Cierre Respetuoso",
    pause: "Pausa Temporal",
    stealth_fade: "Modo Sigilo",
    hard_boundary: "Límite Estricto",
    custom: "Personalizado",
  },
  en: {
    polite_archive: "Respectful Closure",
    pause: "Temporary Pause",
    stealth_fade: "Stealth Fade",
    hard_boundary: "Hard Boundary",
    custom: "Custom",
  },
};

const CHAT_STATUS_NAMES: Record<"es" | "en", Record<string, string>> = {
  es: {
    active: "Activo",
    muted: "Silenciado",
    readonly: "Solo Lectura",
    disconnected: "Desconectado",
  },
  en: {
    active: "Active",
    muted: "Muted",
    readonly: "Read-Only",
    disconnected: "Disconnected",
  },
};

const RADAR_VISIBILITY_NAMES: Record<"es" | "en", Record<string, string>> = {
  es: {
    normal: "Normal",
    attenuated: "Atenuado",
    hidden: "Invisible",
  },
  en: {
    normal: "Normal",
    attenuated: "Attenuated",
    hidden: "Hidden",
  },
};

export const BoundaryManagerModal: React.FC<BoundaryManagerModalProps> = ({
  profileId,
  onClose,
  embedded,
}) => {
  const {
    getBoundaryForProfile,
    applyBoundaryProtocol,
    removeBoundaryProtocol,
  } = useChat();
  const { profiles, getProfileById } = useRadarMatrix();
  const { t, language } = useSettings();
  const lang = language === "en" ? "en" : "es";

  const profile =
    (getProfileById ? getProfileById(profileId) : undefined) ||
    profiles.find((p) => p.id === profileId) ||
    createFallbackProfile(profileId);
  const existingBoundary = getBoundaryForProfile(profileId);

  const [activeTab, setActiveTab] = useState<"presets" | "custom">(
    existingBoundary?.protocol === "custom" ? "custom" : "presets"
  );

  // Estados para Protocolos 1-Tap
  const [selectedPresetId, setSelectedPresetId] = useState<BoundaryProtocolType>(
    existingBoundary?.protocol || "polite_archive"
  );
  const [selectedClosureMessage, setSelectedClosureMessage] = useState<string>(
    KIND_CLOSURE_MESSAGES[0].text
  );
  const [includeClosureMessage, setIncludeClosureMessage] = useState(true);

  // Estados para Matriz Personalizada (Custom)
  const [customChatStatus, setCustomChatStatus] = useState<ChatBoundaryStatus>(
    existingBoundary?.chatStatus || "readonly"
  );
  const [customPublicAlbums, setCustomPublicAlbums] = useState<boolean>(
    existingBoundary?.publicAlbumsVisible ?? true
  );
  const [customPrivateVaultRevoked, setCustomPrivateVaultRevoked] = useState<boolean>(
    existingBoundary?.privateVaultRevoked ?? true
  );
  const [customRadarVisibility, setCustomRadarVisibility] = useState<RadarBoundaryVisibility>(
    existingBoundary?.radarVisibility || "attenuated"
  );
  const [customReason, setCustomReason] = useState<string>(
    existingBoundary?.reason || ""
  );

  const [appliedSuccess, setAppliedSuccess] = useState(false);

  const handleApplyPreset = (preset: BoundaryProtocolItem) => {
    applyBoundaryProtocol(profileId, {
      protocol: preset.id,
      chatStatus: preset.chatStatus,
      publicAlbumsVisible: preset.publicAlbumsVisible,
      privateVaultRevoked: preset.privateVaultRevoked,
      radarVisibility: preset.radarVisibility,
      kindClosureMessageSent:
        preset.id === "polite_archive" && includeClosureMessage
          ? selectedClosureMessage
          : undefined,
      reason: `Protocolo ${preset.title}`,
    });

    setAppliedSuccess(true);
    setTimeout(() => {
      setAppliedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleApplyCustom = () => {
    applyBoundaryProtocol(profileId, {
      protocol: "custom",
      chatStatus: customChatStatus,
      publicAlbumsVisible: customPublicAlbums,
      privateVaultRevoked: customPrivateVaultRevoked,
      radarVisibility: customRadarVisibility,
      reason: customReason.trim() || "Ajuste personalizado de límites",
    });

    setAppliedSuccess(true);
    setTimeout(() => {
      setAppliedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleRestoreConnection = () => {
    removeBoundaryProtocol(profileId);
    setAppliedSuccess(true);
    setTimeout(() => {
      setAppliedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      title={t.boundaries.modalTitle}
      subtitle={`${t.boundaries.modalSub} — ${profile?.codename || profileId}`}
      icon={<ShieldCheck className="w-5 h-5 text-emerald-400 stroke-[2.3]" />}
      maxWidth="2xl"
      testId="boundary-manager-modal"
      closeButtonAriaLabel={lang === "en" ? "Close boundary manager modal" : "Cerrar modal de gestión de límites"}
    >
      <div className="space-y-4">

        {/* Banner de Estado Existente si ya hay límite */}
        {existingBoundary && existingBoundary.protocol && (
          <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-sm">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{lang === "en" ? "Active Protocol:" : "Protocolo Activo:"} {PROTOCOL_NAMES[lang][existingBoundary.protocol] || existingBoundary.protocol}</span>
              </div>
              <span className="text-[11px] text-neutral-300 block truncate">
                Chat: {CHAT_STATUS_NAMES[lang][existingBoundary.chatStatus] || existingBoundary.chatStatus} • Radar: {RADAR_VISIBILITY_NAMES[lang][existingBoundary.radarVisibility] || existingBoundary.radarVisibility}
              </span>
            </div>

            <BrutalistButton
              type="button"
              variant="primary"
              size="compact"
              onClick={handleRestoreConnection}
              aria-label={t.boundaries.restoreBtn}
              className="px-3.5 py-2 min-h-[40px] !bg-emerald-500 hover:!bg-emerald-400 !text-black border-0 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              title={t.boundaries.restoreBtn}
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{lang === "en" ? "Reactivate User" : "Reactivar Usuario"}</span>
            </BrutalistButton>
          </div>
        )}

        {/* Selector de Pestañas (Presets vs Custom) */}
        <div className="grid grid-cols-2 gap-2 satin-well-input p-1 rounded-xl border-0 text-xs font-bold">
          <BrutalistButton
            type="button"
            variant={activeTab === "presets" ? "primary" : "ghost"}
            size="compact"
            onClick={() => setActiveTab("presets")}
            aria-selected={activeTab === "presets"}
            className={`py-2.5 min-h-[44px] rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
              activeTab === "presets"
                ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                : "text-glass-muted hover:text-glass-primary"
            }`}
          >
            <Ghost className="w-3.5 h-3.5" />
            <span>{t.boundaries.tabPresets}</span>
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant={activeTab === "custom" ? "primary" : "ghost"}
            size="compact"
            onClick={() => setActiveTab("custom")}
            aria-selected={activeTab === "custom"}
            className={`py-2.5 min-h-[44px] rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
              activeTab === "custom"
                ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                : "text-glass-muted hover:text-glass-primary"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{t.boundaries.tabCustom}</span>
          </BrutalistButton>
        </div>

        {/* PESTAÑA 1: PROTOCOLOS RÁPIDOS (1-TAP) */}
        {activeTab === "presets" && (
          <div className="space-y-3">
            <p className="text-[11px] text-glass-secondary leading-relaxed">
              Elegí cómo querés cerrar o pausar la charla. Cero desaparecer de la nada; se manejan reglas claras con respeto mutuo.
            </p>

            <div className="space-y-2">
              {BOUNDARY_PROTOCOLS_CATALOG.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedPresetId(preset.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedPresetId(preset.id);
                      }
                    }}
                    aria-label={`${preset.title}: ${preset.shortDesc}`}
                    className={`p-3.5 rounded-xl border-0 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
                      isSelected
                        ? "liquid-glass-lens-violet"
                        : "satin-surface-card hover:bg-glass-hover"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{preset.emoji}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-glass-primary">
                              {preset.title}
                            </span>
                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border-0 ${preset.tagColor}`}>
                              {preset.badge}
                            </span>
                            {preset.karmaBonus && (
                              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/15 px-1 rounded">
                                +{preset.karmaBonus} Respeto
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-300 mt-0.5">
                            {preset.shortDesc}
                          </p>
                        </div>
                      </div>

                      <div className="w-4 h-4 rounded-full ring-1 ring-glass-rim flex items-center justify-center flex-shrink-0 mt-0.5">
                        {isSelected && <div className="w-2 h-2 rounded-full bg-electricViolet" />}
                      </div>
                    </div>

                    <p className="text-[10px] text-glass-muted mt-2 pl-7 italic">
                      "{preset.recommendedFor}"
                    </p>

                    {/* Opciones adicionales para Cierre Amable */}
                    {isSelected && preset.id === "polite_archive" && (
                      <div className="mt-3 pt-3 border-t border-glass-rim pl-7 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-neutral-300">
                          <span>Enviar mensaje de salida amable:</span>
                          <BrutalistSwitch
                            checked={includeClosureMessage}
                            onChange={(checked) => setIncludeClosureMessage(checked)}
                            size="sm"
                            aria-label="Enviar mensaje de salida amable"
                          />
                        </div>

                        {includeClosureMessage && (
                          <BrutalistSelect
                            value={selectedClosureMessage}
                            onChange={(val) => setSelectedClosureMessage(val)}
                            options={KIND_CLOSURE_MESSAGES.map((msg) => ({
                              value: msg.text,
                              label: `${msg.emoji} ${msg.title}: "${msg.text.slice(0, 45)}..."`,
                            }))}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <BrutalistButton
              type="button"
              variant="primary"
              size="default"
              onClick={() => {
                const preset = BOUNDARY_PROTOCOLS_CATALOG.find((p) => p.id === selectedPresetId);
                if (preset) handleApplyPreset(preset);
              }}
              disabled={appliedSuccess}
              className="w-full py-3 bg-electricViolet text-white hover:bg-electricViolet-glow font-bold text-xs uppercase tracking-wider rounded-xl shadow-violet-soft flex items-center justify-center gap-2 transition-all mt-3 font-mono cursor-pointer"
            >
              {appliedSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Protocolo Activado con Éxito</span>
                </>
              ) : (
                <span>Aplicar Protocolo de Cierre</span>
              )}
            </BrutalistButton>
          </div>
        )}

        {/* PESTAÑA 2: MATRIZ A MEDIDA (CUSTOM) */}
        {activeTab === "custom" && (
          <div className="space-y-4">
            {/* 1. Estado del Chat */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>Permisos del Canal de Chat</span>
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: "active", label: "Activo Normal", desc: "Permite nuevos mensajes" },
                  { id: "muted", label: "Silenciado", desc: "Sin notificaciones de 45Hz" },
                  { id: "readonly", label: "Solo Lectura", desc: "Conserva historial, bloquea nuevos" },
                  { id: "disconnected", label: "Desconectado", desc: "Canal bloqueado al 100%" },
                ].map((opt) => (
                  <BrutalistButton
                    type="button"
                    variant={customChatStatus === opt.id ? "primary" : "ghost"}
                    size="compact"
                    key={opt.id}
                    onClick={() => setCustomChatStatus(opt.id as ChatBoundaryStatus)}
                    aria-pressed={customChatStatus === opt.id}
                    className={`p-2.5 rounded-xl border-0 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
                      customChatStatus === opt.id
                        ? "liquid-glass-lens-violet text-electricViolet-glow font-bold"
                        : "satin-surface-card text-glass-secondary"
                    }`}
                  >
                    <span className="block text-xs font-bold">{opt.label}</span>
                    <span className="text-[10px] text-glass-muted block">{opt.desc}</span>
                  </BrutalistButton>
                ))}
              </div>
            </div>

            {/* 2. Álbumes Públicos y Bóveda Privada */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>{language === "es" ? "Privacidad de Fotos y Álbumes" : "Photo & Album Privacy"}</span>
              </label>

              <div className="satin-well-input p-3 rounded-xl border-0 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-glass-primary block">{t.boundaries.publicAlbumsLabel}</span>
                    <span className="text-[10px] text-glass-muted block">
                      {language === "es" ? "Permitir que siga viendo tus fotos públicas" : "Allow viewing your public photos"}
                    </span>
                  </div>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact"
                    onClick={() => setCustomPublicAlbums(!customPublicAlbums)}
                    aria-label={`${t.boundaries.publicAlbumsLabel}: ${customPublicAlbums ? (language === "es" ? "Visibles" : "Visible") : (language === "es" ? "Ocultos" : "Hidden")}`}
                    aria-pressed={customPublicAlbums}
                    className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-95 ${
                      customPublicAlbums
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : "satin-surface-card text-glass-muted border-0"
                    }`}
                  >
                    {customPublicAlbums ? (language === "es" ? "Visibles" : "Visible") : (language === "es" ? "Ocultos" : "Hidden")}
                  </BrutalistButton>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-glass-rim">
                  <div>
                    <span className="font-bold text-glass-primary block">{t.boundaries.vaultKeyLabel}</span>
                    <span className="text-[10px] text-glass-muted block">
                      {language === "es" ? "Revocar acceso y destruir llaves privadas" : "Revoke access and destroy private keys"}
                    </span>
                  </div>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact"
                    onClick={() => setCustomPrivateVaultRevoked(!customPrivateVaultRevoked)}
                    aria-label={`${t.boundaries.vaultKeyLabel}: ${customPrivateVaultRevoked ? (language === "es" ? "Revocada" : "Revoked") : (language === "es" ? "Conservar Llave" : "Keep Key")}`}
                    aria-pressed={customPrivateVaultRevoked}
                    className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodNeon active:scale-95 ${
                      customPrivateVaultRevoked
                        ? "bg-bloodNeon/20 text-bloodNeon border border-bloodNeon/40"
                        : "satin-surface-card text-glass-muted border-0"
                    }`}
                  >
                    {customPrivateVaultRevoked ? (language === "es" ? "Revocada" : "Revoked") : (language === "es" ? "Conservar Llave" : "Keep Key")}
                  </BrutalistButton>
                </div>
              </div>
            </div>

            {/* 3. Visibilidad en Radar */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>Presencia en Radar & Matriz</span>
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: "normal", label: "Normal", desc: "Visibilidad total" },
                  { id: "attenuated", label: "Atenuado", desc: "Señal atenuada sutil" },
                  { id: "hidden", label: "Invisible", desc: "Fuera de radar" },
                ].map((vis) => (
                  <BrutalistButton
                    type="button"
                    variant={customRadarVisibility === vis.id ? "primary" : "ghost"}
                    size="compact"
                    key={vis.id}
                    onClick={() => setCustomRadarVisibility(vis.id as RadarBoundaryVisibility)}
                    aria-pressed={customRadarVisibility === vis.id}
                    className={`p-2.5 rounded-xl border-0 text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
                      customRadarVisibility === vis.id
                        ? "liquid-glass-lens-violet text-electricViolet-glow font-bold"
                        : "satin-surface-card text-glass-secondary"
                    }`}
                  >
                    <span className="block text-xs font-bold">{vis.label}</span>
                    <span className="text-[9px] text-glass-muted block">{vis.desc}</span>
                  </BrutalistButton>
                ))}
              </div>
            </div>

            {/* Motivo Opcional */}
            <div className="space-y-1.5">
              <label
                htmlFor="boundary-custom-reason-input"
                className="text-xs font-bold text-glass-primary block"
              >
                Nota Confidencial de Motivo (Solo para ti)
              </label>
              <input
                id="boundary-custom-reason-input"
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Ej: Incompatibilidad de horarios, falta de química..."
                className="w-full min-h-[44px] satin-well-input border-0 rounded-xl text-glass-primary text-base sm:text-xs px-3 py-2.5 placeholder:text-glass-muted focus:ring-1 focus:ring-electricViolet focus:outline-none"
              />
            </div>

            <BrutalistButton
              type="button"
              variant="primary"
              size="default"
              onClick={handleApplyCustom}
              disabled={appliedSuccess}
              className="w-full min-h-[44px] uppercase tracking-wider font-extrabold text-xs mt-2"
            >
              {appliedSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Matriz de Límites Guardada</span>
                </>
              ) : (
                <span>Guardar Ajustes Personalizados</span>
              )}
            </BrutalistButton>
          </div>
        )}
      </div>
    </BrutalistModal>
  );
};
