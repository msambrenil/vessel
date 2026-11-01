"use client";

import React, { useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useChat } from "@/context/VesselContext";
import { ChatListSkeleton } from "@/components/chat/ChatListSkeleton";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

const DarkroomListView = dynamic(
  () => import("@/components/chat/DarkroomListView").then((m) => m.DarkroomListView),
  {
    ssr: false,
    loading: () => <ChatListSkeleton />,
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
