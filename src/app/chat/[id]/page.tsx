"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import { useChat } from "@/context/VesselContext";
import { DarkroomChatModal } from "@/components/chat/DarkroomChatModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

interface ChatRoomPageProps {
  params?: Promise<{ id: string }>;
}

export default function ChatRoomPage({ params: _paramsProp }: ChatRoomPageProps) {
  const router = useRouter();
  const routeParams = useParams();
  const { setActiveChatProfileId } = useChat();

  const profileId = (routeParams?.id as string) || "unknown";

  const handleClose = () => {
    setActiveChatProfileId(null);
    safeStartViewTransition(() => {
      router.push("/chat");
    });
  };

  return (
    <div className="w-full flex-1 h-[100dvh] max-h-[100dvh] min-h-0 overflow-hidden flex flex-col bg-transparent text-glass-primary">
      <DarkroomChatModal
        profileId={profileId}
        onClose={handleClose}
      />
    </div>
  );
}
