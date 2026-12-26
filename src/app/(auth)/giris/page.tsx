import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/marketing/login-form";
import { LoginNotice } from "@/components/marketing/login-notice";
import { safeNextPath } from "@/lib/validation/checkout";
import { getCurrentUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Giriş", robots: { index: false } };

/** Oturumu açık kullanıcı giriş formunu görmez; gitmek istediği sayfaya geçer. */
async function RedirectSignedIn({
  searchParams,
}: {
  searchParams: PageProps<"/giris">["searchParams"];
}) {
  const [{ sonra }, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (user) redirect(safeNextPath(typeof sonra === "string" ? sonra : null) ?? "/kurs");
  return null;
}

export default function LoginPage({ searchParams }: PageProps<"/giris">) {
  return (
    <>
      <Suspense>
        <RedirectSignedIn searchParams={searchParams} />
      </Suspense>
      <Suspense>
        <LoginNotice />
      </Suspense>
      <h1 className="text-3xl font-semibold">Giriş yap</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Kayıtlı e-posta adresini yaz; tek kullanımlık bir giriş bağlantısı gönderelim. Şifre
        gerekmez.
      </p>
      <div className="mt-8">
        <LoginForm />
      </div>
      <p className="text-muted-foreground mt-8 text-sm">
        Henüz kaydın yok mu?{" "}
        <Link href="/#kayit" className="text-foreground font-medium underline underline-offset-2">
          Ücretsiz mini kursa katıl
        </Link>
      </p>
    </>
  );
}
