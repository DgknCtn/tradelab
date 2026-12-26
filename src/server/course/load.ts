import "server-only";
import { notFound } from "next/navigation";
import { computeCourseProgress } from "@/lib/course/progress";
import { requireUser } from "@/server/auth/guards";
import { getPublishedCourse, getUserProgress } from "./queries";

/**
 * Kurs sayfalarının ortak yükleyicisi: oturum zorunlu, kurs yayında olmalı.
 * Kullanıcı yalnız kendi ilerlemesini görür (userId oturumdan gelir, parametreden değil).
 */
export async function loadCourseForUser(courseSlug: string, lessonSlug?: string) {
  const user = await requireUser(`/kurs/${courseSlug}${lessonSlug ? `/${lessonSlug}` : ""}`);
  const course = await getPublishedCourse(courseSlug);
  if (!course) notFound();
  const rows = await getUserProgress(
    user.id,
    course.lessons.map((l) => l.id),
  );
  return { user, course, progress: computeCourseProgress(course.lessons, rows) };
}
