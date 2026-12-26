import Link from "next/link";
import { Check } from "lucide-react";
import type { LessonState } from "@/lib/course/progress";
import { lessonDuration } from "@/lib/course/progress";
import { filled } from "@/lib/placeholder";
import { cn } from "@/lib/utils";
import type { LessonContent } from "@/server/course/queries";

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
  detailed,
}: {
  courseSlug: string;
  lessons: LessonContent[];
  states: Map<string, LessonState>;
  currentLessonId?: string;
  /** Kurs ana sayfasında özet ve süre de gösterilir. */
  detailed?: boolean;
}) {
  return (
    <ol className="divide-border border-border divide-y border-y">
      {lessons.map((lesson, i) => {
        const state = states.get(lesson.id) ?? "not_started";
        const current = lesson.id === currentLessonId;
        const summary = detailed ? filled(lesson.summary) : null;
        const duration = lessonDuration(lesson);
        return (
          <li key={lesson.id}>
            <Link
              href={`/kurs/${courseSlug}/${lesson.slug}`}
              aria-current={current ? "page" : undefined}
              className={cn(
                "hover:bg-paper flex gap-4 px-2 transition-colors",
                detailed ? "py-5" : "min-h-14 items-center py-3 text-[0.9375rem]",
                current && "bg-accent hover:bg-accent font-medium",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums",
                  detailed ? "size-9" : "size-7 text-xs",
                  state === "completed"
                    ? "bg-primary border-primary text-primary-foreground"
                    : state === "started"
                      ? "border-primary text-primary border-2"
                      : "border-input text-muted-foreground",
                )}
              >
                {state === "completed" ? <Check className="size-4" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block", detailed && "pt-1 text-lg font-semibold")}>
                  {lesson.title}
                </span>
                {summary ? (
                  <span className="text-muted-foreground mt-1 block leading-relaxed">
                    {summary}
                  </span>
                ) : null}
                {detailed && duration ? (
                  <span className="text-muted-foreground mt-1.5 block text-sm">{duration}</span>
                ) : null}
              </span>
              <span className="sr-only">{STATE_LABEL[state]}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
