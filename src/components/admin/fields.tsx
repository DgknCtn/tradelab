import type { ReactNode } from "react";
import { fieldClass, selectClass } from "@/components/marketing/form-parts";
import { cn } from "@/lib/utils";

/** Yönetim paneli form alanları (sunucu bileşeni; ActionForm içine çocuk olarak verilir). */

export function Field({
  label,
  name,
  defaultValue,
  hint,
  type = "text",
  className,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  hint?: ReactNode;
  type?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={`f-${name}`} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={`f-${name}`}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        className={fieldClass}
      />
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  );
}

export function TextArea({
  label,
  name,
  defaultValue,
  rows = 4,
  hint,
  mono,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
  hint?: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={`f-${name}`} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={`f-${name}`}
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        className={cn(fieldClass, "h-auto py-3", mono && "font-mono text-sm")}
      />
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  );
}

export const STATUS_LABELS = { draft: "Taslak", published: "Yayında", archived: "Arşiv" } as const;

export function StatusSelect({ defaultValue }: { defaultValue: keyof typeof STATUS_LABELS }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor="f-status" className="block text-sm font-medium">
        Durum
      </label>
      <select id="f-status" name="status" defaultValue={defaultValue} className={selectClass}>
        {Object.entries(STATUS_LABELS).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Badge({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "ok" | "warn" | "bad";
}) {
  const tones = {
    muted: "bg-secondary text-secondary-foreground",
    ok: "bg-accent text-accent-foreground",
    warn: "bg-amber-100 text-amber-900",
    bad: "bg-destructive/10 text-destructive",
  };
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  dateStyle: "short",
  timeStyle: "short",
});
export const formatDateTime = (d: Date | string | null | undefined) =>
  d ? dateFmt.format(new Date(d)) : "—";

export function Section({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="border-border bg-card rounded-xl border p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-base font-semibold">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-border text-muted-foreground border-b text-xs">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">{children}</tbody>
      </table>
    </div>
  );
}
