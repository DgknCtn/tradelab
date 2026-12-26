import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import {
  Badge,
  Field,
  Section,
  STATUS_LABELS,
  StatusSelect,
  TextArea,
} from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { moveLesson, updateCourse } from "@/server/admin/content-actions";
import { listCoursesWithLessons } from "@/server/admin/queries";
import { requireAdmin } from "@/server/auth/guards";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Kurslar" };

export default function CoursesAdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Courses />
    </Suspense>
  );
}

async function Courses() {
  await requireAdmin();
  const courses = await listCoursesWithLessons();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Kurslar</h1>
      {courses.map((course) => (
        <div key={course.id} className="space-y-6">
          <Section
            title={`Kurs bilgileri · sürüm ${course.version}`}
            actions={
              course.status === "published" ? (
                <Link href={`/kurs/${course.slug}`} className="text-sm underline" target="_blank">
                  Kursu görüntüle
                </Link>
              ) : null
            }
          >
            <ActionForm action={updateCourse.bind(null, course.id)} submitLabel="Kursu kaydet">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Başlık" name="title" defaultValue={course.title} />
                <Field
                  label="Adres (slug)"
                  name="slug"
                  defaultValue={course.slug}
                  hint="Değiştirirsen eski kurs bağlantıları çalışmaz."
                />
              </div>
              <TextArea
                label="Açıklama"
                name="description"
                defaultValue={course.description}
                rows={3}
              />
              <StatusSelect defaultValue={course.status} />
            </ActionForm>
          </Section>

          <Section
            title={`Dersler (${course.lessons.length})`}
            actions={
              <Button asChild size="lg">
                <Link href={`/admin/kurslar/${course.id}/dersler/yeni`}>Ders ekle</Link>
              </Button>
            }
          >
            <ol className="divide-border divide-y">
              {course.lessons.map((l, i) => (
                <li key={l.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="font-heading text-primary w-6 font-semibold tabular-nums">
                    {i + 1}
                  </span>
                  <Link
                    href={`/admin/kurslar/${course.id}/dersler/${l.id}`}
                    className="min-w-48 flex-1 font-medium underline-offset-2 hover:underline"
                  >
                    {l.title}
                  </Link>
                  <Badge
                    tone={l.status === "published" ? "ok" : l.status === "draft" ? "warn" : "muted"}
                  >
                    {STATUS_LABELS[l.status]}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {l.contentReference ? l.contentReference.split(":")[0] : "video yok"}
                  </span>
                  <div className="flex gap-1">
                    <form action={moveLesson.bind(null, l.id, "up")}>
                      <Button
                        type="submit"
                        size="icon-lg"
                        variant="ghost"
                        disabled={i === 0}
                        aria-label="Yukarı taşı"
                      >
                        <ArrowUp />
                      </Button>
                    </form>
                    <form action={moveLesson.bind(null, l.id, "down")}>
                      <Button
                        type="submit"
                        size="icon-lg"
                        variant="ghost"
                        disabled={i === course.lessons.length - 1}
                        aria-label="Aşağı taşı"
                      >
                        <ArrowDown />
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-muted-foreground mt-3 text-xs">
              Kullanıcılar yalnız &quot;Yayında&quot; dersleri görür. Bir dersi kaldırmak için
              durumunu &quot;Arşiv&quot; yap; öğrencilerin ilerleme kayıtları silinmez.
            </p>
          </Section>
        </div>
      ))}
    </div>
  );
}
