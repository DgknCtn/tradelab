import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { and, desc, eq, inArray } from "drizzle-orm";
import { CalendarCheck } from "lucide-react";
import { OnboardingForm } from "@/components/checkout/onboarding-form";
import { Button } from "@/components/ui/button";
import { serverEnv } from "@/env";
import { requireUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";

export const metadata: Metadata = { title: "Mentorluk başlangıç formu", robots: { index: false } };

export default function OnboardingPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-12 sm:py-16">
      <Suspense fallback={<p className="text-muted-foreground">Yükleniyor…</p>}>
        <Onboarding />
      </Suspense>
    </div>
  );
}

async function Onboarding() {
  const user = await requireUser();
  const enrollment = await db.query.enrollments.findFirst({
    where: and(
      eq(schema.enrollments.userId, user.id),
      inArray(schema.enrollments.enrollmentStatus, ["active", "onboarded"]),
    ),
    orderBy: desc(schema.enrollments.createdAt),
    columns: { enrollmentStatus: true },
  });

  if (!enrollment) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Aktif mentorluk kaydın yok</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          Bu sayfa mentorluk programına kayıtlı öğrenciler içindir.
        </p>
        <Button asChild size="xl" className="mt-8">
          <Link href="/mentorluk">Programı incele</Link>
        </Button>
      </>
    );
  }

  if (enrollment.enrollmentStatus === "onboarded") {
    const bookingUrl = serverEnv().BOOKING_URL;
    return (
      <>
        <CalendarCheck aria-hidden className="text-primary size-10" />
        <h1 className="mt-6 text-3xl font-semibold">Teşekkürler, bilgilerin alındı</h1>
        {bookingUrl ? (
          <>
            <p className="text-muted-foreground mt-3 leading-relaxed">
              Son adım: ilk görüşme için sana uygun bir zaman seç.
            </p>
            <Button asChild size="xl" className="mt-8">
              <a href={bookingUrl} target="_blank" rel="noopener noreferrer">
                İlk görüşmeyi planla
              </a>
            </Button>
          </>
        ) : (
          <p className="text-muted-foreground mt-3 leading-relaxed">
            İlk görüşme zamanını belirlemek için 2 iş günü içinde {user.email} adresine e-posta
            göndereceğiz.
          </p>
        )}
        <p className="mt-8 text-sm">
          <Link href="/kurs" className="underline underline-offset-2">
            Bu arada mini kursa göz at
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <p className="text-primary text-xs font-semibold tracking-[0.08em] uppercase">
        Mentorluk · başlangıç
      </p>
      <h1 className="mt-3 text-3xl font-semibold">Seni biraz tanıyalım</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Bu bilgiler ilk görüşmeyi senin hedefine göre hazırlamamızı sağlar. Birkaç dakika sürer.
      </p>
      <div className="border-border bg-card mt-8 rounded-xl border p-5 sm:p-7">
        <OnboardingForm />
      </div>
    </>
  );
}
