"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useRadarMatrix, useChat, useSignal } from "@/context/VesselContext";
import { ProfileGridSkeleton } from "@/components/matrix/ProfileGridSkeleton";

const ProfileGrid = dynamic(
  () => import("@/components/matrix/ProfileGrid").then((m) => m.ProfileGrid),
  {
    ssr: false,
    loading: () => <ProfileGridSkeleton />,
  }
);

const TideFeedView = dynamic(
  () => import("@/components/radar/TideFeedView").then((m) => m.TideFeedView),
  {
    ssr: false,
    loading: () => <ProfileGridSkeleton />,
  }
);

const RadarBottomCommandBar = dynamic(
  () => import("@/components/matrix/RadarBottomCommandBar").then((m) => m.RadarBottomCommandBar),
  { ssr: false }
);

export default function RadarPage() {
  const { setSelectedProfile } = useRadarMatrix();
  const { setActiveChatProfileId } = useChat();
  const { viewMode } = useSignal();

  if (viewMode === "tide") {
    return (
      <>
        <TideFeedView
          onSelectProfile={setSelectedProfile}
          onOpenChat={setActiveChatProfileId}
        />
        <RadarBottomCommandBar hidePeekBar={true} />
      </>
    );
  }

  return (
    <ProfileGrid
      onSelectProfile={setSelectedProfile}
      onOpenChat={setActiveChatProfileId}
    />
  );
}
