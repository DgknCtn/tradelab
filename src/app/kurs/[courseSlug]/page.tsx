import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { CourseCompleteCard } from "@/components/course/course-complete-card";
import { LessonList } from "@/components/course/lesson-list";
import { ProgressBar } from "@/components/course/progress-bar";
import { Button } from "@/components/ui/button";
import { filled } from "@/lib/placeholder";
import { loadCourseForUser } from "@/server/course/load";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function CourseOverviewPage({ params }: PageProps<"/kurs/[courseSlug]">) {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-16">
      <Suspense fallback={<PageSkeleton />}>
        <CourseOverview params={params} />
      </Suspense>
    </div>
  );
}

async function CourseOverview({ params }: { params: Promise<{ courseSlug: string }> }) {
  const { courseSlug } = await params;
  const { user, course, progress } = await loadCourseForUser(courseSlug);
  const next = progress.nextLesson;

  return (
    <>
      <p className="text-muted-foreground text-sm">
        {user.name ? `Merhaba ${user.name}` : "Hoş geldin"}
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{course.title}</h1>
      {filled(course.description) ? (
        <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-relaxed">
          {course.description}
        </p>
      ) : null}

      <div className="border-border bg-card mt-8 rounded-xl border p-5 sm:p-6">
        <ProgressBar
          completed={progress.completedCount}
          total={progress.total}
          percent={progress.percent}
        />
        {next ? (
          <Button asChild size="xl" className="mt-5 w-full sm:w-auto">
            <Link href={`/kurs/${course.slug}/${next.slug}`}>
              {progress.hasStarted ? "Kaldığın yerden devam et" : "İlk derse başla"}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        ) : null}
        {next && progress.hasStarted ? (
          <p className="text-muted-foreground mt-3 text-sm">Sıradaki: {next.title}</p>
        ) : null}
      </div>

      {progress.isComplete ? (
        <div className="mt-8">
          <CourseCompleteCard />
        </div>
      ) : null}

      <section aria-labelledby="dersler-baslik" className="mt-10">
        <h2 id="dersler-baslik" className="mb-4 text-2xl font-semibold">
          Dersler
        </h2>
        <LessonList
          courseSlug={course.slug}
          lessons={course.lessons}
          states={progress.states}
          detailed
        />
      </section>
    </>
  );
}
