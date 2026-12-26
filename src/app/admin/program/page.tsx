import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { asc } from "drizzle-orm";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Section, StatusSelect, TextArea } from "@/components/admin/fields";
import { formatTryInput } from "@/lib/admin/format";
import { updateProgram } from "@/server/admin/content-actions";
import { requireAdmin } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Mentorluk programı" };

export default function ProgramAdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Programs />
    </Suspense>
  );
}

async function Programs() {
  await requireAdmin();
  const programs = await db.query.mentorshipPrograms.findMany({
    orderBy: asc(schema.mentorshipPrograms.createdAt),
  });

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold">Mentorluk programı</h1>
      {programs.map((p) => (
        <Section
          key={p.id}
          title={p.title}
          actions={
            <Link href="/mentorluk" target="_blank" className="text-sm underline">
              Satış sayfasını görüntüle
            </Link>
          }
        >
          <ActionForm action={updateProgram.bind(null, p.id)} submitLabel="Programı kaydet">
            <Field label="Program adı" name="title" defaultValue={p.title} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Fiyat (TL, KDV dahil)"
                name="price"
                defaultValue={formatTryInput(p.price)}
                hint="Ör. 7.500 veya 7500,50. Değişiklik mevcut siparişleri etkilemez."
              />
              <Field
                label="Süre (hafta)"
                name="durationWeeks"
                type="number"
                defaultValue={p.durationWeeks}
              />
            </div>
            <TextArea
              label="Kısa açıklama"
              name="description"
              defaultValue={p.description}
              rows={3}
            />
            <StatusSelect defaultValue={p.status} />
            <p className="text-muted-foreground text-xs">
              Satış sayfası yalnız &quot;Yayında&quot; ve fiyatı 0&apos;dan büyük programı gösterir.
              Kapsam, kimler için uygun olduğu ve SSS metinleri{" "}
              <code>src/content/mentorship.ts</code> dosyasında.
            </p>
          </ActionForm>
        </Section>
      ))}
    </div>
  );
}
