"use client";

import React, { useMemo } from "react";
import { useRouter, useParams } from "@/lib/navigation/router";
import {
  useRadarMatrix,
  useChat,
  createFallbackProfile,
} from "@/context/VesselContext";
import { ProfileDetailModal } from "@/components/profile/ProfileDetailModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

interface RadarDetailPageProps {
  params?: Promise<{ id: string }>;
}

export default function RadarDetailPage({ params: _paramsProp }: RadarDetailPageProps) {
  const router = useRouter();
  const routeParams = useParams();
  const {
    getProfileById,
    profiles,
    knownProfiles,
    selectedProfile,
    setSelectedProfile,
  } = useRadarMatrix();
  const { setActiveChatProfileId } = useChat();

  const profileId = (routeParams?.id as string) || "unknown";

  const profile = useMemo(() => {
    if (selectedProfile && selectedProfile.id === profileId) {
      return selectedProfile;
    }
    const found =
      (getProfileById ? getProfileById(profileId) : undefined) ||
      profiles.find((p) => p.id === profileId) ||
      knownProfiles[profileId];
    if (found) return found;
    return createFallbackProfile(profileId);
  }, [profileId, selectedProfile, getProfileById, profiles, knownProfiles]);

  const handleClose = () => {
    setSelectedProfile(null);
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  };

  const handleOpenChat = (targetId: string) => {
    setSelectedProfile(null);
    setActiveChatProfileId(targetId);
    safeStartViewTransition(() => {
      router.push(`/chat/${targetId}`);
    });
  };

  return (
    <div className="w-full flex-1 h-full max-h-full min-h-0 flex flex-col bg-transparent overflow-hidden text-glass-primary">
      <ProfileDetailModal
        profile={profile}
        onClose={handleClose}
        onOpenChat={handleOpenChat}
      />
    </div>
  );
}
