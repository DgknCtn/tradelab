import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CompleteLessonButton } from "@/components/course/complete-lesson-button";
import { CourseCompleteCard } from "@/components/course/course-complete-card";
import { LessonBody } from "@/components/course/lesson-body";
import { LessonList } from "@/components/course/lesson-list";
import { LessonStartBeacon } from "@/components/course/lesson-start-beacon";
import { ProgressBar } from "@/components/course/progress-bar";
import { VideoPlayer } from "@/components/course/video-player";
import { serverEnv } from "@/env";
import { lessonDuration, neighbours } from "@/lib/course/progress";
import { filled } from "@/lib/placeholder";
import { loadCourseForUser } from "@/server/course/load";
import { getPublishedCourse } from "@/server/course/queries";
import { resolveVideoEmbed } from "@/server/video/embed";
import { PageSkeleton } from "@/components/ui/skeleton";

/** Sekme adı; yalnız yayındaki ders başlığı, kullanıcı verisi içermez. */
export async function generateMetadata({
  params,
}: PageProps<"/kurs/[courseSlug]/[lessonSlug]">): Promise<Metadata> {
  await connection();
  const { courseSlug, lessonSlug } = await params;
  const course = await getPublishedCourse(courseSlug);
  const lesson = course?.lessons.find((l) => l.slug === lessonSlug);
  return lesson ? { title: lesson.title } : {};
}

export default function LessonPage({ params }: PageProps<"/kurs/[courseSlug]/[lessonSlug]">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:py-10">
      <Suspense fallback={<PageSkeleton />}>
        <Lesson params={params} />
      </Suspense>
    </div>
  );
}

async function Lesson({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) {
  const { courseSlug, lessonSlug } = await params;
  const { course, progress } = await loadCourseForUser(courseSlug, lessonSlug);
  const lesson = course.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) notFound();

  const { index, prev, next } = neighbours(course.lessons, lesson.id);
  const completed = progress.states.get(lesson.id) === "completed";
  const env = serverEnv();
  const video = resolveVideoEmbed(lesson.contentReference, {
    libraryId: env.BUNNY_STREAM_LIBRARY_ID,
    tokenKey: env.BUNNY_STREAM_TOKEN_KEY,
  });
  const duration = lessonDuration(lesson);
  const lessonHref = (slug: string) => `/kurs/${course.slug}/${slug}`;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <LessonStartBeacon lessonId={lesson.id} />

      <article>
        <Link
          href={`/kurs/${course.slug}`}
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {course.title}
        </Link>
        <p className="text-primary mt-4 text-sm font-semibold">
          Ders {index + 1} / {course.lessons.length}
          {duration ? (
            <span className="text-muted-foreground font-normal"> · {duration}</span>
          ) : null}
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-[2.75rem]">
          {lesson.title}
        </h1>
        {filled(lesson.summary) ? (
          <p className="text-muted-foreground mt-4 max-w-2xl text-xl leading-relaxed">
            {lesson.summary}
          </p>
        ) : null}

        {video ? (
          <div className="mt-8">
            <VideoPlayer embed={video} title={lesson.title} />
          </div>
        ) : null}

        {filled(lesson.body) ? (
          <div className="mt-8">
            <LessonBody markdown={lesson.body!} />
          </div>
        ) : video ? null : (
          <p className="border-border bg-paper mt-8 rounded-xl border px-5 py-4">
            Bu dersin içeriği hazırlanıyor.
          </p>
        )}

        <div className="border-border mt-10 border-t pt-6">
          <CompleteLessonButton
            lessonId={lesson.id}
            completed={completed}
            nextHref={next ? lessonHref(next.slug) : null}
          />
        </div>

        {progress.isComplete ? (
          <div className="mt-8">
            <CourseCompleteCard />
          </div>
        ) : null}

        {prev ? (
          <nav aria-label="Ders gezinme" className="mt-8">
            <Link
              href={lessonHref(prev.slug)}
              className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Önceki ders: {prev.title}
            </Link>
          </nav>
        ) : null}
      </article>

      <aside aria-label="Kurs içeriği" className="lg:sticky lg:top-24 lg:self-start">
        <ProgressBar
          completed={progress.completedCount}
          total={progress.total}
          percent={progress.percent}
        />
        <div className="mt-5">
          <LessonList
            courseSlug={course.slug}
            lessons={course.lessons}
            states={progress.states}
            currentLessonId={lesson.id}
          />
        </div>
      </aside>
    </div>
  );
}
