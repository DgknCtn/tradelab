import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CompleteLessonButton } from "@/components/course/complete-lesson-button";
import { CourseCompleteCard } from "@/components/course/course-complete-card";
import { LessonBody } from "@/components/course/lesson-body";
import { LessonList } from "@/components/course/lesson-list";
import { LessonStartBeacon } from "@/components/course/lesson-start-beacon";
import { ProgressBar } from "@/components/course/progress-bar";
import { VideoPlayer } from "@/components/course/video-player";
import { Button } from "@/components/ui/button";
import { serverEnv } from "@/env";
import { neighbours } from "@/lib/course/progress";
import { loadCourseForUser } from "@/server/course/load";
import { resolveVideoEmbed } from "@/server/video/embed";

export default function LessonPage({ params }: PageProps<"/kurs/[courseSlug]/[lessonSlug]">) {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:py-12">
      <Suspense fallback={<p className="text-muted-foreground">Yükleniyor…</p>}>
        <Lesson params={params} />
      </Suspense>
    </div>
  );
}

async function Lesson({ params }: { params: Promise<{ courseSlug: string; lessonSlug: string }> }) {
  const { courseSlug, lessonSlug } = await params;
  const { course, progress } = await loadCourseForUser(courseSlug);
  const lesson = course.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) notFound();

  const { index, prev, next } = neighbours(course.lessons, lesson.id);
  const completed = progress.states.get(lesson.id) === "completed";
  const env = serverEnv();
  const video = resolveVideoEmbed(lesson.contentReference, {
    libraryId: env.BUNNY_STREAM_LIBRARY_ID,
    tokenKey: env.BUNNY_STREAM_TOKEN_KEY,
  });
  const lessonHref = (slug: string) => `/kurs/${course.slug}/${slug}`;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <LessonStartBeacon lessonId={lesson.id} />

      <article>
        <Link
          href={`/kurs/${course.slug}`}
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {course.title}
        </Link>
        <p className="text-primary mt-4 text-xs font-semibold tracking-[0.08em] uppercase">
          Ders {index + 1} / {course.lessons.length}
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{lesson.title}</h1>
        {lesson.summary ? (
          <p className="text-muted-foreground mt-3 text-lg leading-relaxed">{lesson.summary}</p>
        ) : null}

        {video ? (
          <div className="mt-8">
            <VideoPlayer embed={video} title={lesson.title} />
          </div>
        ) : null}

        {lesson.body ? (
          <div className="mt-6">
            <LessonBody markdown={lesson.body} />
          </div>
        ) : null}

        <div className="border-border mt-10 border-t pt-6">
          <CompleteLessonButton lessonId={lesson.id} completed={completed} />
        </div>

        {progress.isComplete ? (
          <div className="mt-8">
            <CourseCompleteCard />
          </div>
        ) : null}

        <nav aria-label="Ders gezinme" className="mt-8 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Button asChild variant="outline" size="xl">
              <Link href={lessonHref(prev.slug)}>
                <ArrowLeft aria-hidden />
                Önceki ders
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild variant={completed ? "default" : "outline"} size="xl">
              <Link href={lessonHref(next.slug)}>
                Sonraki ders
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          ) : null}
        </nav>
      </article>

      <aside aria-label="Kurs içeriği" className="lg:sticky lg:top-6 lg:self-start">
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
