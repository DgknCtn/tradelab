import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/marketing/lead-form";
import { PageViewBeacon } from "@/components/marketing/page-view-beacon";
import { approach, curriculum, faq, founder, hero, mentorshipTeaser } from "@/content/landing";

function Section({
  id,
  title,
  description,
  className,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className={className}>
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:py-20">
        <h2 id={`${id}-baslik`} className="text-2xl font-semibold sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">{description}</p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <>
      <PageViewBeacon event="landing_page_view" />

      {/* Hero */}
      <section aria-labelledby="hero-baslik">
        <div className="mx-auto w-full max-w-5xl px-5 pt-10 pb-14 sm:pt-20 sm:pb-20">
          <p className="text-primary text-xs font-semibold tracking-[0.08em] uppercase">
            {hero.eyebrow}
          </p>
          <h1
            id="hero-baslik"
            className="mt-4 max-w-3xl text-[2.125rem] leading-[1.12] font-semibold tracking-tight sm:text-5xl"
          >
            {hero.title}
          </h1>
          <p className="text-muted-foreground mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
            {hero.description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl">
              <a href="#kayit">{hero.primaryCta}</a>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/mentorluk">{hero.secondaryCta}</Link>
            </Button>
          </div>
          <ul className="text-muted-foreground mt-8 flex flex-col gap-2 text-sm sm:flex-row sm:gap-6">
            {hero.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check aria-hidden className="text-primary size-4" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section
        id="mufredat"
        title={curriculum.title}
        description={curriculum.description}
        className="border-border border-t"
      >
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {curriculum.lessons.map((lesson, i) => (
            <li key={lesson.title} className="border-input flex gap-4 border-b border-dashed py-5">
              <span
                aria-hidden
                className="font-heading text-primary text-lg font-semibold tabular-nums"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold">{lesson.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                  {lesson.outcome}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="yaklasim"
        title={approach.title}
        description={approach.description}
        className="bg-paper"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {approach.principles.map((p) => (
            <article key={p.title} className="border-border bg-card rounded-xl border p-6">
              <h3 className="text-lg font-semibold">{p.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{p.body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="egitmen" title={founder.title}>
        <div className="max-w-2xl">
          <p className="text-lg font-semibold">{founder.name}</p>
          <p className="text-muted-foreground text-sm">{founder.role}</p>
          <div className="mt-4 space-y-3 leading-relaxed">
            {founder.bio.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </Section>

      <section id="kayit" aria-labelledby="kayit-baslik" className="bg-paper scroll-mt-4">
        <div className="mx-auto grid w-full max-w-5xl gap-10 px-5 py-14 sm:py-20 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 id="kayit-baslik" className="text-2xl font-semibold sm:text-3xl">
              Ücretsiz mini kursa katıl
            </h2>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              E-posta adresini yaz, giriş bağlantını gönderelim. Şifre oluşturman gerekmez;
              bağlantıya dokunduğunda kursa erişirsin.
            </p>
          </div>
          <div className="border-border bg-card rounded-xl border p-5 sm:p-7">
            <LeadForm submitLabel={hero.primaryCta} />
          </div>
        </div>
      </section>

      <Section
        id="mentorluk"
        title={mentorshipTeaser.title}
        description={mentorshipTeaser.description}
      >
        <ul className="space-y-3">
          {mentorshipTeaser.points.map((p) => (
            <li key={p} className="flex gap-3">
              <Check aria-hidden className="text-primary mt-0.5 size-5 shrink-0" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <Button asChild size="xl" variant="outline" className="mt-8">
          <Link href="/mentorluk">{mentorshipTeaser.cta}</Link>
        </Button>
      </Section>

      <Section id="sss" title="Sık sorulan sorular" className="border-border border-t">
        <div className="divide-border border-border max-w-3xl divide-y border-y">
          {faq.map((item) => (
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
      </Section>
    </>
  );
}
