import Link from "next/link";
import { LEGAL_DOCS } from "@/content/legal";
import { SITE } from "@/content/site";
import { filled } from "@/lib/placeholder";
import { RiskNotice } from "./risk-notice";

const linkClass = "inline-flex min-h-9 items-center underline-offset-4 hover:underline";

export function SiteFooter() {
  const email = filled(SITE.contactEmail);
  const instagram = filled(SITE.instagramUrl);
  return (
    <footer className="bg-ink text-ink-foreground mt-auto">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 text-sm sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <p className="font-heading text-2xl font-semibold">TradeLab</p>
            <p className="text-ink-muted mt-3 max-w-xs leading-relaxed">
              Önce plan, sonra işlem. Türkçe, sistematik trading eğitimi.
            </p>
          </div>
          <nav aria-label="Site bağlantıları">
            <ul className="space-y-1">
              <li>
                <Link href="/#kayit" className={linkClass}>
                  Ücretsiz mini kurs
                </Link>
              </li>
              <li>
                <Link href="/mentorluk" className={linkClass}>
                  Birebir mentorluk
                </Link>
              </li>
              <li>
                <Link href="/hesabim" className={linkClass}>
                  Hesabım
                </Link>
              </li>
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className={linkClass}>
                    {email}
                  </a>
                </li>
              ) : null}
              {instagram ? (
                <li>
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Instagram
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
          <nav aria-label="Yasal bağlantılar">
            <ul className="space-y-1">
              {LEGAL_DOCS.map((d) => (
                <li key={d.slug}>
                  <Link href={`/yasal/${d.slug}`} className={linkClass}>
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-ink-border text-ink-muted mt-10 space-y-4 border-t pt-6 text-xs leading-relaxed">
          <RiskNotice className="max-w-3xl" />
          <p>© 2026 TradeLab</p>
        </div>
      </div>
    </footer>
  );
}
