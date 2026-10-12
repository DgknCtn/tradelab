"use client";

import { useEffect, useRef } from "react";
import { sendClientEvent, type ClientEventName } from "@/lib/client-events";

/** Sayfa yüklendiğinde bir kez olay gönderir (geliştirmedeki çift effect'e karşı korumalı). */
export function PageViewBeacon({ event }: { event: ClientEventName }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    sendClientEvent(event);
  }, [event]);
  return null;
}
