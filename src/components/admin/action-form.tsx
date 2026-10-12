"use client";

import { useActionState, useRef, startTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/server/admin/content-actions";

type Props = {
  action: (prev: AdminFormState, fd: FormData) => Promise<AdminFormState>;
  children: ReactNode;
  submitLabel: string;
  variant?: "default" | "outline" | "destructive";
  className?: string;
};

/**
 * Yönetim formları. React 19'un form action sonrası otomatik sıfırlamasını
 * önlemek için gönderim onSubmit içinden yapılır: hata olursa uzun ders metni kaybolmaz.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  variant = "default",
  className,
}: Props) {
  const [state, dispatch, pending] = useActionState(action, { status: "idle" });
  const ref = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={ref}
      noValidate
      className={className ?? "space-y-4"}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => dispatch(fd));
      }}
    >
      {children}
      <div aria-live="polite" className="space-y-1 text-sm">
        {state.message ? (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error" ? "text-destructive font-medium" : "text-primary font-medium"
            }
          >
            {state.message}
          </p>
        ) : null}
        {state.fieldErrors
          ? Object.entries(state.fieldErrors).map(([k, v]) => (
              <p key={k} className="text-destructive">
                <span className="font-mono text-xs">{k}</span>: {v}
              </p>
            ))
          : null}
      </div>
      <Button type="submit" size="lg" variant={variant} disabled={pending}>
        {pending ? "Kaydediliyor…" : submitLabel}
      </Button>
    </form>
  );
}
