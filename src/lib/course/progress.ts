/** Kurs ilerlemesi: saf fonksiyonlar (DB'den bağımsız, test edilebilir). */

export type LessonRef = { id: string; slug: string; title: string; position: number };
export type ProgressRow = { lessonId: string; status: "started" | "completed" };
export type LessonState = "not_started" | "started" | "completed";

export type CourseProgress = {
  total: number;
  completedCount: number;
  percent: number;
  isComplete: boolean;
  /** "Kaldığın yerden devam": sıradaki tamamlanmamış ders (yoksa null). */
  nextLesson: LessonRef | null;
  hasStarted: boolean;
  states: Map<string, LessonState>;
};

export function computeCourseProgress(lessons: LessonRef[], rows: ProgressRow[]): CourseProgress {
  const sorted = [...lessons].sort((a, b) => a.position - b.position);
  const byLesson = new Map(rows.map((r) => [r.lessonId, r.status]));
  const states = new Map<string, LessonState>();
  for (const l of sorted) states.set(l.id, byLesson.get(l.id) ?? "not_started");

  const completedCount = sorted.filter((l) => states.get(l.id) === "completed").length;
  const total = sorted.length;
  return {
    total,
    completedCount,
    percent: total === 0 ? 0 : Math.round((completedCount / total) * 100),
    isComplete: total > 0 && completedCount === total,
    nextLesson: sorted.find((l) => states.get(l.id) !== "completed") ?? null,
    hasStarted: sorted.some((l) => states.get(l.id) !== "not_started"),
    states,
  };
}

export function neighbours(lessons: LessonRef[], lessonId: string) {
  const sorted = [...lessons].sort((a, b) => a.position - b.position);
  const i = sorted.findIndex((l) => l.id === lessonId);
  return {
    index: i,
    prev: i > 0 ? sorted[i - 1] : null,
    next: i >= 0 && i < sorted.length - 1 ? sorted[i + 1] : null,
  };
}

/** Videosuz derslerde okuma süresi tahmini (Türkçe metin için ~200 kelime/dk), en az 1. */
export function readingMinutes(body: string | null | undefined): number | null {
  const words = body?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  return words === 0 ? null : Math.max(1, Math.round(words / 200));
}

/** Ders listesinde gösterilen süre: tanımlı video süresi, yoksa okuma tahmini. */
export function lessonDuration(l: {
  durationSeconds: number | null;
  body: string | null;
}): string | null {
  if (l.durationSeconds) return `${Math.max(1, Math.round(l.durationSeconds / 60))} dk`;
  const minutes = readingMinutes(l.body);
  return minutes ? `${minutes} dk okuma` : null;
}
