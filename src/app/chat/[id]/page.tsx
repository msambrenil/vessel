"use client";

import React, { useCallback, useEffect } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useRouter, useParams } from "@/lib/navigation/router";
import { useChat } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { ChatListSkeleton } from "@/components/chat/ChatListSkeleton";

const DarkroomChatModal = lazyComponent(() =>
  import("@/components/chat/DarkroomChatModal").then((m) => ({
    default: m.DarkroomChatModal,
  }))
);

const DarkroomListView = lazyComponent(
  () =>
    import("@/components/chat/DarkroomListView").then((m) => ({
      default: m.DarkroomListView,
    })),
  ChatListSkeleton
);

interface ChatRoomPageProps {
  params?: Promise<{ id: string }>;
}

export default function ChatRoomPage({
  params: _paramsProp,
}: ChatRoomPageProps) {
  const router = useRouter();
  const routeParams = useParams();
  const { setActiveChatProfileId } = useChat();

  const profileId = (routeParams?.id as string) || "unknown";

  useEffect(() => {
    if (profileId && profileId !== "unknown") {
      setActiveChatProfileId(profileId);
    }
    return () => {
      setActiveChatProfileId(null);
    };
  }, [profileId, setActiveChatProfileId]);

  const handleClose = useCallback(() => {
    setActiveChatProfileId(null);
    safeStartViewTransition(() => {
      router.push("/chat");
    });
  }, [router, setActiveChatProfileId]);

  const handleSelectChat = useCallback(
    (nextProfileId: string) => {
      if (nextProfileId === profileId) return;
      setActiveChatProfileId(nextProfileId);
      safeStartViewTransition(() => {
        router.push(`/chat/${nextProfileId}`);
      });
    },
    [profileId, router, setActiveChatProfileId]
  );

  return (
    <div className="w-full flex-1 h-full max-h-full min-h-0 overflow-hidden flex bg-transparent text-glass-primary">
      {/* Desktop Master-Detail Sidebar: fixed thread list on left */}
      <aside
        data-testid="chat-master-detail-sidebar"
        className="hidden lg:flex lg:flex-col lg:w-[340px] xl:w-[372px] shrink-0 h-full min-h-0 overflow-y-auto custom-scrollbar border-r border-glass-rim/35 bg-obsidian-card/30"
      >
        <DarkroomListView
          onOpenChat={handleSelectChat}
          selectedProfileId={profileId}
          compactPane={true}
        />
      </aside>

      {/* Active Conversation Pane */}
      <div className="flex-1 min-w-0 h-full max-h-full min-h-0 overflow-hidden flex flex-col">
        <DarkroomChatModal profileId={profileId} onClose={handleClose} />
      </div>
    </div>
  );
}
