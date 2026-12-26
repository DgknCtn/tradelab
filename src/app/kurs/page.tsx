import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth/guards";
import { getDefaultCourseSlug } from "@/server/course/queries";
import { PageSkeleton } from "@/components/ui/skeleton";

// Giriş sonrası varsayılan hedef: yayındaki ücretsiz kursa yönlendirir.
export default function CoursesIndexPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <Suspense fallback={<PageSkeleton />}>
        <RedirectToDefaultCourse />
      </Suspense>
    </div>
  );
}

async function RedirectToDefaultCourse() {
  await requireUser("/kurs");
  const slug = await getDefaultCourseSlug();
  if (slug) redirect(`/kurs/${slug}`);
  return (
    <>
      <h1 className="text-3xl font-semibold">Kurs hazırlanıyor</h1>
      <p className="text-muted-foreground mt-3">
        Mini kurs henüz yayında değil. Yayınlandığında e-postayla haber vereceğiz.
      </p>
    </>
  );
}
