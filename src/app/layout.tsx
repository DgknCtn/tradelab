import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

// latin-ext: Türkçe karakterler (ğ, ş, ı, İ) için gerekli.
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

// Başlıklar: tasarım yönü A ("Defter").
const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "TradeLab — Sistematik trading eğitimi",
    template: "%s · TradeLab",
  },
  description:
    "Trading'i rastgele işlemler yerine sistematik bir yaklaşımla öğren. Ücretsiz Türkçe mini kurs ve birebir mentorluk.",
  openGraph: { locale: "tr_TR", siteName: "TradeLab", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${fraunces.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#icerik"
          className="bg-primary text-primary-foreground sr-only rounded-md px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
        >
          İçeriğe geç
        </a>
        {children}
      </body>
    </html>
  );
}
