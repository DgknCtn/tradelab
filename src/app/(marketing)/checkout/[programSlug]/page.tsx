import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Button } from "@/components/ui/button";
import { getActiveEnrollment } from "@/server/account/queries";
import { getCurrentUser } from "@/server/auth/guards";
import { formatPrice, getPublishedProgram } from "@/server/mentorship/queries";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Ödeme", robots: { index: false } };

export default function CheckoutPage({ params }: PageProps<"/checkout/[programSlug]">) {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:py-14">
      <Suspense fallback={<PageSkeleton />}>
        <Checkout params={params} />
      </Suspense>
    </div>
  );
}

async function Checkout({ params }: { params: Promise<{ programSlug: string }> }) {
  const { programSlug } = await params;
  const user = await getCurrentUser();
  const program = await getPublishedProgram(programSlug);
  if (!program) notFound();

  const price = formatPrice(program.price, program.currency);
  const enrollment = user ? await getActiveEnrollment(user.id, program.id) : null;
  if (enrollment) {
    return (
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight">Bu programa zaten kayıtlısın</h1>
        <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
          Tekrar ödeme yapman gerekmiyor. Kaydını ve sonraki adımı hesabında görebilirsin.
        </p>
        <Button asChild size="xl" className="mt-8">
          <Link href="/hesabim">Hesabıma git</Link>
        </Button>
      </div>
    );
  }
  const next = encodeURIComponent(`/checkout/${program.slug}`);

  return (
    <>
      <Link
        href="/mentorluk"
        className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-sm"
      >
        ← Program detayları
      </Link>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Ödeme</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 lg:order-1">
          {user ? (
            <div className="border-border bg-card rounded-xl border p-5 sm:p-7">
              <p className="text-muted-foreground mb-6 text-sm">
                Sipariş <strong className="text-foreground">{user.email}</strong> hesabına
                tanımlanacak.
              </p>
              <CheckoutForm
                programSlug={program.slug}
                priceLabel={price}
                idempotencyKey={crypto.randomUUID()}
              />
            </div>
          ) : (
            <div className="border-border bg-card rounded-xl border p-5 sm:p-7">
              <h2 className="text-xl font-semibold">Önce hesabına giriş yap</h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Program erişimi ve görüşme planlaması hesabın üzerinden yürüdüğü için satın almadan
                önce giriş yapman gerekiyor. Hesabın yoksa ücretsiz kayıt bir dakika sürer.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="xl">
                  <Link href={`/giris?sonra=${next}`}>Giriş yap</Link>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <Link href={`/?sonra=${next}#kayit`}>Ücretsiz kayıt ol</Link>
                </Button>
              </div>
            </div>
          )}
        </div>

        <aside
          aria-label="Sipariş özeti"
          className="order-1 lg:sticky lg:top-24 lg:order-2 lg:self-start"
        >
          <div className="border-border bg-paper rounded-xl border p-5">
            <h2 className="text-muted-foreground font-sans text-sm font-semibold">Sipariş özeti</h2>
            <p className="font-heading mt-3 text-lg font-semibold">{program.title}</p>
            <p className="text-muted-foreground text-sm">
              {program.durationWeeks ? `${program.durationWeeks} hafta, ` : ""}çevrim içi birebir
              görüşmeler
            </p>
            <div className="border-border mt-4 flex items-baseline justify-between border-t pt-4">
              <span>Toplam</span>
              <span className="text-xl font-semibold tabular-nums">{price}</span>
            </div>
            <p className="text-muted-foreground mt-1 text-xs">KDV dahil, tek seferlik ödeme</p>
          </div>
        </aside>
      </div>
    </>
  );
}
