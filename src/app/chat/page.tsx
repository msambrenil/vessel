"use client";

import React, { Suspense, useCallback } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useRouter, useSearchParams } from "@/lib/navigation/router";
import { useChat } from "@/context/VesselContext";
import { ChatListSkeleton } from "@/components/chat/ChatListSkeleton";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

const DarkroomListView = lazyComponent(
  () =>
    import("@/components/chat/DarkroomListView").then((m) => ({
      default: m.DarkroomListView,
    })),
  ChatListSkeleton
);

function ChatInboxContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setActiveChatProfileId } = useChat();

  const tabParam = searchParams?.get("tab");
  const initialSection: "chats" | "groups" | "pulses" =
    tabParam === "groups"
      ? "groups"
      : tabParam === "pulses"
      ? "pulses"
      : "chats";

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
    <DarkroomListView
      onOpenChat={handleOpenChat}
      initialSection={initialSection}
    />
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatListSkeleton />}>
      <ChatInboxContent />
    </Suspense>
  );
}
