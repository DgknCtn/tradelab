import { Button } from "@/components/ui/button";

// M1'de gerçek landing page ile değiştirilecek.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">TradeLab</h1>
      <p className="text-muted-foreground">
        Trading&apos;i rastgele işlem denemeleri yerine sistematik bir yaklaşımla öğrenmek
        isteyenler için strateji odaklı Türkçe eğitim ve birebir mentorluk.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" disabled>
          Ücretsiz Mini Kursa Katıl
        </Button>
        <Button size="lg" variant="outline" disabled>
          Mentorluk Programını İncele
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">Yapım aşamasında.</p>
    </main>
  );
}
