import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-border border-b">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight"
          aria-label="TradeLab ana sayfa"
        >
          TradeLab
        </Link>
        <nav aria-label="Ana menü" className="flex items-center gap-1 text-sm">
          <Link
            href="/mentorluk"
            className="hover:bg-muted hidden rounded-md px-3 py-2 sm:inline-flex"
          >
            Mentorluk
          </Link>
          <Link
            href="/giris"
            className="hover:bg-muted inline-flex min-h-11 items-center rounded-md px-3 font-medium"
          >
            Giriş
          </Link>
        </nav>
      </div>
    </header>
  );
}
