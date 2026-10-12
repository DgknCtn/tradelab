"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeLesson } from "@/server/course/actions";

export function CompleteLessonButton({
  lessonId,
  completed,
}: {
  lessonId: string;
  completed: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (completed) {
    return (
      <p className="text-primary inline-flex min-h-12 items-center gap-2 font-medium">
        <Check aria-hidden className="size-5" />
        Bu dersi tamamladın
      </p>
    );
  }

  return (
    <div>
      <Button
        size="xl"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const result = await completeLesson(lessonId);
            if (!result.ok) setError(result.error);
          })
        }
      >
        <Check aria-hidden />
        {pending ? "Kaydediliyor…" : "Dersi tamamladım"}
      </Button>
      <div aria-live="polite">
        {error ? <p className="text-destructive mt-2 text-sm font-medium">{error}</p> : null}
      </div>
    </div>
  );
}
