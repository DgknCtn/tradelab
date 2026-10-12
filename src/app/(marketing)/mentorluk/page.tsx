import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Birebir Mentorluk",
  description: "Birebir mentorluk programının kapsamı, süresi ve koşulları.",
};

// M3'te program içeriği (mentorship_programs) ve satın alma akışıyla değiştirilecek.
export default function MentorshipPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:py-20">
      <p className="text-primary text-xs font-semibold tracking-[0.08em] uppercase">
        Birebir mentorluk
      </p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Program detayları hazırlanıyor</h1>
      <p className="text-muted-foreground mt-5 leading-relaxed">
        Mentorluk programının kapsamı, süresi, görüşme sıklığı, fiyatı ve iade koşulları bu sayfada
        açıkça yayınlanacak. O zamana kadar ücretsiz mini kursla eğitim yaklaşımını tanıyabilirsin.
      </p>
      <Button asChild size="xl" className="mt-8">
        <Link href="/#kayit">Ücretsiz Mini Kursa Katıl</Link>
      </Button>
    </div>
  );
}
