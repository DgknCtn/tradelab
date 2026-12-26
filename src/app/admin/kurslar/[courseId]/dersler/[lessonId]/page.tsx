import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Section, StatusSelect, TextArea } from "@/components/admin/fields";
import { saveLesson } from "@/server/admin/content-actions";
import { requireAdmin } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Ders" };

const UUID = /^[0-9a-f-]{36}$/i;

export default function LessonEditPage({
  params,
}: PageProps<"/admin/kurslar/[courseId]/dersler/[lessonId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LessonEdit params={params} />
    </Suspense>
  );
}

async function LessonEdit({ params }: { params: Promise<{ courseId: string; lessonId: string }> }) {
  await requireAdmin();
  const { courseId, lessonId } = await params;
  if (!UUID.test(courseId)) notFound();
  const course = await db.query.courses.findFirst({
    where: eq(schema.courses.id, courseId),
    columns: { id: true, title: true },
  });
  if (!course) notFound();

  const isNew = lessonId === "yeni";
  if (!isNew && !UUID.test(lessonId)) notFound();
  const lesson = isNew
    ? null
    : await db.query.lessons.findFirst({
        where: and(eq(schema.lessons.id, lessonId), eq(schema.lessons.courseId, courseId)),
      });
  if (!isNew && !lesson) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/kurslar" className="text-muted-foreground hover:text-foreground text-sm">
          ← {course.title}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{isNew ? "Yeni ders" : lesson!.title}</h1>
      </div>
      <Section title="Ders içeriği">
        <ActionForm
          action={saveLesson.bind(null, course.id, lesson?.id ?? null)}
          submitLabel={isNew ? "Dersi ekle" : "Dersi kaydet"}
        >
          <Field label="Başlık" name="title" defaultValue={lesson?.title} />
          <Field
            label="Adres (slug)"
            name="slug"
            defaultValue={lesson?.slug}
            hint="Boş bırakırsan başlıktan üretilir. Yayındaki dersin adresini değiştirmek eski bağlantıları bozar."
          />
          <TextArea label="Kısa özet" name="summary" defaultValue={lesson?.summary} rows={2} />
          <Field
            label="Video"
            name="contentReference"
            defaultValue={lesson?.contentReference}
            hint="YouTube bağlantısını yapıştır (liste dışı video önerilir) veya bunny:VIDEO_GUID yaz. Boş bırakılabilir."
          />
          <Field
            label="Süre (dakika)"
            name="durationMinutes"
            type="number"
            defaultValue={lesson?.durationSeconds ? Math.round(lesson.durationSeconds / 60) : ""}
          />
          <TextArea
            label="Ders metni (markdown)"
            name="body"
            defaultValue={lesson?.body}
            rows={16}
            mono
            hint="## Başlık, **kalın**, - madde, 1. numaralı liste, > alıntı, [bağlantı](https://…)"
          />
          <StatusSelect defaultValue={lesson?.status ?? "draft"} />
        </ActionForm>
      </Section>
    </div>
  );
}
