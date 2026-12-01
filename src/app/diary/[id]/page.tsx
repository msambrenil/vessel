"use client";

import { useEffect } from "react";
import { useRouter } from "@/lib/navigation/router";

export default function DiaryDetailRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/diary?tab=history");
  }, [router]);

  return null;
}
