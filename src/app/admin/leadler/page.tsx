import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, formatDateTime, Section, Table } from "@/components/admin/fields";
import { fieldClass, selectClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { getAttributionOptions, LEAD_PAGE_SIZE, listLeads } from "@/server/admin/queries";
import { requireAdmin } from "@/server/auth/guards";
import { MARKET_LABELS, STAGE_LABELS } from "@/lib/admin/labels";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Kullanıcılar" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const str = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

export default function LeadsPage({ searchParams }: PageProps<"/admin/leadler">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Leads searchParams={searchParams} />
    </Suspense>
  );
}

async function Leads({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = {
    q: str(sp.q)?.slice(0, 100),
    stage: str(sp.asama),
    source: str(sp.kaynak),
    campaign: str(sp.kampanya),
    page: Math.max(1, Number(str(sp.sayfa)) || 1),
  };
  const [{ rows, total }, options] = await Promise.all([
    listLeads(filter),
    getAttributionOptions(),
  ]);
  const pages = Math.max(1, Math.ceil(total / LEAD_PAGE_SIZE));
  const pageHref = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({
      q: filter.q,
      asama: filter.stage,
      kaynak: filter.source,
      kampanya: filter.campaign,
    })) {
      if (v) q.set(k, v);
    }
    q.set("sayfa", String(p));
    return `/admin/leadler?${q}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Kullanıcılar</h1>
      <form method="get" className="flex flex-wrap items-end gap-3 text-sm">
        <label className="min-w-56 flex-1 space-y-1">
          <span className="text-muted-foreground block text-xs">E-posta veya ad ara</span>
          <input name="q" defaultValue={filter.q} className={`${fieldClass} h-11`} />
        </label>
        <label className="space-y-1">
          <span className="text-muted-foreground block text-xs">Aşama</span>
          <select name="asama" defaultValue={filter.stage ?? ""} className={`${selectClass} h-11`}>
            <option value="">Tümü</option>
            {Object.entries(STAGE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-muted-foreground block text-xs">Kaynak</span>
          <select
            name="kaynak"
            defaultValue={filter.source ?? ""}
            className={`${selectClass} h-11`}
          >
            <option value="">Tümü</option>
            {options.sources.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-muted-foreground block text-xs">Kampanya</span>
          <select
            name="kampanya"
            defaultValue={filter.campaign ?? ""}
            className={`${selectClass} h-11`}
          >
            <option value="">Tümü</option>
            {options.campaigns.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <Button type="submit" size="lg" className="h-11 px-4">
          Filtrele
        </Button>
      </form>

      <Section title={`${total} kişi`}>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">Bu filtrelerle eşleşen kullanıcı yok.</p>
        ) : (
          <Table head={["E-posta", "Aşama", "Kaynak", "Kampanya", "Piyasa", "Kayıt"]}>
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="py-2 pr-4">
                  <Link
                    href={`/admin/kullanicilar/${u.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {u.email}
                  </Link>
                  {u.name ? (
                    <span className="text-muted-foreground block text-xs">{u.name}</span>
                  ) : null}
                  {u.role === "admin" ? <Badge>admin</Badge> : null}
                  {u.status !== "active" ? <Badge tone="bad">{u.status}</Badge> : null}
                </td>
                <td className="py-2 pr-4">
                  <Badge tone={u.stage === "customer" || u.stage === "onboarded" ? "ok" : "muted"}>
                    {STAGE_LABELS[u.stage] ?? u.stage}
                  </Badge>
                </td>
                <td className="py-2 pr-4">{u.source ?? "—"}</td>
                <td className="py-2 pr-4">{u.campaign ?? "—"}</td>
                <td className="py-2 pr-4">
                  {u.market ? (MARKET_LABELS[u.market] ?? u.market) : "—"}
                </td>
                <td className="py-2 pr-4 whitespace-nowrap">{formatDateTime(u.createdAt)}</td>
              </tr>
            ))}
          </Table>
        )}
        {pages > 1 ? (
          <nav aria-label="Sayfalar" className="mt-4 flex items-center gap-3 text-sm">
            {filter.page > 1 ? (
              <Link href={pageHref(filter.page - 1)} className="underline">
                ← Önceki
              </Link>
            ) : null}
            <span className="text-muted-foreground">
              Sayfa {filter.page} / {pages}
            </span>
            {filter.page < pages ? (
              <Link href={pageHref(filter.page + 1)} className="underline">
                Sonraki →
              </Link>
            ) : null}
          </nav>
        ) : null}
      </Section>
    </div>
  );
}
