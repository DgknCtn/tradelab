import { describe, expect, it } from "vitest";
import { computeCourseProgress, neighbours, type LessonRef, lessonDuration } from "./progress";

const lessons: LessonRef[] = [3, 1, 2].map((p) => ({
  id: `l${p}`,
  slug: `ders-${p}`,
  title: `Ders ${p}`,
  position: p,
}));

describe("computeCourseProgress", () => {
  it("hiç ilerleme yoksa ilk derse yönlendirir", () => {
    const p = computeCourseProgress(lessons, []);
    expect(p).toMatchObject({
      completedCount: 0,
      percent: 0,
      isComplete: false,
      hasStarted: false,
    });
    expect(p.nextLesson?.id).toBe("l1");
  });

  it("sıradaki tamamlanmamış dersi bulur (başlanmış olsa da)", () => {
    const p = computeCourseProgress(lessons, [
      { lessonId: "l1", status: "completed" },
      { lessonId: "l2", status: "started" },
    ]);
    expect(p.completedCount).toBe(1);
    expect(p.percent).toBe(33);
    expect(p.nextLesson?.id).toBe("l2");
    expect(p.states.get("l3")).toBe("not_started");
  });

  it("atlanmış ders varsa önce ona döner", () => {
    const p = computeCourseProgress(lessons, [
      { lessonId: "l1", status: "completed" },
      { lessonId: "l3", status: "completed" },
    ]);
    expect(p.nextLesson?.id).toBe("l2");
  });

  it("tüm dersler bitince tamamlandı sayılır", () => {
    const rows = lessons.map((l) => ({ lessonId: l.id, status: "completed" as const }));
    expect(computeCourseProgress(lessons, rows)).toMatchObject({
      isComplete: true,
      percent: 100,
      nextLesson: null,
    });
  });

  it("yayından kalkmış derslerin kayıtlarını saymaz", () => {
    const p = computeCourseProgress(lessons, [{ lessonId: "eski", status: "completed" }]);
    expect(p.completedCount).toBe(0);
  });

  it("boş kurs tamamlanmış sayılmaz", () => {
    expect(computeCourseProgress([], []).isComplete).toBe(false);
  });
});

describe("neighbours", () => {
  it("sıralı önceki/sonraki dersi verir", () => {
    expect(neighbours(lessons, "l2")).toMatchObject({
      index: 1,
      prev: { id: "l1" },
      next: { id: "l3" },
    });
    expect(neighbours(lessons, "l1").prev).toBeNull();
    expect(neighbours(lessons, "l3").next).toBeNull();
  });
});

describe("lessonDuration", () => {
  it("tanımlı süreyi okuma tahminine tercih eder", () => {
    expect(lessonDuration({ durationSeconds: 540, body: "a ".repeat(1000) })).toBe("9 dk");
    expect(lessonDuration({ durationSeconds: null, body: "a ".repeat(1000) })).toBe("5 dk okuma");
  });
  it("kısa metinde en az 1 dakika, metin yoksa boş döner", () => {
    expect(lessonDuration({ durationSeconds: null, body: "kısa" })).toBe("1 dk okuma");
    expect(lessonDuration({ durationSeconds: null, body: "  " })).toBeNull();
  });
});
