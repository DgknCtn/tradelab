import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/skeleton";
import { getLegalDoc, LEGAL_DOCS } from "@/content/legal";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/yasal/[slug]">): Promise<Metadata> {
  const doc = getLegalDoc((await params).slug);
  return doc ? { title: doc.title, description: doc.summary } : {};
}

export default function LegalPage({ params }: PageProps<"/yasal/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton className="mx-auto max-w-3xl px-5 py-16" />}>
      <LegalText params={params} />
    </Suspense>
  );
}

async function LegalText({ params }: Pick<PageProps<"/yasal/[slug]">, "params">) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-12 sm:py-16 lg:grid-cols-[15rem_minmax(0,44rem)] lg:gap-16">
      <nav
        aria-label="Yasal metinler"
        className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <ul className="border-border border-l text-sm">
          {LEGAL_DOCS.map((d) => (
            <li key={d.slug}>
              <Link
                href={`/yasal/${d.slug}`}
                aria-current={d.slug === doc.slug ? "page" : undefined}
                className="hover:text-foreground text-muted-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground -ml-px block border-l-2 border-transparent py-2 pl-4 aria-[current=page]:font-semibold"
              >
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article>
        <p className="border-input bg-paper rounded-[10px] border px-4 py-3 text-sm">
          Bu metin taslaktır ve yayından önce hukuki olarak gözden geçirilecektir.
        </p>
        <h1 className="mt-8 text-3xl font-semibold sm:text-4xl">{doc.title}</h1>
        <p className="text-muted-foreground mt-3">{doc.summary}</p>
        {doc.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            <div className="mt-3 space-y-3 leading-relaxed">
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}
