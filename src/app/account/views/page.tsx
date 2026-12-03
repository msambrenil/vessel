"use client";

import React, { useCallback, useMemo } from "react";
import { Eye } from "lucide-react";
import { useRouter } from "@/lib/navigation/router";
import { SubrouteGlassHeader } from "@/components/ui";
import { ProfileViewsSection } from "@/components/pulses/ProfileViewsSection";
import {
  useAuth,
  useChat,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import { discretizeDistance } from "@/lib/geo/GeospatialEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import type { VesselProfile } from "@/types/vessel";

export default function AccountViewsPage() {
  const router = useRouter();
  const { currentUserUid } = useAuth();
  const { language, isUnlimited, openUnlimitedModal } = useSettings();
  const { profiles, knownProfiles, getProfileById, setSelectedProfile } =
    useRadarMatrix();
  const { setActiveChatProfileId } = useChat();

  const profilesLookup = useMemo(() => {
    const map = new Map<string, VesselProfile>();
    Object.values(knownProfiles || {}).forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    profiles.forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    return map;
  }, [profiles, knownProfiles]);

  const resolveProfile = useCallback(
    (idOrCodename?: string): VesselProfile | undefined => {
      if (!idOrCodename) return undefined;
      return (
        profilesLookup.get(idOrCodename) ||
        profilesLookup.get(idOrCodename.toLowerCase()) ||
        getProfileById?.(idOrCodename)
      );
    },
    [profilesLookup, getProfileById]
  );

  const formatDist = useCallback(
    (meters: number) => discretizeDistance(meters).displayLabel,
    []
  );

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  }, [router]);

  const handleSelectProfile = useCallback(
    (profile: VesselProfile) => {
      setSelectedProfile?.(profile);
      safeStartViewTransition(() => {
        router.push(`/radar/${profile.id}`);
      });
    },
    [router, setSelectedProfile]
  );

  const handleOpenChat = useCallback(
    (profileId: string) => {
      setActiveChatProfileId?.(profileId);
      safeStartViewTransition(() => {
        router.push(`/chat/${profileId}`);
      });
    },
    [router, setActiveChatProfileId]
  );

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={pickLang(language, "Mi Perfil", "Profile", "Perfil")}
        backAriaLabel={pickLang(
          language,
          "Volver a Mi Perfil",
          "Back to My Profile",
          "Voltar ao Perfil"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Quién te vio",
          "Close Who Viewed You",
          "Fechar Quem visitou"
        )}
        icon={<Eye className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
        title={pickLang(language, "Quién te vio", "Who viewed you", "Quem visitou você")}
        subtitle={pickLang(
          language,
          "Visitas recientes a tu perfil en el radar",
          "Recent views on your radar profile",
          "Visitas recentes ao seu perfil no radar"
        )}
      />

      <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 vessel-pb-dock lg:pb-10 max-w-[2200px] w-full mx-auto">
        <ProfileViewsSection
          currentUserUid={currentUserUid}
          isUnlimited={Boolean(isUnlimited)}
          language={language}
          formatDist={formatDist}
          resolveProfile={resolveProfile}
          onSelectProfile={handleSelectProfile}
          onOpenChat={handleOpenChat}
          onOpenUnlimited={openUnlimitedModal}
        />
      </main>
    </div>
  );
}
