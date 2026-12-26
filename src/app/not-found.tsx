import Link from "next/link";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="icerik"
        className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 py-20"
      >
        <p className="text-primary text-sm font-semibold">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Aradığın sayfa bulunamadı</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          Bağlantı eskimiş ya da sayfa kaldırılmış olabilir.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="xl">
            <Link href="/">Ana sayfaya dön</Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <Link href="/kurs">Kursa git</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
