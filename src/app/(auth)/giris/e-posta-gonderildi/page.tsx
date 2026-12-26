import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "E-postanı kontrol et", robots: { index: false } };

const MAILBOXES = [
  { href: "https://mail.google.com/mail/u/0/#inbox", label: "Gmail'i aç" },
  { href: "https://outlook.live.com/mail/0/", label: "Outlook'u aç" },
];

export default function VerifyRequestPage() {
  return (
    <div>
      <MailCheck aria-hidden className="text-primary size-10" />
      <h1 className="mt-6 text-3xl font-semibold">E-postanı kontrol et</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Giriş bağlantını gönderdik. E-postadaki <strong>Giriş Yap</strong> butonuna dokunduğunda
        siteye yönlendirileceksin. Bağlantı 1 saat geçerlidir.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {MAILBOXES.map((m) => (
          <Button key={m.href} asChild variant="outline" size="xl">
            <a href={m.href} target="_blank" rel="noopener noreferrer">
              {m.label}
            </a>
          </Button>
        ))}
      </div>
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
