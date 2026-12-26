import { Suspense } from "react";
import Link from "next/link";
import { formatDateTime, Section, Table } from "@/components/admin/fields";
import { LaunchChecklist } from "@/components/admin/launch-checklist";
import { getLaunchChecklist } from "@/server/admin/launch-checklist";
import { fieldClass, selectClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { formatRate, parseDateRange } from "@/lib/admin/format";
import {
  getAttributionOptions,
  getFunnel,
  getSourceBreakdown,
  listPendingDeletionRequests,
} from "@/server/admin/queries";
import { requireAdmin } from "@/server/auth/guards";
import { PageSkeleton } from "@/components/ui/skeleton";

type Search = Promise<Record<string, string | string[] | undefined>>;
const str = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

export default function AdminDashboard({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="text-muted-foreground mt-1 text-xs">{hint}</p> : null}
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const range = parseDateRange(str(sp.bas), str(sp.bit));
  const source = str(sp.kaynak);
  const campaign = str(sp.kampanya);

  const [funnel, breakdown, options, checklist, deletions] = await Promise.all([
    getFunnel({ from: range.from, to: range.to, source, campaign }),
    getSourceBreakdown(range),
    getAttributionOptions(),
    getLaunchChecklist(),
    listPendingDeletionRequests(),
  ]);
  const c = funnel.counts;
  const r = funnel.rates;

  const steps = [
    { label: "Ana sayfayı ziyaret etti", value: c.visitors },
    { label: "Kayıt formuna başladı", value: c.form_started },
    { label: "Kayıt oldu", value: c.signups },
    { label: "E-postasını doğruladı", value: c.verified },
    { label: "Kursa başladı", value: c.course_started },
    { label: "Kursu tamamladı", value: c.course_completed },
    { label: "Mentorluk sayfasını gördü", value: c.mentorship_viewed },
    { label: "Ödemeye geçti", value: c.checkout_started },
    { label: "Satın aldı", value: c.customers },
  ];
  const top = Math.max(1, ...steps.map((s) => s.value));

  return (
    <div className="space-y-8">
      {deletions.length > 0 ? (
        <section
          aria-labelledby="silme-talepleri"
          className="border-pen/40 bg-card rounded-xl border p-5"
        >
          <h2 id="silme-talepleri" className="font-sans text-base font-semibold">
            Bekleyen hesap silme talepleri
          </h2>
          <ul className="mt-2 text-sm">
            {deletions.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4 py-1.5">
                <Link
                  href={`/admin/kullanicilar/${d.userId}`}
                  className="font-medium underline underline-offset-4"
                >
                  {d.email}
                </Link>
                <span className="text-muted-foreground">{formatDateTime(d.requestedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <LaunchChecklist items={checklist} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Satış hunisi</h1>
        <form className="flex flex-wrap items-end gap-3 text-sm" method="get">
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Başlangıç</span>
            <input
              type="date"
              name="bas"
              defaultValue={range.fromInput}
              className={`${fieldClass} h-11`}
            />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Bitiş</span>
            <input
              type="date"
              name="bit"
              defaultValue={range.toInput}
              className={`${fieldClass} h-11`}
            />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Kaynak</span>
            <select name="kaynak" defaultValue={source ?? ""} className={`${selectClass} h-11`}>
              <option value="">Tümü</option>
              {options.sources.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Kampanya</span>
            <select name="kampanya" defaultValue={campaign ?? ""} className={`${selectClass} h-11`}>
              <option value="">Tümü</option>
              {options.campaigns.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button type="submit" size="lg" className="h-11 px-4">
            Uygula
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat
          label="Kayıt dönüşümü"
          value={formatRate(r.landingConversion)}
          hint="kayıt / ziyaretçi"
        />
        <Stat
          label="Kurs aktivasyonu"
          value={formatRate(r.courseActivation)}
          hint="başlayan / kayıt"
        />
        <Stat
          label="Kurs tamamlama"
          value={formatRate(r.courseCompletion)}
          hint="tamamlayan / başlayan"
        />
        <Stat
          label="Ödeme dönüşümü"
          value={formatRate(r.checkoutConversion)}
          hint="satın alan / ödemeye geçen"
        />
        <Stat
          label="Kayıttan müşteriye"
          value={formatRate(r.leadToCustomer)}
          hint={`${funnel.cohort.converted}/${funnel.cohort.leads} (bu dönemin kayıtları)`}
        />
        <Stat
          label="İade oranı"
          value={formatRate(r.refundRate)}
          hint={`${c.refunds} iade / ${c.payments} ödeme`}
        />
      </div>

      <Section title="Huni adımları (tekil kişi)">
        <ol className="space-y-2">
          {steps.map((s) => (
            <li
              key={s.label}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-sm sm:grid-cols-[15rem_1fr_4rem]"
            >
              <span>{s.label}</span>
              <span
                className="bg-secondary order-last col-span-2 h-2.5 overflow-hidden rounded-full sm:order-none sm:col-span-1"
                aria-hidden
              >
                <span
                  className="bg-primary block h-full rounded-full"
                  style={{ width: `${(s.value / top) * 100}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">{s.value}</span>
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground mt-4 text-xs">
          Başarısız ödeme denemesi: {c.payments_failed} · İletişim izni geri çekme:{" "}
          {c.consent_withdrawn}. Ziyaretçi ve form başlangıcı anonim kimlikle, diğer adımlar hesapla
          sayılır.
        </p>
      </Section>

      <Section title="Kaynak ve kampanyaya göre kayıtlar">
        {breakdown.length === 0 ? (
          <p className="text-muted-foreground text-sm">Bu aralıkta kayıt yok.</p>
        ) : (
          <Table head={["Kaynak", "Kampanya / içerik", "Kayıt", "Müşteri", "Dönüşüm"]}>
            {breakdown.map((b) => (
              <tr key={`${b.source}-${b.campaign}`}>
                <td className="py-2 pr-4">{b.source}</td>
                <td className="py-2 pr-4">{b.campaign ?? "—"}</td>
                <td className="py-2 pr-4 tabular-nums">{b.signups}</td>
                <td className="py-2 pr-4 tabular-nums">{b.customers}</td>
                <td className="py-2 pr-4 tabular-nums">
                  {formatRate(b.signups ? b.customers / b.signups : null)}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </div>
  );
}
