"use client";

import React, { useCallback } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useRouter } from "@/lib/navigation/router";
import { useRadarMatrix, useChat } from "@/context/VesselContext";
import { ProfileGridSkeleton } from "@/components/matrix/ProfileGridSkeleton";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { VesselProfile } from "@/types/vessel";

const ProfileGrid = lazyComponent(
  () => import("@/components/matrix/ProfileGrid").then((m) => ({ default: m.ProfileGrid })),
  ProfileGridSkeleton
);

export default function RadarPage() {
  const router = useRouter();
  const { setSelectedProfile } = useRadarMatrix();
  const { setActiveChatProfileId } = useChat();

  const handleSelectProfile = useCallback(
    (profile: VesselProfile) => {
      setSelectedProfile(profile);
      safeStartViewTransition(() => {
        router.push(`/radar/${profile.id}`);
      });
    },
    [router, setSelectedProfile]
  );

  const handleOpenChat = useCallback(
    (profileId: string) => {
      setActiveChatProfileId(profileId);
      safeStartViewTransition(() => {
        router.push(`/chat/${profileId}`);
      });
    },
    [router, setActiveChatProfileId]
  );

  return (
    <ProfileGrid
      onSelectProfile={handleSelectProfile}
      onOpenChat={handleOpenChat}
    />
  );
}
