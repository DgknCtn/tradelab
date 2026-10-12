"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

/** Auth.js yönlendirmelerinden gelen durumları (?durum=, ?error=) Türkçe açıklar. */
export function LoginNotice() {
  const params = useSearchParams();
  const status = params.get("durum");
  const error = params.get("error");

  let message: React.ReactNode = null;
  if (status === "kayit-yok") {
    message = (
      <>
        Bu e-posta adresiyle bir kayıt bulamadık.{" "}
        <Link href="/#kayit" className="font-medium underline underline-offset-2">
          Ücretsiz kursa kaydol
        </Link>
      </>
    );
  } else if (status === "cok-fazla") {
    message = "Kısa sürede çok fazla giriş bağlantısı istendi. Lütfen 15 dakika sonra tekrar dene.";
  } else if (error === "Verification") {
    message =
      "Giriş bağlantısının süresi dolmuş ya da daha önce kullanılmış. Yeni bir bağlantı iste.";
  } else if (error) {
    message = "Giriş yapılamadı. Lütfen tekrar dene.";
  }

  if (!message) return null;
  return (
    <p role="alert" className="border-input bg-paper mb-6 rounded-[10px] border px-4 py-3 text-sm">
      {message}
    </p>
  );
}
