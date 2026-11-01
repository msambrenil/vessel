"use client";

import React from "react";
import dynamic from "next/dynamic";
import { NightlifeSkeleton } from "@/components/nightlife/NightlifeSkeleton";

const NightlifeView = dynamic(
  () => import("@/components/nightlife/NightlifeView").then((m) => m.NightlifeView),
  {
    ssr: false,
    loading: () => <NightlifeSkeleton />,
  }
);

export default function NightlifePage() {
  return <NightlifeView />;
}
