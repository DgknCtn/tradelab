import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLegalDoc, LEGAL_DOCS } from "@/content/legal";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/yasal/[slug]">): Promise<Metadata> {
  const doc = getLegalDoc((await params).slug);
  return doc ? { title: doc.title, description: doc.summary } : {};
}

export default async function LegalPage({ params }: PageProps<"/yasal/[slug]">) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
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
  );
}
