import "server-only";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { track } from "@/server/analytics/track";
import { db, schema } from "@/server/db";
import { TEMPLATE_CATEGORY, type EmailTemplate } from "@/server/email/rules";
import type { UnsubscribeScope } from "@/server/email/unsubscribe";
import { POLICY_VERSIONS } from "./policies";

const SCOPE_CONSENT = {
  marketing: "marketing_email",
  reminders: "course_reminders",
} as const satisfies Record<UnsubscribeScope, string>;

const SCOPE_CATEGORY = { marketing: "marketing", reminders: "reminder" } as const;

/**
 * İletişim iznini/tercihini geri çeker (append-only "withdrawn" satırı), bekleyen
 * ilgili e-postaları iptal eder ve consent_withdrawn olayı üretir. Idempotent.
 */
export async function withdrawCommunication(
  userId: string,
  scope: UnsubscribeScope,
  source: string,
): Promise<{ changed: boolean }> {
  const consentType = SCOPE_CONSENT[scope];
  const latest = await db.query.consents.findFirst({
    where: and(eq(schema.consents.userId, userId), eq(schema.consents.consentType, consentType)),
    orderBy: desc(schema.consents.capturedAt),
    columns: { status: true },
  });
  if (latest?.status === "withdrawn") return { changed: false };

  const templates = (Object.keys(TEMPLATE_CATEGORY) as EmailTemplate[]).filter(
    (t) => TEMPLATE_CATEGORY[t] === SCOPE_CATEGORY[scope],
  );

  await db.transaction(async (tx) => {
    await tx.insert(schema.consents).values({
      userId,
      consentType,
      status: "withdrawn",
      source,
      policyVersion: consentType === "marketing_email" ? POLICY_VERSIONS.marketing_email : "n/a",
    });
    await tx
      .update(schema.emailJobs)
      .set({ cancelledAt: new Date(), lastError: `withdrawn:${scope}` })
      .where(
        and(
          eq(schema.emailJobs.userId, userId),
          inArray(schema.emailJobs.template, templates),
          isNull(schema.emailJobs.sentAt),
          isNull(schema.emailJobs.cancelledAt),
        ),
      );
  });

  await track({ name: "consent_withdrawn", userId, properties: { scope, source } });
  return { changed: true };
}

/**
 * Oturum açmış kullanıcının izni/tercihi yeniden açması. Yalnız kimliği doğrulanmış
 * akıştan çağrılmalı. Append-only "granted" satırı; zaten açıksa no-op.
 */
export async function grantCommunication(
  userId: string,
  scope: UnsubscribeScope,
  source: string,
): Promise<{ changed: boolean }> {
  if ((await communicationStatus(userId))[scope]) return { changed: false };
  const consentType = SCOPE_CONSENT[scope];
  await db.insert(schema.consents).values({
    userId,
    consentType,
    status: "granted",
    source,
    policyVersion: consentType === "marketing_email" ? POLICY_VERSIONS.marketing_email : "n/a",
  });
  return { changed: true };
}

/** Geçerli iletişim durumu: pazarlama açık izin ister, hatırlatmalar geri çekilene dek açıktır. */
export async function communicationStatus(
  userId: string,
): Promise<Record<UnsubscribeScope, boolean>> {
  const latest = (consentType: (typeof SCOPE_CONSENT)[UnsubscribeScope]) =>
    db.query.consents.findFirst({
      where: and(eq(schema.consents.userId, userId), eq(schema.consents.consentType, consentType)),
      orderBy: desc(schema.consents.capturedAt),
      columns: { status: true },
    });
  const [marketing, reminders] = await Promise.all([
    latest("marketing_email"),
    latest("course_reminders"),
  ]);
  return {
    marketing: marketing?.status === "granted",
    reminders: reminders?.status !== "withdrawn",
  };
}
