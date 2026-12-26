import "server-only";
import { eq } from "drizzle-orm";
import type { LeadFormInput } from "@/lib/validation/lead";
import type { Attribution } from "@/lib/utm";
import { db, schema } from "@/server/db";
import { POLICY_VERSIONS } from "@/server/consent/policies";
import { enqueueSignupSequence } from "@/server/email/jobs";

/**
 * Kayıt formundan lead oluşturur. Aynı e-posta tekrar gelirse yeni hesap açılmaz
 * (isNew=false) ve mevcut hesabın izinlerine dokunulmaz: form kimlik doğrulamaz, aksi
 * hâlde herhangi biri başkasının geri çektiği pazarlama iznini yeniden açabilirdi.
 * Mevcut kullanıcı iznini giriş yaptıktan sonra /hesabim sayfasından yönetir.
 */
export async function createLead(
  input: LeadFormInput,
  ctx: { attribution?: Attribution },
): Promise<{ userId: string; isNew: boolean }> {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(schema.users)
      .values({ email: input.email, name: input.name ?? null })
      .onConflictDoNothing({ target: schema.users.email })
      .returning({ id: schema.users.id });

    const isNew = Boolean(created);
    const userId =
      created?.id ??
      (await tx.query.users.findFirst({
        where: eq(schema.users.email, input.email),
        columns: { id: true },
      }))!.id;

    const consentRows: (typeof schema.consents.$inferInsert)[] = [];

    if (isNew) {
      const a = ctx.attribution;
      await tx.insert(schema.leadProfiles).values({
        userId,
        marketInterest: input.marketInterest ?? null,
        experienceLevel: input.experienceLevel ?? null,
        acquisitionSource: a?.utm_source ?? (a?.referrer_host ? "referral" : "direct"),
        campaignTag: a?.utm_campaign ?? a?.utm_content ?? null,
        attribution: a as Record<string, string> | undefined,
      });
      // Aydınlatma metninin sunulduğu ve koşulların kabul edildiği kayıt altına alınır.
      consentRows.push(
        {
          userId,
          consentType: "privacy_notice",
          status: "granted",
          source: "signup_form",
          policyVersion: POLICY_VERSIONS.privacy_notice,
        },
        {
          userId,
          consentType: "terms",
          status: "granted",
          source: "signup_form",
          policyVersion: POLICY_VERSIONS.terms,
        },
      );
    }

    if (isNew && input.marketingEmail) {
      consentRows.push({
        userId,
        consentType: "marketing_email",
        status: "granted",
        source: "signup_form",
        policyVersion: POLICY_VERSIONS.marketing_email,
      });
    }

    if (consentRows.length > 0) await tx.insert(schema.consents).values(consentRows);
    // +1 gün, +3 gün, +7 gün e-postaları; gönderim anında kullanıcının durumu tekrar kontrol edilir.
    if (isNew) await enqueueSignupSequence(userId, tx);

    return { userId, isNew };
  });
}
