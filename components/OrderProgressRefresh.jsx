"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function OrderProgressRefresh({ intervalMs = 30_000 }) {
  const router = useRouter();

  useEffect(() => {
    function refreshVisibleOrder() {
      if (document.visibilityState === "visible") router.refresh();
    }

    const timer = window.setInterval(refreshVisibleOrder, intervalMs);
    document.addEventListener("visibilitychange", refreshVisibleOrder);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshVisibleOrder);
    };
  }, [router, intervalMs]);

  return null;
}
