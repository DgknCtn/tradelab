import Link from "next/link";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import type { LessonRef, LessonState } from "@/lib/course/progress";
import { cn } from "@/lib/utils";

const STATE_LABEL: Record<LessonState, string> = {
  completed: "Tamamlandı",
  started: "Başlandı",
  not_started: "Başlanmadı",
};

export function LessonList({
  courseSlug,
  lessons,
  states,
  currentLessonId,
}: {
  courseSlug: string;
  lessons: LessonRef[];
  states: Map<string, LessonState>;
  currentLessonId?: string;
}) {
  return (
    <ol className="divide-border border-border divide-y border-y">
      {lessons.map((lesson, i) => {
        const state = states.get(lesson.id) ?? "not_started";
        const Icon =
          state === "completed" ? CheckCircle2 : state === "started" ? CircleDot : Circle;
        const current = lesson.id === currentLessonId;
        return (
          <li key={lesson.id}>
            <Link
              href={`/kurs/${courseSlug}/${lesson.slug}`}
              aria-current={current ? "page" : undefined}
              className={cn(
                "hover:bg-muted flex min-h-14 items-center gap-4 px-2 py-3 transition-colors",
                current && "bg-accent",
              )}
            >
              <span
                aria-hidden
                className="font-heading text-primary w-6 shrink-0 font-semibold tabular-nums"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1">{lesson.title}</span>
              <Icon
                aria-hidden
                className={cn(
                  "size-5 shrink-0",
                  state === "not_started" ? "text-input" : "text-primary",
                )}
              />
              <span className="sr-only">{STATE_LABEL[state]}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
