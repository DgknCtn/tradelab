"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ödeme beklemedeyken sayfayı birkaç kez yeniler (webhook gecikmesi için). */
export function PendingRefresher({ intervalMs = 3000, maxTries = 20 }) {
  const router = useRouter();
  useEffect(() => {
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      if (tries > maxTries) clearInterval(id);
      else router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs, maxTries]);
  return null;
}
