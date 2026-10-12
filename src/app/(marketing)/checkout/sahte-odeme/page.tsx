import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getFakeProvider } from "@/server/payments";
import { formatPrice } from "@/server/mentorship/queries";

export const metadata: Metadata = { title: "Sahte ödeme (geliştirme)", robots: { index: false } };

/** Yalnız geliştirmede, iyzico anahtarları yokken: iyzico ödeme sayfasının yerine geçer. */
export default function FakePaymentPage({ searchParams }: PageProps<"/checkout/sahte-odeme">) {
  return (
    <div className="mx-auto w-full max-w-md px-5 py-12">
      <Suspense>
        <FakePayment searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FakePayment({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const fake = getFakeProvider();
  const { token } = await searchParams;
  if (!fake || typeof token !== "string") notFound();
  const data = fake.verify(token);
  if (!data) notFound();

  const outcomes = [
    { key: "success" as const, label: "Başarılı ödeme", variant: "default" as const },
    { key: "failure" as const, label: "Başarısız ödeme", variant: "outline" as const },
  ];

  return (
    <div className="border-input bg-card rounded-xl border-2 border-dashed p-6">
      <p className="text-destructive text-xs font-semibold tracking-[0.08em] uppercase">
        Geliştirme ortamı · gerçek ödeme değil
      </p>
      <h1 className="mt-3 text-2xl font-semibold">Sahte ödeme sayfası</h1>
      <p className="text-muted-foreground mt-2">
        Tutar: <strong className="text-foreground">{formatPrice(data.a, data.c)}</strong>
      </p>
      <div className="mt-6 flex flex-col gap-3">
        {outcomes.map((o) => (
          <form key={o.key} method="post" action="/api/payments/callback">
            <input type="hidden" name="token" value={fake.outcomeToken(token, o.key) ?? ""} />
            <Button type="submit" size="xl" variant={o.variant} className="w-full">
              {o.label}
            </Button>
          </form>
        ))}
      </div>
    </div>
  );
}
