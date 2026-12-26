import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import { PendingRefresher } from "@/components/checkout/pending-refresher";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { formatPrice } from "@/server/mentorship/queries";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Ödeme sonucu", robots: { index: false } };

/**
 * Sonuç yalnız veritabanından okunur; tarayıcıya gelen yönlendirme ödeme kanıtı
 * sayılmaz (claude.md 4.5). Kullanıcı yalnız kendi siparişini görebilir.
 */
export default function CheckoutResultPage({ searchParams }: PageProps<"/checkout/sonuc">) {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-12 sm:py-20">
      <Suspense fallback={<PageSkeleton />}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { siparis } = await searchParams;
  if (typeof siparis !== "string" || !/^[0-9a-f-]{36}$/i.test(siparis)) notFound();
  const user = await requireUser("/hesabim");

  const [order] = await db
    .select({
      id: schema.orders.id,
      status: schema.orders.orderStatus,
      amount: schema.orders.amount,
      currency: schema.orders.currency,
      programSlug: schema.mentorshipPrograms.slug,
      programTitle: schema.mentorshipPrograms.title,
    })
    .from(schema.orders)
    .innerJoin(schema.mentorshipPrograms, eq(schema.mentorshipPrograms.id, schema.orders.programId))
    .where(and(eq(schema.orders.id, siparis), eq(schema.orders.userId, user.id)))
    .limit(1);
  if (!order) notFound();

  if (order.status === "paid") {
    return (
      <>
        <CircleCheck aria-hidden className="text-primary size-10" />
        <h1 className="mt-6 text-3xl font-semibold">Ödemen alındı, kaydın aktif</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          {order.programTitle} için {formatPrice(order.amount, order.currency)} tutarındaki ödemen
          onaylandı. Sipariş onayı {user.email} adresine gönderilecek.
        </p>
        <h2 className="mt-8 text-lg font-semibold">Sonraki adımlar</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Kısa bir başlangıç formuyla hedeflerini ve deneyimini paylaşacaksın.</li>
          <li>İlk görüşme zamanını birlikte belirleyeceğiz.</li>
          <li>Bu süreçte mini kurstaki işlem planı ve günlük derslerini tekrar edebilirsin.</li>
        </ol>
        <p className="text-muted-foreground mt-6 text-sm">Sipariş no: {order.id}</p>
        <Button asChild size="xl" className="mt-8">
          <Link href="/mentorluk/baslangic">Başlangıç formunu doldur</Link>
        </Button>
      </>
    );
  }

  if (order.status === "pending") {
    return (
      <>
        <PendingRefresher />
        <Clock aria-hidden className="text-primary size-10" />
        <h1 className="mt-6 text-3xl font-semibold">Ödemen kontrol ediliyor</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed" aria-live="polite">
          Ödeme sağlayıcısından onay bekleniyor. Bu sayfa birkaç saniye içinde kendiliğinden
          güncellenecek. Ödeme tamamlandığında e-posta da alacaksın; sayfayı kapatman sorun değil.
        </p>
        <p className="text-muted-foreground mt-6 text-sm">Sipariş no: {order.id}</p>
      </>
    );
  }

  // İade edilmiş ya da mükerrer bildirimle kapanmış sipariş "ödeme başarısız" gibi görünmemeli.
  if (order.status === "refunded") {
    return (
      <>
        <h1 className="text-3xl font-semibold">Bu sipariş iade edildi</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          {formatPrice(order.amount, order.currency)} tutarındaki ödemen iade edildi. Tutarın
          kartına yansıma süresi bankana göre değişir.
        </p>
        <p className="text-muted-foreground mt-6 text-sm">Sipariş no: {order.id}</p>
      </>
    );
  }

  return (
    <>
      <CircleAlert aria-hidden className="text-destructive size-10" />
      <h1 className="mt-6 text-3xl font-semibold">Ödeme tamamlanamadı</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Ödemen onaylanmadı ve kaydın açılmadı. Kart bilgilerini kontrol edip tekrar deneyebilir ya
        da farklı bir kart kullanabilirsin. Hesabında bu tutarda bir çekim görürsen tekrar ödeme
        yapmadan önce sipariş numaranla bize ulaş.
      </p>
      <Button asChild size="xl" className="mt-8">
        <Link href={`/checkout/${order.programSlug}`}>Tekrar dene</Link>
      </Button>
      <p className="text-muted-foreground mt-6 text-sm">Sipariş no: {order.id}</p>
    </>
  );
}
