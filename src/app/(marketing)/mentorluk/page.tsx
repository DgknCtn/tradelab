import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Check, X } from "lucide-react";
import { PageViewBeacon } from "@/components/marketing/page-view-beacon";
import { RiskNotice } from "@/components/marketing/risk-notice";
import { Button } from "@/components/ui/button";
import { mentorshipContent as c } from "@/content/mentorship";
import { formatPrice, getPublishedProgram } from "@/server/mentorship/queries";

export const metadata: Metadata = {
  title: "Birebir Mentorluk",
  description:
    "Birebir mentorluk programının kapsamı, süresi, fiyatı, iade koşulları ve kimler için uygun olduğu.",
};

function List({ items, negative }: { items: string[]; negative?: boolean }) {
  const Icon = negative ? X : Check;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon
            aria-hidden
            className={`mt-0.5 size-5 shrink-0 ${negative ? "text-muted-foreground" : "text-primary"}`}
          />
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-border border-t py-10">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function MentorshipPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <PageViewBeacon event="mentorship_page_viewed" />
      <Suspense fallback={<p className="text-muted-foreground">Yükleniyor…</p>}>
        <MentorshipContent />
      </Suspense>
    </div>
  );
}

async function MentorshipContent() {
  await connection(); // fiyat istek zamanında okunur (derlemede veritabanı yok)
  const program = await getPublishedProgram();

  if (!program) {
    return (
      <>
        <p className="text-primary text-xs font-semibold tracking-[0.08em] uppercase">
          Birebir mentorluk
        </p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Program detayları hazırlanıyor</h1>
        <p className="text-muted-foreground mt-5 leading-relaxed">
          Mentorluk programının kapsamı, süresi, fiyatı ve iade koşulları bu sayfada açıkça
          yayınlanacak. O zamana kadar ücretsiz mini kursla eğitim yaklaşımını tanıyabilirsin.
        </p>
        <Button asChild size="xl" className="mt-8">
          <Link href="/#kayit">Ücretsiz Mini Kursa Katıl</Link>
        </Button>
      </>
    );
  }

  const price = formatPrice(program.price, program.currency);
  const checkoutHref = `/checkout/${program.slug}`;
  const format = c.format.map((f) => ({
    ...f,
    value: f.value.replace("{weeks}", String(program.durationWeeks ?? "[?]")),
  }));

  return (
    <>
      <p className="text-primary text-xs font-semibold tracking-[0.08em] uppercase">
        Birebir mentorluk
      </p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{program.title}</h1>
      <p className="text-muted-foreground mt-5 text-lg leading-relaxed">{c.goal}</p>

      <div className="border-border bg-card mt-8 flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-3xl font-semibold tabular-nums">{price}</p>
          <p className="text-muted-foreground text-sm">
            Tek seferlik ödeme · {program.durationWeeks ?? "[?]"} hafta
          </p>
        </div>
        <Button asChild size="xl">
          <Link href={checkoutHref}>Programa Katıl</Link>
        </Button>
      </div>

      <Block id="ciktilar" title="Program sonunda hedeflenenler">
        <List items={c.outcomes} />
      </Block>

      <Block id="kimler" title="Kimler için uygun?">
        <List items={c.suitableFor} />
        <h3 className="mt-8 mb-4 font-sans text-base font-semibold">Kimler için uygun değil?</h3>
        <List items={c.notSuitableFor} negative />
      </Block>

      <Block id="onkosullar" title="Ön koşullar">
        <List items={c.prerequisites} />
      </Block>

      <Block id="isleyis" title="Program nasıl işliyor?">
        <dl className="divide-border border-border bg-card divide-y rounded-xl border">
          {format.map((f) => (
            <div key={f.label} className="grid gap-1 px-5 py-4 sm:grid-cols-[12rem_1fr]">
              <dt className="text-muted-foreground text-sm font-medium">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground mt-5 text-sm leading-relaxed">{c.supportLimits}</p>
      </Block>

      <Block id="odeme" title="Fiyat, ödeme ve iade">
        <p className="leading-relaxed">
          Program ücreti <strong>{price}</strong>. {c.paymentTerms}
        </p>
        <p className="mt-3 leading-relaxed">{c.refundSummary}</p>
        <p className="mt-3 text-sm">
          <Link href="/yasal/iade" className="underline underline-offset-2">
            İptal ve İade Koşulları
          </Link>{" "}
          ·{" "}
          <Link href="/yasal/mesafeli-satis" className="underline underline-offset-2">
            Mesafeli Satış Sözleşmesi
          </Link>
        </p>
      </Block>

      <Block id="mentorluk-sss" title="Sık sorulan sorular">
        <div className="divide-border border-border divide-y border-y">
          {c.faq.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="text-primary text-xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none"
                >
                  +
                </span>
              </summary>
              <p className="text-muted-foreground pb-5 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </Block>

      <div className="border-input bg-paper rounded-xl border p-5 text-sm leading-relaxed">
        <RiskNotice />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-semibold tabular-nums">{price}</p>
        <Button asChild size="xl">
          <Link href={checkoutHref}>Programa Katıl</Link>
        </Button>
      </div>
    </>
  );
}
