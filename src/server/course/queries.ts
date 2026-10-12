import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { LessonRef, ProgressRow } from "@/lib/course/progress";
import { db, schema } from "@/server/db";

export type LessonContent = LessonRef & {
  summary: string | null;
  body: string | null;
  contentReference: string | null;
  durationSeconds: number | null;
};

export type CourseContent = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  lessons: LessonContent[];
};

/** Admin paneli (M5) içerik değiştirince bu etiketleri geçersiz kılar. */
export const courseTag = (slug: string) => `course:${slug}`;
export const COURSES_TAG = "courses";

/** Yayındaki kurs ve yayındaki dersleri (sıralı). Kullanıcıdan bağımsız, önbellekli. */
export async function getPublishedCourse(slug: string): Promise<CourseContent | null> {
  "use cache";
  cacheTag(courseTag(slug), COURSES_TAG);
  cacheLife("hours");

  const course = await db.query.courses.findFirst({
    where: and(eq(schema.courses.slug, slug), eq(schema.courses.status, "published")),
    columns: { id: true, slug: true, title: true, description: true },
  });
  if (!course) return null;

  const lessons = await db
    .select({
      id: schema.lessons.id,
      slug: schema.lessons.slug,
      title: schema.lessons.title,
      position: schema.lessons.position,
      summary: schema.lessons.summary,
      body: schema.lessons.body,
      contentReference: schema.lessons.contentReference,
      durationSeconds: schema.lessons.durationSeconds,
    })
    .from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), eq(schema.lessons.status, "published")))
    .orderBy(asc(schema.lessons.position));

  return { ...course, lessons };
}

/** Giriş sonrası açılacak kurs: yayındaki ücretsiz kurslardan en yenisi. */
export async function getDefaultCourseSlug(): Promise<string | null> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const course = await db.query.courses.findFirst({
    where: and(eq(schema.courses.status, "published"), eq(schema.courses.isFree, true)),
    orderBy: desc(schema.courses.publishedAt),
    columns: { slug: true },
  });
  return course?.slug ?? null;
}

/** Kullanıcının verilen derslerdeki ilerlemesi. Kişiye özel; önbelleğe alınmaz. */
export async function getUserProgress(userId: string, lessonIds: string[]): Promise<ProgressRow[]> {
  if (lessonIds.length === 0) return [];
  return db
    .select({ lessonId: schema.lessonProgress.lessonId, status: schema.lessonProgress.status })
    .from(schema.lessonProgress)
    .where(
      and(
        eq(schema.lessonProgress.userId, userId),
        inArray(schema.lessonProgress.lessonId, lessonIds),
      ),
    );
}
