import Link from "next/link";
import { Check, CircleAlert, CircleDashed } from "lucide-react";
import type { LaunchItem } from "@/server/admin/launch-checklist";

/** Tamamlananlar kapalı özetlenir; yalnız yapılacaklar öne çıkar. Hepsi bittiğinde bölüm kaybolur. */
export function LaunchChecklist({ items }: { items: LaunchItem[] }) {
  const missing = items.filter((i) => !i.done);
  if (missing.length === 0) return null;
  const blocking = missing.filter((i) => i.required).length;

  return (
    <details className="border-border bg-card rounded-xl border" open={blocking > 0}>
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-3 font-semibold">
        <span>Yayın kontrol listesi</span>
        <span className="text-muted-foreground text-sm font-normal tabular-nums">
          {items.length - missing.length}/{items.length} tamam
          {blocking > 0 ? `, ${blocking} zorunlu eksik` : ""}
        </span>
      </summary>
      <ul className="border-border grid gap-x-10 border-t px-5 py-2 lg:grid-cols-2">
        {[...missing.sort((a, b) => Number(b.required) - Number(a.required))].map((i) => (
          <li key={i.label} className="flex gap-3 py-3 text-sm">
            {i.required ? (
              <CircleAlert aria-hidden className="text-pen mt-0.5 size-4 shrink-0" />
            ) : (
              <CircleDashed aria-hidden className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            )}
            <span>
              <span className="font-medium">
                {i.href ? (
                  <Link href={i.href} className="underline underline-offset-4">
                    {i.label}
                  </Link>
                ) : (
                  i.label
                )}
                {i.required ? null : (
                  <span className="text-muted-foreground font-normal"> (önerilir)</span>
                )}
              </span>
              <span className="text-muted-foreground mt-0.5 block leading-relaxed">{i.fix}</span>
            </span>
          </li>
        ))}
      </ul>
      {missing.length < items.length ? (
        <p className="border-border text-muted-foreground flex items-start gap-2 border-t px-5 py-3 text-sm">
          <Check aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
          {items
            .filter((i) => i.done)
            .map((i) => i.label)
            .join(", ")}
        </p>
      ) : null}
    </details>
  );
}
