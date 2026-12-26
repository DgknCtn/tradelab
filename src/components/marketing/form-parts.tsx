import type { ReactNode } from "react";

export const fieldClass =
  "block h-12 w-full rounded-[10px] border border-input bg-card px-3.5 text-base text-foreground outline-none transition-colors hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export const selectClass = `${fieldClass} select-arrow`;

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-destructive text-sm font-medium">
      {children}
    </p>
  );
}

/** Form geneli hata mesajı; ekran okuyucuya duyurulur. */
export function FormMessage({ state }: { state: { status: string; message?: string } }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-[10px] border px-4 py-3 text-sm"
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

/** Bot tuzağı: görsel ve yardımcı teknolojilerden gizli. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="website">Web sitesi</label>
      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
