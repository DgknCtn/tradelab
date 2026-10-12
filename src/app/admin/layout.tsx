import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Yönetim", template: "%s · Yönetim · TradeLab" },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/leadler", label: "Leadler" },
  { href: "/admin/kurslar", label: "Kurslar" },
  { href: "/admin/program", label: "Program" },
  { href: "/admin/siparisler", label: "Siparişler" },
];

/** Yetki kontrolü her sayfada ve her işlemde ayrıca yapılır (layout yeniden çalışmaz). */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="border-border bg-card border-b">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="font-heading text-lg font-semibold">
            TradeLab{" "}
            <span className="text-muted-foreground font-sans text-sm font-normal">yönetim</span>
          </Link>
          <nav aria-label="Yönetim menüsü" className="flex flex-1 flex-wrap gap-1 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:bg-muted rounded-md px-3 py-2">
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-muted-foreground hover:text-foreground text-sm">
            Siteye dön
          </Link>
        </div>
      </header>
      <main id="icerik" className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        {children}
      </main>
    </>
  );
}
