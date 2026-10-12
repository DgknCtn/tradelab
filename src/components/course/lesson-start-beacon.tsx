"use client";

import { useEffect, useRef } from "react";
import { startLesson } from "@/server/course/actions";

/**
 * Ders gerçekten açıldığında "başlandı" kaydı yazar. Render sırasında değil
 * burada yapılır; böylece bağlantı prefetch'i ilerleme üretmez.
 */
export function LessonStartBeacon({ lessonId }: { lessonId: string }) {
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (sent.current === lessonId) return;
    sent.current = lessonId;
    startLesson(lessonId).catch(() => {});
  }, [lessonId]);
  return null;
}
