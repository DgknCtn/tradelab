import Link from "next/link";
import { signOut } from "@/server/auth";

async function logout() {
  "use server";
  await signOut({ redirectTo: "/" });
}

export function CourseHeader() {
  return (
    <header className="border-border border-b">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
        <Link
          href="/kurs"
          className="font-heading text-xl font-semibold tracking-tight"
          aria-label="TradeLab kurs ana sayfası"
        >
          TradeLab
        </Link>
        <nav aria-label="Kurs menüsü" className="flex items-center gap-1 text-sm">
          <Link
            href="/mentorluk"
            className="hover:bg-muted hidden min-h-11 items-center rounded-md px-3 sm:inline-flex"
          >
            Mentorluk
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="hover:bg-muted inline-flex min-h-11 cursor-pointer items-center rounded-md px-3 font-medium"
            >
              Çıkış
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
