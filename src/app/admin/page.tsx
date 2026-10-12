import { Suspense } from "react";
import { Section, Table } from "@/components/admin/fields";
import { fieldClass } from "@/components/marketing/form-parts";
import { Button } from "@/components/ui/button";
import { formatRate, parseDateRange } from "@/lib/admin/format";
import { getAttributionOptions, getFunnel, getSourceBreakdown } from "@/server/admin/queries";
import { requireAdmin } from "@/server/auth/guards";

type Search = Promise<Record<string, string | string[] | undefined>>;
const str = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

export default function AdminDashboard({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Yükleniyor…</p>}>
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

  const [funnel, breakdown, options] = await Promise.all([
    getFunnel({ from: range.from, to: range.to, source, campaign }),
    getSourceBreakdown(range),
    getAttributionOptions(),
  ]);
  const c = funnel.counts;
  const r = funnel.rates;

  const steps = [
    { label: "Landing ziyaretçisi (tekil)", value: c.visitors },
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">Satış hunisi</h1>
        <form className="flex flex-wrap items-end gap-3 text-sm" method="get">
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Başlangıç</span>
            <input
              type="date"
              name="bas"
              defaultValue={range.fromInput}
              className={`${fieldClass} h-10`}
            />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Bitiş</span>
            <input
              type="date"
              name="bit"
              defaultValue={range.toInput}
              className={`${fieldClass} h-10`}
            />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Kaynak</span>
            <select name="kaynak" defaultValue={source ?? ""} className={`${fieldClass} h-10`}>
              <option value="">Tümü</option>
              {options.sources.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground block text-xs">Kampanya</span>
            <select name="kampanya" defaultValue={campaign ?? ""} className={`${fieldClass} h-10`}>
              <option value="">Tümü</option>
              {options.campaigns.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button type="submit" size="lg">
            Uygula
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat
          label="Landing dönüşümü"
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
          label="Checkout dönüşümü"
          value={formatRate(r.checkoutConversion)}
          hint="satın alan / ödemeye geçen"
        />
        <Stat
          label="Lead → müşteri"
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
              className="grid grid-cols-[minmax(0,14rem)_1fr_3rem] items-center gap-3 text-sm"
            >
              <span>{s.label}</span>
              <span className="bg-secondary h-3 overflow-hidden rounded-full" aria-hidden>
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
