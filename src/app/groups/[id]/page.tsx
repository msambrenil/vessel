"use client";

import React, { Suspense } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useParams, useSearchParams } from "@/lib/navigation/router";
import { Skeleton } from "@/components/ui";

const GroupChatFallback = () => (
  <div className="p-4 space-y-4 w-full">
    <Skeleton className="h-14 w-full rounded-2xl" />
    <Skeleton className="h-56 w-full rounded-3xl" />
  </div>
);

const GroupChatView = lazyComponent(
  () =>
    import("@/components/groups/GroupChatView").then((m) => ({
      default: m.GroupChatView,
    })),
  GroupChatFallback
);

function GroupRoomContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const rawId = params?.id;
  const groupId = Array.isArray(rawId) ? rawId[0] : rawId || "";
  const inviteCode = searchParams?.get("code") || undefined;

  return <GroupChatView groupId={groupId} inviteCodeFromUrl={inviteCode} />;
}

export default function GroupRoomPage() {
  return (
    <div className="w-full flex-1 h-full max-h-full min-h-0 overflow-hidden flex flex-col bg-transparent text-glass-primary">
      <Suspense
        fallback={
          <div className="p-4 space-y-4 w-full">
            <Skeleton className="h-14 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-3xl" />
          </div>
        }
      >
        <GroupRoomContent />
      </Suspense>
    </div>
  );
}
