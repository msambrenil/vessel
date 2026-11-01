"use client";

import React, { useState } from "react";
import { useSettings, useAuth, useLogistics } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { checkIsAdminAuthorized } from "@/lib/admin/adminService";
import { createVipInviteCode } from "@/lib/firebase/inviteService";
import {
  Zap,
  Volume2,
  LayoutDashboard,
  Check,
  Copy,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import {
  StealthBadge,
  StealthButton,
  StealthCard,
  StealthChoiceChip,
  StealthInput,
} from "@/components/ui";

export interface TestEnvironmentMenuSectionProps {
  onCloseMenu?: () => void;
}

export const TestEnvironmentMenuSection: React.FC<TestEnvironmentMenuSectionProps> = ({
  onCloseMenu,
}) => {
  const { language } = useSettings();
  const { authUser, currentUserUid } = useAuth();
  const {
    isGpsHibernating,
    activeCheckin,
    confirmPartyArrivalLock,
    checkOutOfEvent,
  } = useLogistics();

  const [customVipCode, setCustomVipCode] = useState("VESSEL-VIP-01");
  const [isCreatingVip, setIsCreatingVip] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateAndCopyVipLink = async () => {
    setIsCreatingVip(true);
    audioEngine.playPulse();
    try {
      const res = await createVipInviteCode({
        code: customVipCode || "VESSEL-VIP",
        maxUses: 20,
        createdByUid: authUser?.uid || currentUserUid,
      });
      await navigator.clipboard.writeText(res.shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      showToast(
        language === "es"
          ? `Link VIP (${res.code}) copiado`
          : `VIP Link (${res.code}) copied`
      );
    } catch {
      showToast(language === "es" ? "Error al copiar link" : "Error copying link");
    } finally {
      setIsCreatingVip(false);
    }
  };

  const handleTestSound = () => {
    audioEngine.playVesselCrescendoAlert();
    showToast(
      language === "es"
        ? "Vibración Crescendo + Sub-Bass emitido"
        : "Crescendo & Sub-Bass emitted"
    );
  };

  const isAdminUser = Boolean(
    isLocalEnvironment() || (authUser?.email && checkIsAdminAuthorized(authUser.email))
  );

  return (
    <StealthCard
      testId="test-environment-section"
      tone="card"
      padding="sm"
      radius="md"
      elevated={false}
      className="space-y-2.5 mb-1"
    >
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[80] bg-electricViolet text-white font-sans font-semibold text-xs px-3.5 py-1.5 rounded-full shadow-violet-soft animate-in fade-in zoom-in-95 pointer-events-none">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-sans font-semibold tracking-[-0.01em] text-neutral-200">
          <Terminal className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" />
          <span>{language === "es" ? "Versión de prueba" : "Test environment"}</span>
        </div>
        <StealthBadge variant="emerald" size="xs">
          {language === "es" ? "En línea" : "Online"}
        </StealthBadge>
      </div>

      {/* Party GPS hibernation & Crescendo Haptic test */}
      <div className="grid grid-cols-2 gap-1.5">
        <StealthButton
          variant={isGpsHibernating || activeCheckin ? "primary" : "secondary"}
          size="sm"
          soundEffect="pulse"
          onClick={() => {
            if (isGpsHibernating || activeCheckin) {
              checkOutOfEvent();
              showToast(
                language === "es"
                  ? "Saliste del Modo Fiesta · GPS reactivado"
                  : "Party Mode exited · GPS woken"
              );
            } else {
              confirmPartyArrivalLock("CLUB VESSEL");
              showToast(
                language === "es"
                  ? "¡Llegaste a la fiesta! GPS en hibernación"
                  : "Party arrival confirmed! GPS hibernated"
              );
            }
          }}
          className="min-h-[44px] text-xs"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="truncate">
            {isGpsHibernating || activeCheckin
              ? language === "es"
                ? "Salir Fiesta"
                : "Leave Party"
              : language === "es"
              ? "Llegué Fiesta"
              : "Arrived"}
          </span>
        </StealthButton>

        <StealthButton
          variant="secondary"
          size="sm"
          soundEffect="none"
          onClick={handleTestSound}
          className="min-h-[44px] text-xs text-electricViolet-glow"
        >
          <Volume2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{language === "es" ? "Crescendo" : "Haptic Test"}</span>
        </StealthButton>
      </div>

      {/* VIP Link Generator for Testers */}
      <div className="p-2.5 rounded-[12px] bg-obsidian-surface space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-sans font-medium text-neutral-400">
          <span>{language === "es" ? "Link VIP Testers (?vip=...):" : "VIP Tester Link (?vip=...):"}</span>
        </div>
        <div className="flex gap-1.5 items-center">
          <StealthInput
            type="text"
            mono
            value={customVipCode}
            onChange={(e) => setCustomVipCode(e.target.value.toUpperCase())}
            placeholder="VESSEL-VIP-01"
            aria-label={language === "es" ? "Código VIP" : "VIP Code"}
            containerClassName="flex-1"
            className="uppercase"
          />
          <StealthButton
            variant="primary"
            size="sm"
            soundEffect="none"
            disabled={isCreatingVip}
            onClick={handleCreateAndCopyVipLink}
            className="min-h-[44px] shrink-0"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>{language === "es" ? "Copiado" : "Copied"}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Copiar" : "Copy"}</span>
              </>
            )}
          </StealthButton>
        </div>
      </div>

      {/* Admin Console link if authorized */}
      {isAdminUser && (
        <Link
          href="/admin"
          onClick={() => onCloseMenu?.()}
          className="w-full min-h-[44px] py-2 px-3 rounded-[14px] bg-obsidian-surface hover:bg-obsidian-hover border-0 text-neutral-300 hover:text-white text-xs font-sans font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <LayoutDashboard className="w-3.5 h-3.5 text-electricViolet-glow" />
          <span>{language === "es" ? "Consola Admin (/admin)" : "Admin Console (/admin)"}</span>
        </Link>
      )}
    </StealthCard>
  );
};
