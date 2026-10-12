import "server-only";
import { db, schema } from "@/server/db";
import type { Attribution } from "@/lib/utm";
import type { AnalyticsEventName } from "./events";

export type TrackInput = {
  name: AnalyticsEventName;
  userId?: string | null;
  anonymousId?: string | null;
  properties?: Record<string, unknown>;
  attribution?: Attribution;
};

/**
 * Analitik olayını kaydeder. Analitik hatası kullanıcı akışını bozmamalı:
 * hata loglanır, yutulur. Kişisel veri (e-posta, ad, IP) properties'e yazılmaz.
 */
export async function track(input: TrackInput): Promise<void> {
  try {
    await db.insert(schema.analyticsEvents).values({
      eventName: input.name,
      userId: input.userId ?? null,
      anonymousId: input.anonymousId ?? null,
      properties: input.properties,
      attribution: input.attribution as Record<string, string> | undefined,
    });
  } catch (error) {
    console.error("[analytics] olay kaydedilemedi", input.name, error);
  }
}
