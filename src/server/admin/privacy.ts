import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/server/db";

/** KVKK m.11 veri talebi: kullanıcıya ait kayıtların okunabilir dökümü. */
export async function exportUserData(userId: string) {
  const user = await db.query.users.findFirst({ where: eq(schema.users.id, userId) });
  if (!user) return null;
  const [profile, consents, progress, orders, enrollments, events] = await Promise.all([
    db.query.leadProfiles.findFirst({ where: eq(schema.leadProfiles.userId, userId) }),
    db.query.consents.findMany({ where: eq(schema.consents.userId, userId) }),
    db.query.lessonProgress.findMany({ where: eq(schema.lessonProgress.userId, userId) }),
    db.query.orders.findMany({ where: eq(schema.orders.userId, userId) }),
    db.query.enrollments.findMany({ where: eq(schema.enrollments.userId, userId) }),
    db.query.analyticsEvents.findMany({
      where: eq(schema.analyticsEvents.userId, userId),
      columns: { eventName: true, occurredAt: true, properties: true, attribution: true },
    }),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerifiedAt: user.emailVerified,
      createdAt: user.createdAt,
      leadStage: user.leadStage,
    },
    leadProfile: profile ?? null,
    consents,
    lessonProgress: progress,
    orders,
    enrollments,
    events,
  };
}

/**
 * KVKK silme talebi → anonimleştirme. Kişiyi tanımlayan veriler silinir; sipariş ve
 * fatura kayıtları yasal saklama yükümlülüğü (VUK) nedeniyle tutulur, izin kayıtları
 * ise ispat yükümlülüğü için kişisel veri içermeden kalır. Geri alınamaz.
 */
export async function anonymizeUser(userId: string, actorId: string) {
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, userId),
    columns: { id: true, email: true, role: true, accountStatus: true },
  });
  if (!user) return { ok: false as const, error: "Kullanıcı bulunamadı." };
  if (user.role === "admin") return { ok: false as const, error: "Admin hesabı silinemez." };
  if (user.accountStatus === "deleted") return { ok: false as const, error: "Zaten silinmiş." };

  await db.transaction(async (tx) => {
    await tx.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
    await tx.delete(schema.accounts).where(eq(schema.accounts.userId, userId));
    // Bekleyen giriş bağlantıları e-posta adresini içerir.
    await tx
      .delete(schema.verificationTokens)
      .where(eq(schema.verificationTokens.identifier, user.email));
    await tx.delete(schema.leadProfiles).where(eq(schema.leadProfiles.userId, userId));
    await tx
      .delete(schema.emailJobs)
      .where(and(eq(schema.emailJobs.userId, userId), isNull(schema.emailJobs.sentAt)));
    await tx
      .update(schema.enrollments)
      .set({ onboardingData: null })
      .where(eq(schema.enrollments.userId, userId));
    await tx
      .update(schema.users)
      .set({
        email: `silindi-${userId}@deleted.invalid`,
        name: null,
        image: null,
        emailVerified: null,
        accountStatus: "deleted",
      })
      .where(eq(schema.users.id, userId));
    // Kullanıcının bekleyen silme talebi varsa onu kapat; yoksa işlemi yeni kayıt olarak yaz.
    const done = {
      status: "completed" as const,
      note: `admin:${actorId}`,
      completedAt: new Date(),
    };
    const closed = await tx
      .update(schema.dataRequests)
      .set(done)
      .where(
        and(
          eq(schema.dataRequests.userId, userId),
          eq(schema.dataRequests.type, "delete"),
          eq(schema.dataRequests.status, "pending"),
        ),
      )
      .returning({ id: schema.dataRequests.id });
    if (closed.length === 0) {
      await tx.insert(schema.dataRequests).values({ userId, type: "delete", ...done });
    }
  });
  return { ok: true as const };
}
