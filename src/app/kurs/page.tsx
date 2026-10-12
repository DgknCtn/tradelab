import type { Metadata } from "next";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { SiteHeader } from "@/components/marketing/site-header";
import { Button } from "@/components/ui/button";
import { signOut } from "@/server/auth";
import { requireUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";

export const metadata: Metadata = { title: "Mini kurs", robots: { index: false } };

async function logout() {
  "use server";
  await signOut({ redirectTo: "/" });
}

// M2'de ders sayfaları, ilerleme takibi ve "kaldığın yerden devam" ile değiştirilecek.
export default function CoursePage() {
  return (
    <>
      <SiteHeader />
      <main id="icerik" className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <Suspense fallback={<p className="text-muted-foreground">Yükleniyor…</p>}>
          <CourseOverview />
        </Suspense>
      </main>
    </>
  );
}

async function CourseOverview() {
  const user = await requireUser();
  const course = await db.query.courses.findFirst({
    where: eq(schema.courses.status, "published"),
  });
  const lessons = course
    ? await db
        .select({ id: schema.lessons.id, title: schema.lessons.title })
        .from(schema.lessons)
        .where(eq(schema.lessons.courseId, course.id))
        .orderBy(asc(schema.lessons.position))
    : [];

  return (
    <>
      <p className="text-muted-foreground text-sm">{user.email}</p>
      <h1 className="mt-2 text-3xl font-semibold">Hoş geldin{user.name ? `, ${user.name}` : ""}</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Kaydın tamamlandı. Dersler çok yakında burada açılacak.
      </p>
      {course ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">{course.title}</h2>
          <ol className="divide-border border-border mt-4 divide-y border-y">
            {lessons.map((l, i) => (
              <li key={l.id} className="flex gap-4 py-4">
                <span className="font-heading text-primary font-semibold tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l.title}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <form action={logout} className="mt-10">
        <Button type="submit" variant="outline" size="lg">
          Çıkış yap
        </Button>
      </form>
    </>
  );
}
