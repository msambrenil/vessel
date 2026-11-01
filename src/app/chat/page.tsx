"use client";

import React, { useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useChat } from "@/context/VesselContext";
import { PulsesListSkeleton } from "@/components/pulses/PulsesListSkeleton";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

const DarkroomListView = dynamic(
  () => import("@/components/chat/DarkroomListView").then((m) => m.DarkroomListView),
  {
    ssr: false,
    loading: () => <PulsesListSkeleton />,
  }
);

export default function ChatPage() {
  const router = useRouter();
  const { setActiveChatProfileId } = useChat();

  const handleOpenChat = useCallback(
    (profileId: string) => {
      setActiveChatProfileId(profileId);
      safeStartViewTransition(() => {
        router.push(`/chat/${profileId}`);
      });
    },
    [router, setActiveChatProfileId]
  );

  return <DarkroomListView onOpenChat={handleOpenChat} />;
}
