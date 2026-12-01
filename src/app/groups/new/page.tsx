"use client";

import React from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { Skeleton } from "@/components/ui";

const GroupFormFallback = () => (
  <div className="px-3.5 sm:px-6 lg:px-8 py-4 max-w-[2200px] mx-auto w-full space-y-4">
    <Skeleton className="h-14 w-full rounded-2xl" />
    <Skeleton className="h-44 w-full rounded-3xl" />
  </div>
);

const GroupFormView = lazyComponent(
  () =>
    import("@/components/groups/GroupFormView").then((m) => ({
      default: m.GroupFormView,
    })),
  GroupFormFallback
);

export default function NewGroupPage() {
  return <GroupFormView mode="create" />;
}
