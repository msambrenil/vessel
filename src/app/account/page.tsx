"use client";

import React from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
const ProtocolView = lazyComponent(() =>
  import("@/components/account/ProtocolView").then((m) => ({ default: m.ProtocolView }))
);

export default function AccountPage() {
  return <ProtocolView />;
}
