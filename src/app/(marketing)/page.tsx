import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { FaqList } from "@/components/marketing/faq-list";
import { LeadForm } from "@/components/marketing/lead-form";
import { PageViewBeacon } from "@/components/marketing/page-view-beacon";
import { PlanSheet } from "@/components/marketing/plan-sheet";
import { StickyCta } from "@/components/marketing/sticky-cta";
import { Button } from "@/components/ui/button";
import {
  approach,
  curriculum,
  faq,
  founder,
  hero,
  mentorshipTeaser,
  signup,
} from "@/content/landing";
import { filled } from "@/lib/placeholder";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Başlık solda sabit, içerik sağda akan iki sütunlu bölüm (mobilde alt alta). */
function SplitSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className="border-border border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:py-24 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id={`${id}-baslik`} className="text-3xl font-semibold sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground mt-4 max-w-md leading-relaxed">{description}</p>
          ) : null}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

function Founder() {
  // Kurucu bilgisi girilene dek bölüm hiç gösterilmez (yönetim > yayın kontrol listesi uyarır).
  const name = filled(founder.name);
  const bio = founder.bio.map(filled).filter((p) => p !== null);
  if (!name || bio.length === 0) return null;
  const role = filled(founder.role);
  return (
    <SplitSection id="egitmen" title={founder.title}>
      <p className="font-heading text-2xl font-semibold">{name}</p>
      {role ? <p className="text-muted-foreground mt-1">{role}</p> : null}
      <div className="mt-5 max-w-prose space-y-4 text-lg leading-relaxed">
        {bio.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
    </SplitSection>
  );
}

export default function LandingPage() {
  return (
    <>
      <PageViewBeacon event="landing_page_view" />

      <section aria-labelledby="hero-baslik" className="overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="animate-rise">
            <p className="text-primary text-sm font-semibold">{hero.eyebrow}</p>
            <h1
              id="hero-baslik"
              className="mt-4 text-[2.75rem] leading-[1.04] font-semibold tracking-tight sm:text-6xl lg:text-[4.25rem]"
            >
              {hero.title}
            </h1>
            <p className="text-muted-foreground mt-6 max-w-xl text-lg leading-relaxed">
              {hero.description}
            </p>
            <div id="hero-cta" className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="xl">
                <a href="#kayit">{hero.primaryCta}</a>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link href="/mentorluk">{hero.secondaryCta}</Link>
              </Button>
            </div>
            <ul className="text-muted-foreground mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {hero.facts.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check aria-hidden className="text-primary size-4" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="animate-rise [animation-delay:120ms]">
            <PlanSheet />
          </div>
        </div>
      </section>

      <SplitSection id="mufredat" title={curriculum.title} description={curriculum.description}>
        <ol className="divide-border border-border divide-y border-y">
          {curriculum.lessons.map((lesson, i) => (
            <li
              key={lesson.title}
              className="grid grid-cols-[3rem_1fr] gap-x-4 py-6 sm:grid-cols-[4.5rem_1fr]"
            >
              <span
                aria-hidden
                className="font-heading text-primary text-4xl leading-none font-medium tabular-nums sm:text-5xl"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-lg font-semibold">{lesson.title}</h3>
                <p className="text-muted-foreground mt-1.5 leading-relaxed">{lesson.outcome}</p>
              </div>
            </li>
          ))}
        </ol>
      </SplitSection>

      <section
        id="yaklasim"
        aria-labelledby="yaklasim-baslik"
        className="bg-ink text-ink-foreground"
      >
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-24">
          <h2 id="yaklasim-baslik" className="max-w-2xl text-3xl font-semibold sm:text-4xl">
            {approach.title}
          </h2>
          <p className="text-ink-muted mt-4 max-w-xl leading-relaxed">{approach.description}</p>
          <ul className="border-ink-border mt-12 border-t">
            {approach.principles.map((p) => (
              <li
                key={p.title}
                className="border-ink-border grid gap-3 border-b py-8 md:grid-cols-[5fr_7fr] md:gap-16"
              >
                <h3 className="text-2xl font-semibold sm:text-[1.75rem]">{p.title}</h3>
                <p className="text-ink-muted max-w-prose text-lg leading-relaxed">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Founder />

      <section id="kayit" aria-labelledby="kayit-baslik" className="bg-paper">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 id="kayit-baslik" className="text-3xl font-semibold sm:text-4xl">
              {signup.title}
            </h2>
            <p className="text-muted-foreground mt-4 leading-relaxed">{signup.description}</p>
            <ol className="mt-8 hidden space-y-6 sm:block">
              {signup.steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span
                    aria-hidden
                    className="border-primary text-primary flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="border-border bg-card rounded-xl border p-5 shadow-[0_24px_48px_-32px_rgb(22_53_43/0.35)] sm:p-8 lg:self-start">
            <LeadForm submitLabel={hero.primaryCta} />
          </div>
        </div>
      </section>

      <section id="mentorluk" aria-labelledby="mentorluk-baslik">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:py-24 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-16">
          <div>
            <h2 id="mentorluk-baslik" className="max-w-2xl text-3xl font-semibold sm:text-4xl">
              {mentorshipTeaser.title}
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-lg leading-relaxed">
              {mentorshipTeaser.description}
            </p>
          </div>
          <div>
            <ul className="space-y-3">
              {mentorshipTeaser.points.map((p) => (
                <li key={p} className="flex gap-3">
                  <Check aria-hidden className="text-primary mt-0.5 size-5 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="xl" variant="outline" className="mt-7">
              <Link href="/mentorluk">
                {mentorshipTeaser.cta}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SplitSection id="sss" title="Sık sorulan sorular">
        <FaqList items={faq} />
      </SplitSection>

      <StickyCta href="#kayit" label={hero.primaryCta} hideNear={["hero-cta", "kayit"]} />
    </>
  );
}
