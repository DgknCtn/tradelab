import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Kurs sonu: öğrenilenlerin özeti ve mentorluk sayfasına geçiş (claude.md 4.3). */
export function CourseCompleteCard() {
  return (
    <section
      aria-labelledby="kurs-tamam-baslik"
      className="bg-ink text-ink-foreground rounded-xl p-6 sm:p-9"
    >
      <h2 id="kurs-tamam-baslik" className="text-2xl font-semibold sm:text-3xl">
        Mini kursu tamamladın
      </h2>
      <p className="mt-4 max-w-prose leading-relaxed">
        Bir stratejiyi yazılı kurallarla tanımlamanın, riski işlemden önce belirlemenin ve sonuçları
        günlükle değerlendirmenin temel çerçevesine sahipsin. Sırada bu çerçeveyi kendi işlem
        planına uygulamak var.
      </p>
      <p className="text-ink-muted mt-3 max-w-prose leading-relaxed">
        Planın üzerinde birebir geri bildirim almak istersen mentorluk programının kapsamını ve
        koşullarını inceleyebilirsin.
      </p>
      <Button asChild size="xl" variant="inverse" className="mt-7">
        <Link href="/mentorluk">Mentorluk Programını İncele</Link>
      </Button>
    </section>
  );
}
