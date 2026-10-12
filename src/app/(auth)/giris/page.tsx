import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/marketing/login-form";
import { LoginNotice } from "@/components/marketing/login-notice";

export const metadata: Metadata = { title: "Giriş", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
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
