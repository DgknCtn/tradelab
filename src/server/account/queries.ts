import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { communicationStatus } from "@/server/consent/withdraw";
import { db, schema } from "@/server/db";

/** Kullanıcının süren mentorluk kaydı (programa göre daraltılabilir). */
export async function getActiveEnrollment(userId: string, programId?: string) {
  const row = await db.query.enrollments.findFirst({
    where: and(
      eq(schema.enrollments.userId, userId),
      inArray(schema.enrollments.enrollmentStatus, ["active", "onboarded"]),
      programId ? eq(schema.enrollments.programId, programId) : undefined,
    ),
    orderBy: desc(schema.enrollments.createdAt),
    columns: { id: true, enrollmentStatus: true },
  });
  return row ?? null;
}

/** Hesap sayfası verisi; userId oturumdan gelmelidir. */
export async function getAccount(userId: string) {
  const [profile, communication, orders, enrollment, deletion] = await Promise.all([
    db.query.leadProfiles.findFirst({
      where: eq(schema.leadProfiles.userId, userId),
      columns: { marketInterest: true, experienceLevel: true },
    }),
    communicationStatus(userId),
    db
      .select({
        id: schema.orders.id,
        status: schema.orders.orderStatus,
        amount: schema.orders.amount,
        currency: schema.orders.currency,
        createdAt: schema.orders.createdAt,
        program: schema.mentorshipPrograms.title,
      })
      .from(schema.orders)
      .innerJoin(
        schema.mentorshipPrograms,
        eq(schema.mentorshipPrograms.id, schema.orders.programId),
      )
      // Terk edilen denemeler kullanıcıya gösterilmez.
      .where(
        and(
          eq(schema.orders.userId, userId),
          inArray(schema.orders.orderStatus, ["paid", "refunded", "pending"]),
        ),
      )
      .orderBy(desc(schema.orders.createdAt))
      .limit(20),
    getActiveEnrollment(userId),
    db.query.dataRequests.findFirst({
      where: and(
        eq(schema.dataRequests.userId, userId),
        eq(schema.dataRequests.type, "delete"),
        eq(schema.dataRequests.status, "pending"),
      ),
      columns: { requestedAt: true },
    }),
  ]);
  return { profile, communication, orders, enrollment, deletionRequestedAt: deletion?.requestedAt };
}
