"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { setCommunication } from "@/server/account/actions";

export function CommunicationToggle({
  scope,
  enabled,
  label,
  description,
}: {
  scope: "marketing" | "reminders";
  enabled: boolean;
  label: string;
  description: string;
}) {
  const id = useId();
  const [value, setValue] = useOptimistic(enabled);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setFailed(false);
      setValue(!value);
      const ok = await setCommunication({ scope, enabled: !value }).then(
        (r) => r.ok,
        () => false,
      );
      if (!ok) setFailed(true);
    });
  }

  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p id={`${id}-l`} className="font-medium">
          {label}
        </p>
        <p id={`${id}-d`} className="text-muted-foreground mt-0.5 text-sm leading-relaxed">
          {description}
        </p>
        <p aria-live="polite" className="text-destructive text-sm font-medium empty:hidden">
          {failed ? "Kaydedilemedi, tekrar dene." : null}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-d`}
        disabled={pending}
        onClick={toggle}
        className="group focus-visible:ring-ring/50 -my-2 flex h-11 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3"
      >
        <span className="bg-muted-foreground/60 group-aria-checked:bg-primary flex h-7 w-12 items-center rounded-full p-1 transition-colors">
          <span className="size-5 rounded-full bg-white shadow-sm transition-transform group-aria-checked:translate-x-5" />
        </span>
      </button>
    </div>
  );
}
