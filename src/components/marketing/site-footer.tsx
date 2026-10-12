import Link from "next/link";
import { LEGAL_DOCS } from "@/content/legal";
import { RiskNotice } from "./risk-notice";

export function SiteFooter() {
  return (
    <footer className="border-border bg-paper mt-auto border-t">
      <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10 text-sm">
        <RiskNotice className="text-muted-foreground leading-relaxed" />
        <nav aria-label="Yasal bağlantılar">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_DOCS.map((d) => (
              <li key={d.slug}>
                <Link href={`/yasal/${d.slug}`} className="underline-offset-4 hover:underline">
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-muted-foreground">© 2026 TradeLab</p>
      </div>
    </footer>
  );
}
