import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Tek tıkla abonelikten çıkma bağlantıları. Oturum gerektirmez; kullanıcı ID'si ve
 * kapsam AUTH_SECRET ile imzalanır. Süresizdir (eski e-postalardaki bağlantılar da çalışmalı).
 *   marketing  → pazarlama e-postaları (marketing_email izni geri çekilir)
 *   reminders  → kurs hatırlatmaları (course_reminders tercihi kapanır)
 */
export type UnsubscribeScope = "marketing" | "reminders";
export const UNSUBSCRIBE_SCOPES: UnsubscribeScope[] = ["marketing", "reminders"];

function mac(secret: string, userId: string, scope: UnsubscribeScope): string {
  return createHmac("sha256", secret).update(`unsubscribe:${userId}:${scope}`).digest("base64url");
}

export function unsubscribeUrl(
  appUrl: string,
  secret: string,
  userId: string,
  scope: UnsubscribeScope,
): string {
  const params = new URLSearchParams({ u: userId, s: scope, t: mac(secret, userId, scope) });
  return `${appUrl}/abonelik?${params}`;
}

export function verifyUnsubscribe(
  secret: string,
  params: { u?: unknown; s?: unknown; t?: unknown },
): { userId: string; scope: UnsubscribeScope } | null {
  const { u, s, t } = params;
  if (typeof u !== "string" || typeof t !== "string" || typeof s !== "string") return null;
  if (!UNSUBSCRIBE_SCOPES.includes(s as UnsubscribeScope)) return null;
  const expected = Buffer.from(mac(secret, u, s as UnsubscribeScope));
  const given = Buffer.from(t);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { userId: u, scope: s as UnsubscribeScope };
}
