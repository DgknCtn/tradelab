import Link from "next/link";
import { Suspense } from "react";
import { UserRound } from "lucide-react";
import { getCurrentUser } from "@/server/auth/guards";
import { NavLink } from "./nav-link";

const itemClass =
  "hover:bg-muted aria-[current=page]:text-primary inline-flex min-h-11 items-center rounded-md px-3 transition-colors aria-[current=page]:font-semibold";

/** Tüm site için ortak başlık. Oturum bilgisi akışla gelir; sayfanın statik kabuğunu bekletmez. */
export function SiteHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight"
          aria-label="TradeLab ana sayfa"
        >
          TradeLab
        </Link>
        <nav aria-label="Ana menü" className="-mr-3 flex items-center text-sm sm:gap-1">
          <Link href="/#mufredat" className={`${itemClass} max-md:hidden`}>
            Müfredat
          </Link>
          <NavLink href="/mentorluk" className={itemClass}>
            Mentorluk
          </NavLink>
          <Suspense
            fallback={
              <span aria-hidden className={`${itemClass} text-transparent`}>
                Giriş
              </span>
            }
          >
            <AccountLinks />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

async function AccountLinks() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <NavLink href="/giris" className={`${itemClass} font-medium`}>
        Giriş
      </NavLink>
    );
  }
  return (
    <>
      <NavLink href="/kurs" className={itemClass}>
        Kurs
      </NavLink>
      {user.role === "admin" ? (
        <NavLink href="/admin" className={`${itemClass} max-sm:hidden`}>
          Yönetim
        </NavLink>
      ) : null}
      <NavLink href="/hesabim" className={itemClass} aria-label="Hesabım">
        <UserRound aria-hidden className="size-5 sm:hidden" />
        <span className="hidden sm:inline">Hesabım</span>
      </NavLink>
    </>
  );
}
