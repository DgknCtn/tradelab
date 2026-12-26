import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Check, X } from "lucide-react";
import { FaqList } from "@/components/marketing/faq-list";
import { PageViewBeacon } from "@/components/marketing/page-view-beacon";
import { RiskNotice } from "@/components/marketing/risk-notice";
import { StickyCta } from "@/components/marketing/sticky-cta";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { mentorshipContent as c } from "@/content/mentorship";
import { filled, isPlaceholder } from "@/lib/placeholder";
import { getActiveEnrollment } from "@/server/account/queries";
import { getCurrentUser } from "@/server/auth/guards";
import { formatPrice, getPublishedProgram } from "@/server/mentorship/queries";

export const metadata: Metadata = {
  title: "Birebir Mentorluk",
  description:
    "Birebir mentorluk programının kapsamı, süresi, fiyatı, iade koşulları ve kimler için uygun olduğu.",
  alternates: { canonical: "/mentorluk" },
};

/** Henüz karar verilmemiş ([köşeli parantezli]) maddeler ziyaretçiye gösterilmez. */
const ready = (items: string[]) => items.filter((i) => !isPlaceholder(i));

function List({ items, negative }: { items: string[]; negative?: boolean }) {
  const Icon = negative ? X : Check;
  return (
    <ul className="space-y-3">
      {ready(items).map((item) => (
        <li key={item} className="flex gap-3">
          <Icon
            aria-hidden
            className={`mt-0.5 size-5 shrink-0 ${negative ? "text-pen" : "text-primary"}`}
          />
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className="border-border border-t py-12">
      <h2 id={`${id}-baslik`} className="text-2xl font-semibold sm:text-3xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function MentorshipPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-20">
      <PageViewBeacon event="mentorship_page_viewed" />
      <Suspense fallback={<PageSkeleton />}>
        <MentorshipContent />
      </Suspense>
    </div>
  );
}

async function MentorshipContent() {
  await connection(); // fiyat istek zamanında okunur (derlemede veritabanı yok)
  const [program, user] = await Promise.all([getPublishedProgram(), getCurrentUser()]);
  const contactFaq = c.faq.filter((f) => !isPlaceholder(f.a));

  if (!program) {
    return (
      <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <p className="text-primary text-sm font-semibold">Birebir mentorluk</p>
          <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            Program detayları hazırlanıyor
          </h1>
          <p className="text-muted-foreground mt-6 max-w-xl text-lg leading-relaxed">
            Programın kapsamı, süresi, fiyatı ve iade koşulları bu sayfada açıkça yayınlanacak. O
            zamana kadar ücretsiz mini kursla eğitim yaklaşımını tanıyabilirsin.
          </p>
          <Button asChild size="xl" className="mt-8">
            <Link href="/#kayit">Ücretsiz Mini Kursa Katıl</Link>
          </Button>
        </div>
        <div className="border-border bg-paper rounded-xl border p-6 lg:self-start">
          <h2 className="text-xl font-semibold">Programda hedeflenenler</h2>
          <div className="mt-5">
            <List items={c.outcomes} />
          </div>
        </div>
      </div>
    );
  }

  const enrollment = user ? await getActiveEnrollment(user.id, program.id) : null;
  const price = formatPrice(program.price, program.currency);
  const cta = enrollment
    ? enrollment.enrollmentStatus === "active"
      ? { href: "/mentorluk/baslangic", label: "Başlangıç formunu doldur" }
      : { href: "/hesabim", label: "Kaydını görüntüle" }
    : { href: `/checkout/${program.slug}`, label: "Programa Katıl" };
  const weeks = program.durationWeeks ? `${program.durationWeeks} hafta` : null;
  const format = c.format
    .map((f) => ({
      ...f,
      value: f.value.includes("{weeks}") ? weeks : filled(f.value),
    }))
    .filter((f) => f.value !== null);
  const refund = filled(c.refundSummary);

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <header className="lg:col-start-1">
        <p className="text-primary text-sm font-semibold">Birebir mentorluk</p>
        <h1 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">
          {program.title}
        </h1>
        <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed">{c.goal}</p>
        {filled(program.description) ? (
          <p className="mt-4 max-w-2xl leading-relaxed">{program.description}</p>
        ) : null}
      </header>

      <aside
        aria-label="Fiyat ve kayıt"
        className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
      >
        <div
          id="kayit-karti"
          className="bg-ink text-ink-foreground rounded-xl p-6 shadow-[0_24px_48px_-28px_rgb(22_53_43/0.6)]"
        >
          {enrollment ? (
            <>
              <p className="font-heading text-2xl font-semibold">Bu programa kayıtlısın</p>
              <p className="text-ink-muted mt-2 text-sm leading-relaxed">
                {enrollment.enrollmentStatus === "active"
                  ? "Başlamak için kısa başlangıç formunu doldurman yeterli."
                  : "Sipariş ve program bilgilerin hesabında."}
              </p>
            </>
          ) : (
            <>
              <p className="font-heading text-4xl font-semibold tabular-nums">{price}</p>
              <p className="text-ink-muted mt-1 text-sm">
                {["KDV dahil", "tek seferlik ödeme"].join(", ")}
              </p>
            </>
          )}
          <Button asChild size="xl" variant="inverse" className="mt-6 w-full">
            <Link href={cta.href}>{cta.label}</Link>
          </Button>
          <dl className="border-ink-border mt-6 space-y-2.5 border-t pt-5 text-sm">
            {format.slice(0, 4).map((f) => (
              <div key={f.label} className="flex justify-between gap-4">
                <dt className="text-ink-muted">{f.label}</dt>
                <dd className="text-right">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-ink-muted mt-5 text-xs leading-relaxed">
            Ödeme iyzico güvenli sayfasında alınır.{" "}
            <Link href="/yasal/iade" className="underline underline-offset-2">
              İptal ve iade koşulları
            </Link>
          </p>
        </div>
      </aside>

      <div className="lg:col-start-1">
        <Block id="ciktilar" title="Program sonunda hedeflenenler">
          <List items={c.outcomes} />
        </Block>

        <Block id="kimler" title="Sana uygun mu?">
          <div className="grid gap-10 sm:grid-cols-2">
            <div>
              <h3 className="mb-4 font-sans font-semibold">Uygun</h3>
              <List items={c.suitableFor} />
            </div>
            <div>
              <h3 className="mb-4 font-sans font-semibold">Uygun değil</h3>
              <List items={c.notSuitableFor} negative />
            </div>
          </div>
          <h3 className="mt-10 mb-4 font-sans font-semibold">Ön koşullar</h3>
          <List items={c.prerequisites} />
        </Block>

        <Block id="isleyis" title="Program nasıl işliyor?">
          <dl className="divide-border border-border divide-y border-y">
            {format.map((f) => (
              <div key={f.label} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
                <dt className="text-muted-foreground">{f.label}</dt>
                <dd className="font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground mt-5 leading-relaxed">{c.supportLimits}</p>
        </Block>

        <Block id="odeme" title="Fiyat, ödeme ve iade">
          <p className="leading-relaxed">
            Program ücreti <strong>{price}</strong>. {c.paymentTerms}
          </p>
          {refund ? <p className="mt-3 leading-relaxed">{refund}</p> : null}
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <Link href="/yasal/iade" className="underline underline-offset-4">
                İptal ve İade Koşulları
              </Link>
            </li>
            <li>
              <Link href="/yasal/mesafeli-satis" className="underline underline-offset-4">
                Mesafeli Satış Sözleşmesi
              </Link>
            </li>
          </ul>
        </Block>

        <Block id="mentorluk-sss" title="Sık sorulan sorular">
          <FaqList items={contactFaq} />
        </Block>

        <div className="border-pen bg-paper border-l-2 px-5 py-4 text-sm leading-relaxed">
          <RiskNotice />
        </div>
      </div>

      <StickyCta
        href={cta.href}
        label={cta.label}
        note={enrollment ? undefined : price}
        hideNear={["kayit-karti"]}
      />
    </div>
  );
}
