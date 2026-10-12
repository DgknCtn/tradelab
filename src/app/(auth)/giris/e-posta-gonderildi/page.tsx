import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";

export const metadata: Metadata = { title: "E-postanı kontrol et", robots: { index: false } };

export default function VerifyRequestPage() {
  return (
    <div>
      <MailCheck aria-hidden className="text-primary size-10" />
      <h1 className="mt-6 text-3xl font-semibold">E-postanı kontrol et</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Giriş bağlantını gönderdik. E-postadaki <strong>Giriş Yap</strong> butonuna dokunduğunda
        kursa yönlendirileceksin. Bağlantı 1 saat geçerlidir.
      </p>
      <ul className="text-muted-foreground mt-6 list-disc space-y-2 pl-5 text-sm leading-relaxed">
        <li>Birkaç dakika içinde gelmezse spam / gereksiz klasörüne bak.</li>
        <li>
          Instagram içinden kaydolduysan, e-postadaki bağlantı telefonunun tarayıcısında açılır; bu
          normaldir.
        </li>
      </ul>
      <p className="mt-8 text-sm">
        E-posta gelmedi mi?{" "}
        <Link href="/giris" className="font-medium underline underline-offset-2">
          Yeni bağlantı iste
        </Link>
      </p>
    </div>
  );
}
