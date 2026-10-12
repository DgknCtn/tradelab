import "server-only";
import { and, desc, eq, inArray, lt, sql } from "drizzle-orm";
import { appSecret, serverEnv } from "@/env";
import { computeCourseProgress } from "@/lib/course/progress";
import { getDefaultCourseSlug, getPublishedCourse, getUserProgress } from "@/server/course/queries";
import { db, schema } from "@/server/db";
import { formatPrice } from "@/server/mentorship/queries";
import {
  decideEmail,
  EMAIL_TEMPLATES,
  MENTORSHIP_FOLLOWUP_DELAY_HOURS,
  SIGNUP_SEQUENCE,
  type EmailTemplate,
  type RecipientState,
} from "./rules";
import { sendEmail } from "./send";
import { renderLifecycleEmail, type EmailContext } from "./templates/lifecycle";
import { unsubscribeUrl } from "./unsubscribe";

const MAX_ATTEMPTS = 5;
/** İşleme alınan iş bu süre boyunca başka bir çalıştırıcıya görünmez (çökme olursa tekrar denenir). */
const LEASE_MINUTES = 10;
const HOUR = 60 * 60 * 1000;

type Executor = Pick<typeof db, "insert">;

export function dedupeKey(userId: string, template: EmailTemplate, suffix?: string) {
  return suffix ? `${userId}:${template}:${suffix}` : `${userId}:${template}`;
}

/** Aynı dedupe anahtarıyla ikinci kez eklenmez (ör. kayıt dizisi kullanıcı başına bir kez). */
export async function enqueueEmail(
  userId: string,
  template: EmailTemplate,
  opts: { delayHours?: number; suffix?: string; now?: Date; tx?: Executor } = {},
) {
  const now = opts.now ?? new Date();
  await (opts.tx ?? db)
    .insert(schema.emailJobs)
    .values({
      userId,
      template,
      dedupeKey: dedupeKey(userId, template, opts.suffix),
      scheduledAt: new Date(now.getTime() + (opts.delayHours ?? 0) * HOUR),
    })
    .onConflictDoNothing({ target: schema.emailJobs.dedupeKey });
}

export async function enqueueSignupSequence(userId: string, tx?: Executor) {
  for (const step of SIGNUP_SEQUENCE) {
    await enqueueEmail(userId, step.template, { delayHours: step.delayHours, tx });
  }
}

export async function enqueueMentorshipFollowup(userId: string) {
  await enqueueEmail(userId, "mentorship_followup", {
    delayHours: MENTORSHIP_FOLLOWUP_DELAY_HOURS,
  });
}

// ---------------------------------------------------------------------------
// Gönderim
// ---------------------------------------------------------------------------

type Job = typeof schema.emailJobs.$inferSelect;

async function latestConsent(userId: string, type: "marketing_email" | "course_reminders") {
  const row = await db.query.consents.findFirst({
    where: and(eq(schema.consents.userId, userId), eq(schema.consents.consentType, type)),
    orderBy: desc(schema.consents.capturedAt),
    columns: { status: true },
  });
  return row?.status ?? null;
}

async function buildRecipient(userId: string) {
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, userId),
    columns: { id: true, email: true, name: true, emailVerified: true, accountStatus: true },
  });
  if (!user) return null;

  const [marketing, reminders, enrollment] = await Promise.all([
    latestConsent(userId, "marketing_email"),
    latestConsent(userId, "course_reminders"),
    db.query.enrollments.findFirst({
      where: and(
        eq(schema.enrollments.userId, userId),
        inArray(schema.enrollments.enrollmentStatus, ["active", "onboarded", "completed"]),
      ),
      columns: { id: true },
    }),
  ]);

  const slug = await getDefaultCourseSlug();
  const course = slug ? await getPublishedCourse(slug) : null;
  const rows = course
    ? await getUserProgress(
        userId,
        course.lessons.map((l) => l.id),
      )
    : [];
  const progress = computeCourseProgress(course?.lessons ?? [], rows);

  const state: RecipientState = {
    accountActive: user.accountStatus === "active",
    emailVerified: Boolean(user.emailVerified),
    marketingConsent: marketing === "granted",
    remindersEnabled: reminders !== "withdrawn",
    courseStarted: progress.hasStarted,
    courseCompleted: progress.isComplete,
    isCustomer: Boolean(enrollment),
  };
  return { user, state, course, progress };
}

async function orderContext(job: Job, appUrl: string): Promise<EmailContext["order"]> {
  const orderId = job.dedupeKey.split(":")[2];
  if (!orderId) return undefined;
  const [o] = await db
    .select({
      id: schema.orders.id,
      amount: schema.orders.amount,
      currency: schema.orders.currency,
      title: schema.mentorshipPrograms.title,
    })
    .from(schema.orders)
    .innerJoin(schema.mentorshipPrograms, eq(schema.mentorshipPrograms.id, schema.orders.programId))
    .where(and(eq(schema.orders.id, orderId), eq(schema.orders.userId, job.userId)))
    .limit(1);
  if (!o) return undefined;
  return {
    id: o.id,
    programTitle: o.title,
    amountLabel: formatPrice(o.amount, o.currency),
    onboardingUrl: `${appUrl}/mentorluk/baslangic`,
  };
}

type JobResult = "sent" | "cancelled" | "failed";

