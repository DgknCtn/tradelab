import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Kurs sonu: öğrenilenlerin özeti ve mentorluk sayfasına geçiş (claude.md 4.3). */
export function CourseCompleteCard() {
  return (
    <section
      aria-labelledby="kurs-tamam-baslik"
      className="border-primary/30 bg-accent rounded-xl border p-6 sm:p-8"
    >
      <h2 id="kurs-tamam-baslik" className="text-2xl font-semibold">
        Tebrikler, mini kursu tamamladın
      </h2>
      <p className="mt-3 leading-relaxed">
        Artık bir stratejiyi yazılı kurallarla tanımlamanın, riski işlemden önce belirlemenin ve
        sonuçları işlem günlüğüyle değerlendirmenin temel çerçevesine sahipsin. Bir sonraki adım, bu
        çerçeveyi kendi işlem planına uygulamak.
      </p>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Kendi planın üzerinde birebir geri bildirim almak istersen mentorluk programının kapsamını
        ve koşullarını inceleyebilirsin.
      </p>
      <Button asChild size="xl" className="mt-6">
        <Link href="/mentorluk">Mentorluk Programını İncele</Link>
      </Button>
    </section>
  );
}
