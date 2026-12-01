"use client";

import React from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useParams } from "@/lib/navigation/router";
import { Skeleton } from "@/components/ui";

const GroupInfoFallback = () => (
  <div className="p-4 max-w-2xl mx-auto w-full space-y-4">
    <Skeleton className="h-14 w-full rounded-2xl" />
    <Skeleton className="h-44 w-full rounded-3xl" />
  </div>
);

const GroupInfoView = lazyComponent(
  () =>
    import("@/components/groups/GroupInfoView").then((m) => ({
      default: m.GroupInfoView,
    })),
  GroupInfoFallback
);

export default function GroupInfoPage() {
  const params = useParams();
  const rawId = params?.id;
  const groupId = Array.isArray(rawId) ? rawId[0] : rawId || "";

  return <GroupInfoView groupId={groupId} />;
}
