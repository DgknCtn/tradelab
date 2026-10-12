"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { and, count, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { track } from "@/server/analytics/track";
import { getCurrentUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { dedupeKey, enqueueEmail, processDueEmails } from "@/server/email/jobs";
import { advanceLeadStage } from "@/server/leads/stage";

const lessonIdSchema = z.uuid();

type PublishedLesson = { lessonId: string; courseId: string; position: number };

/** Yalnız yayındaki kursun yayındaki dersine ilerleme yazılabilir. */
async function findPublishedLesson(lessonId: string): Promise<PublishedLesson | null> {
  if (!lessonIdSchema.safeParse(lessonId).success) return null;
  const [row] = await db
    .select({
      lessonId: schema.lessons.id,
      courseId: schema.lessons.courseId,
      position: schema.lessons.position,
    })
    .from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(
      and(
        eq(schema.lessons.id, lessonId),
        eq(schema.lessons.status, "published"),
        eq(schema.courses.status, "published"),
      ),
    )
    .limit(1);
  return row ?? null;
}

/** Kullanıcının bu kurstaki ilk ilerleme kaydıysa course_started üretir. */
async function trackCourseStartIfFirst(userId: string, courseId: string) {
  const [{ value }] = await db
    .select({ value: count() })
    .from(schema.lessonProgress)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonProgress.lessonId))
    .where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessons.courseId, courseId)));
  if (value !== 1) return;
  await advanceLeadStage(userId, "course_started");
  await track({ name: "course_started", userId, properties: { course_id: courseId } });
}

/** Ders sayfası açıldığında istemciden çağrılır (prefetch'te tetiklenmesin diye render'da değil). */
export async function startLesson(lessonId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const lesson = await findPublishedLesson(lessonId);
  if (!lesson) return;

  const inserted = await db
    .insert(schema.lessonProgress)
    .values({ userId: user.id, lessonId: lesson.lessonId, status: "started" })
    .onConflictDoNothing()
    .returning({ lessonId: schema.lessonProgress.lessonId });

  if (inserted.length > 0) await trackCourseStartIfFirst(user.id, lesson.courseId);
}

export type CompleteLessonResult =
  { ok: true; courseCompleted: boolean } | { ok: false; error: string };

export async function completeLesson(lessonId: string): Promise<CompleteLessonResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Oturumun sona ermiş. Lütfen tekrar giriş yap." };
  const lesson = await findPublishedLesson(lessonId);
  if (!lesson) return { ok: false, error: "Ders bulunamadı." };

  // Yalnız "tamamlanmamış → tamamlandı" geçişinde satır döner; tekrar tıklama olay üretmez.
  const transitioned = await db
    .insert(schema.lessonProgress)
    .values({
      userId: user.id,
      lessonId: lesson.lessonId,
      status: "completed",
      completedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId],
      set: { status: "completed", completedAt: sql`now()` },
      setWhere: ne(schema.lessonProgress.status, "completed"),
    })
    // xmax = 0 → satır yeni eklendi (ders açılmadan doğrudan tamamlandı); güncellemede false.
    .returning({ inserted: sql<boolean>`(xmax = 0)` });

  let courseCompleted = false;
  if (transitioned.length > 0) {
    if (transitioned[0].inserted) await trackCourseStartIfFirst(user.id, lesson.courseId);
    await track({
      name: "lesson_completed",
      userId: user.id,
      properties: {
        course_id: lesson.courseId,
        lesson_id: lesson.lessonId,
        position: lesson.position,
      },
    });
    courseCompleted = await completeCourseIfDone(user.id, lesson.courseId);
  }

  refresh();
  return { ok: true, courseCompleted };
}

/** Yayındaki derslerin tamamı bittiyse ve daha önce kaydedilmediyse course_completed üretir. */
async function completeCourseIfDone(userId: string, courseId: string): Promise<boolean> {
  const [{ total }] = await db
    .select({ total: count() })
    .from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, courseId), eq(schema.lessons.status, "published")));

  const [{ done }] = await db
    .select({ done: count() })
    .from(schema.lessonProgress)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonProgress.lessonId))
    .where(
      and(
        eq(schema.lessonProgress.userId, userId),
        eq(schema.lessonProgress.status, "completed"),
        eq(schema.lessons.courseId, courseId),
        eq(schema.lessons.status, "published"),
      ),
    );

  if (total === 0 || done < total) return false;

  const already = await db
    .select({ id: schema.analyticsEvents.id })
    .from(schema.analyticsEvents)
    .where(
      and(
        eq(schema.analyticsEvents.userId, userId),
        eq(schema.analyticsEvents.eventName, "course_completed"),
        sql`${schema.analyticsEvents.properties}->>'course_id' = ${courseId}`,
      ),
    )
    .limit(1);
  if (already.length > 0) return false;

  await advanceLeadStage(userId, "course_completed");
  await track({ name: "course_completed", userId, properties: { course_id: courseId } });
  await enqueueEmail(userId, "course_completed", { suffix: courseId });
  // Yanıt döndükten sonra hemen gönder; başarısız olursa günlük cron tekrar dener.
  after(() => processDueEmails({ dedupeKey: dedupeKey(userId, "course_completed", courseId) }));
  return true;
}