async function processJob(job: Job): Promise<JobResult> {
  const env = serverEnv();
  const appUrl = env.NEXT_PUBLIC_APP_URL;
  const finish = (set: Partial<Job>) =>
    db.update(schema.emailJobs).set(set).where(eq(schema.emailJobs.id, job.id));

  try {
    if (!(EMAIL_TEMPLATES as readonly string[]).includes(job.template)) {
      await finish({ cancelledAt: new Date(), lastError: "unknown_template" });
      return "cancelled";
    }
    const template = job.template as EmailTemplate;
    const r = await buildRecipient(job.userId);
    if (!r) {
      await finish({ cancelledAt: new Date(), lastError: "user_not_found" });
      return "cancelled";
    }

    // Karar gönderim anındaki güncel duruma göre verilir.
    const decision = decideEmail(template, r.state);
    if (!decision.send) {
      await finish({ cancelledAt: new Date(), lastError: decision.reason });
      return "cancelled";
    }

    const secret = appSecret();
    const courseUrl = r.course ? `${appUrl}/kurs/${r.course.slug}` : `${appUrl}/kurs`;
    const ctx: EmailContext = {
      appUrl,
      name: r.user.name,
      courseUrl,
      nextLesson:
        r.course && r.progress.nextLesson
          ? {
              title: r.progress.nextLesson.title,
              url: `${courseUrl}/${r.progress.nextLesson.slug}`,
            }
          : null,
      completedCount: r.progress.completedCount,
      totalLessons: r.progress.total,
      marketingConsent: r.state.marketingConsent,
      mentorshipUrl: `${appUrl}/mentorluk`,
      order: template === "order_confirmation" ? await orderContext(job, appUrl) : undefined,
      unsubscribe: {
        marketing: unsubscribeUrl(appUrl, secret, job.userId, "marketing"),
        reminders: unsubscribeUrl(appUrl, secret, job.userId, "reminders"),
      },
    };
    if (template === "order_confirmation" && !ctx.order) {
      await finish({ cancelledAt: new Date(), lastError: "order_not_found" });
      return "cancelled";
    }

    const email = renderLifecycleEmail(template, ctx);
    await sendEmail({
      to: r.user.email,
      ...email,
      // Başlıktaki adres tek tık POST'u kabul eden uç nokta; gövdedeki bağlantı onay sayfası.
      unsubscribeUrl: email.unsubscribeUrl?.replace("/abonelik?", "/api/abonelik?"),
    });
    await finish({ sentAt: new Date(), lastError: null });
    return "sent";
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[email] gönderilemedi", job.template, message);
    // Üstel olmayan basit geri çekilme: 15 dk × deneme sayısı.
    await finish({
      lastError: message.slice(0, 500),
      scheduledAt: new Date(Date.now() + 15 * 60 * 1000 * job.attempts),
    });
    return "failed";
  }
}

/**
 * Zamanı gelmiş e-posta işlerini işler. Cron'dan (toplu) veya olay anında
 * (tek dedupe anahtarıyla, `after()` içinde) çağrılır. Eşzamanlı çalıştırmalar
 * aynı işi almaz: FOR UPDATE SKIP LOCKED + kısa kira süresi.
 */
export async function processDueEmails(
  opts: { now?: Date; limit?: number; dedupeKey?: string } = {},
) {
  const now = opts.now ?? new Date();
  const limit = opts.limit ?? 50;
  const lease = new Date(Date.now() + LEASE_MINUTES * 60 * 1000);

  const claimed = await db.execute<Job & Record<string, unknown>>(sql`
    update email_jobs set attempts = attempts + 1, scheduled_at = ${lease}
    where id in (
      select id from email_jobs
      where sent_at is null and cancelled_at is null
        and scheduled_at <= ${now} and attempts < ${MAX_ATTEMPTS}
        ${opts.dedupeKey ? sql`and dedupe_key = ${opts.dedupeKey}` : sql``}
      order by scheduled_at
      limit ${limit}
      for update skip locked
    )
    returning id, user_id as "userId", template, dedupe_key as "dedupeKey",
      scheduled_at as "scheduledAt", sent_at as "sentAt", cancelled_at as "cancelledAt",
      attempts, last_error as "lastError", created_at as "createdAt"
  `);

  const summary = { sent: 0, cancelled: 0, failed: 0 };
  for (const job of claimed.rows) summary[await processJob(job as Job)] += 1;
  return { claimed: claimed.rows.length, ...summary };
}

/** Terk edilmiş ödeme denemeleri: 24 saattir bekleyen siparişler iptal edilir. */
export async function expireStaleOrders(now = new Date()) {
  const rows = await db
    .update(schema.orders)
    .set({ orderStatus: "cancelled" })
    .where(
      and(
        eq(schema.orders.orderStatus, "pending"),
        lt(schema.orders.createdAt, new Date(now.getTime() - 24 * HOUR)),
      ),
    )
    .returning({ id: schema.orders.id });
  return rows.length;
}

/** Tablo bakımı: süresi geçmiş rate limit sayaçları ve kullanılmamış giriş token'ları. */
export async function purgeExpiredRecords(now = new Date()) {
  const limits = await db
    .delete(schema.rateLimits)
    .where(lt(schema.rateLimits.windowStart, new Date(now.getTime() - 24 * HOUR)))
    .returning({ key: schema.rateLimits.key });
  const tokens = await db
    .delete(schema.verificationTokens)
    .where(lt(schema.verificationTokens.expires, now))
    .returning({ token: schema.verificationTokens.token });
  return { rateLimits: limits.length, verificationTokens: tokens.length };
}
