import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, formatDateTime, Section, Table } from "@/components/admin/fields";
import { selectClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { ENROLLMENT_LABELS, ORDER_STATUS_LABELS } from "@/lib/admin/labels";
import { listOrders, ORDER_PAGE_SIZE } from "@/server/admin/queries";
import { requireAdmin } from "@/server/auth/guards";
import { formatPrice } from "@/server/mentorship/queries";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Siparişler" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const str = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

export default function OrdersPage({ searchParams }: PageProps<"/admin/siparisler">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = str(sp.durum);
  const page = Math.max(1, Number(str(sp.sayfa)) || 1);
  const rows = await listOrders({ status, page });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Siparişler</h1>
        <form method="get" className="flex items-end gap-3 text-sm">
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Durum</span>
            <select name="durum" defaultValue={status ?? ""} className={`${selectClass} h-11`}>
              <option value="">Tümü</option>
              {Object.entries(ORDER_STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" size="lg" className="h-11 px-4">
            Filtrele
          </Button>
        </form>
      </div>
      <Section
        title="Son siparişler"
        actions={
          <span className="text-muted-foreground text-xs">İade, kullanıcı detayından yapılır.</span>
        }
      >
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">Sipariş yok.</p>
        ) : (
          <Table head={["Tarih", "Kullanıcı", "Program", "Tutar", "Sipariş", "Erişim"]}>
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="py-2 pr-4 whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
                <td className="py-2 pr-4">
                  <Link
                    href={`/admin/kullanicilar/${o.userId}`}
                    className="underline-offset-2 hover:underline"
                  >
                    {o.email}
                  </Link>
                </td>
                <td className="py-2 pr-4">{o.program}</td>
                <td className="py-2 pr-4 tabular-nums">{formatPrice(o.amount, o.currency)}</td>
                <td className="py-2 pr-4">
                  <Badge
                    tone={o.status === "paid" ? "ok" : o.status === "pending" ? "warn" : "bad"}
                  >
                    {ORDER_STATUS_LABELS[o.status]}
                  </Badge>
                </td>
                <td className="py-2 pr-4">
                  {o.enrollmentStatus ? ENROLLMENT_LABELS[o.enrollmentStatus] : "—"}
                </td>
              </tr>
            ))}
          </Table>
        )}
        <nav aria-label="Sayfalar" className="mt-4 flex gap-3 text-sm">
          {page > 1 ? (
            <Link
              className="underline"
              href={`/admin/siparisler?${new URLSearchParams({ ...(status ? { durum: status } : {}), sayfa: String(page - 1) })}`}
            >
              ← Önceki
            </Link>
          ) : null}
          {rows.length === ORDER_PAGE_SIZE ? (
            <Link
              className="underline"
              href={`/admin/siparisler?${new URLSearchParams({ ...(status ? { durum: status } : {}), sayfa: String(page + 1) })}`}
            >
              Sonraki →
            </Link>
          ) : null}
        </nav>
      </Section>
    </div>
  );
}
