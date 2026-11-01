"use client";

import React, { useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRadarMatrix, useChat } from "@/context/VesselContext";
import { ProfileGridSkeleton } from "@/components/matrix/ProfileGridSkeleton";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { VesselProfile } from "@/types/vessel";

const ProfileGrid = dynamic(
  () => import("@/components/matrix/ProfileGrid").then((m) => m.ProfileGrid),
  {
    ssr: false,
    loading: () => <ProfileGridSkeleton />,
  }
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
