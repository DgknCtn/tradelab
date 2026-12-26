"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeLesson } from "@/server/course/actions";

/** Dersi tamamlar ve varsa sıradaki derse geçer; tamamlanmış derste yalnız ilerleme bağlantısı kalır. */
export function CompleteLessonButton({
  lessonId,
  completed,
  nextHref,
}: {
  lessonId: string;
  completed: boolean;
  nextHref: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (completed) {
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="text-primary inline-flex min-h-12 items-center gap-2 font-medium">
          <Check aria-hidden className="size-5" />
          Bu dersi tamamladın
        </p>
        {nextHref ? (
          <Button asChild size="xl">
            <Link href={nextHref}>
              Sonraki ders
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <Button
        size="xl"
        disabled={pending}
        className="w-full sm:w-auto"
        onClick={() =>
          startTransition(async () => {
            setError(null);
            try {
              const result = await completeLesson(lessonId);
              if (!result.ok) setError(result.error);
              // Kurs bittiyse sayfada kalınır: kurs sonu kartı görünür.
              else if (nextHref && !result.courseCompleted) router.push(nextHref);
            } catch {
              setError("Kaydedilemedi. Bağlantını kontrol edip tekrar dene.");
            }
          })
        }
      >
        <Check aria-hidden />
        {pending ? "Kaydediliyor…" : nextHref ? "Tamamla ve devam et" : "Dersi tamamla"}
      </Button>
      <div aria-live="polite">
        {error ? <p className="text-destructive mt-2 text-sm font-medium">{error}</p> : null}
      </div>
    </div>
  );
}
