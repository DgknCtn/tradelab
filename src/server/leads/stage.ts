import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/server/db";

type LeadStage = (typeof schema.leadStage.enumValues)[number];

/** Huni sırası (claude.md 5.2). refunded / consent_withdrawn bu sıranın dışında tutulur. */
const FUNNEL: LeadStage[] = [
  "new",
  "email_verified",
  "course_started",
  "course_completed",
  "mentorship_viewed",
  "checkout_started",
  "customer",
  "onboarded",
];

/**
 * Kullanıcının ana CRM durumunu yalnızca ileri taşır; geri almaz.
 * Örn. müşteri olmuş biri kursu bitirdiğinde "course_completed"a düşmez.
 * Ayrıntılı geçmiş analytics_events'te tutulur. Durum değiştiyse true döner.
 */
export async function advanceLeadStage(userId: string, target: LeadStage): Promise<boolean> {
  const earlier = FUNNEL.slice(0, FUNNEL.indexOf(target));
  if (earlier.length === 0) return false;
  const updated = await db
    .update(schema.users)
    .set({ leadStage: target })
    .where(and(eq(schema.users.id, userId), inArray(schema.users.leadStage, earlier)))
    .returning({ id: schema.users.id });
  return updated.length > 0;
}
