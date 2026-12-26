import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { appSecret } from "@/env";
import { withdrawCommunication } from "@/server/consent/withdraw";
import { verifyUnsubscribe, type UnsubscribeScope } from "@/server/email/unsubscribe";

export const metadata: Metadata = { title: "E-posta tercihleri", robots: { index: false } };

const COPY: Record<UnsubscribeScope, { title: string; body: string; done: string }> = {
  marketing: {
    title: "Bilgilendirme e-postalarından çık",
    body: "Mentorluk programı ve yeni içerikler hakkındaki e-postaları artık almayacaksın. Sipariş ve hesabınla ilgili zorunlu bildirimler gelmeye devam eder.",
    done: "Bilgilendirme e-postalarından çıktın.",
  },
  reminders: {
    title: "Kurs hatırlatmalarını kapat",
    body: "Mini kursla ilgili hatırlatma e-postalarını artık almayacaksın. Kursa istediğin zaman kaldığın yerden devam edebilirsin.",
    done: "Kurs hatırlatmaları kapatıldı.",
  },
};

type Search = Promise<Record<string, string | string[] | undefined>>;

async function confirm(formData: FormData) {
  "use server";
  const p = Object.fromEntries(
    ["u", "s", "t"].map((k) => [k, formData.get(k)?.toString()]),
  ) as Record<string, string | undefined>;
  const v = verifyUnsubscribe(appSecret(), p);
  if (!v) redirect("/abonelik?durum=gecersiz");
  await withdrawCommunication(v.userId, v.scope, "unsubscribe_link");
  redirect(`/abonelik?durum=tamam&s=${v.scope}`);
}

export default function UnsubscribePage({ searchParams }: PageProps<"/abonelik">) {
  return (
    <div className="mx-auto w-full max-w-lg px-5 py-14 sm:py-20">
      <Suspense>
        <Unsubscribe searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Unsubscribe({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  if (str("durum") === "tamam") {
    const scope = str("s") === "reminders" ? "reminders" : "marketing";
    return (
      <>
        <h1 className="text-3xl font-semibold">{COPY[scope].done}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          Tercihin kaydedildi. Fikrini değiştirirsen{" "}
          <Link href="/hesabim" className="text-foreground underline underline-offset-4">
            hesabım sayfasından
          </Link>{" "}
          yeniden açabilirsin.
        </p>
      </>
    );
  }

  const v = verifyUnsubscribe(appSecret(), {
    u: str("u"),
    s: str("s"),
    t: str("t"),
  });
  if (!v) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Bağlantı geçersiz</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          Bu bağlantı eksik ya da bozuk görünüyor. E-postadaki bağlantıyı tekrar açmayı dene ya da
          tercihlerini{" "}
          <Link href="/hesabim" className="text-foreground underline underline-offset-4">
            hesabım sayfasından
          </Link>{" "}
          değiştir.
        </p>
      </>
    );
  }

  const copy = COPY[v.scope];
  return (
    <>
      <h1 className="text-3xl font-semibold">{copy.title}</h1>
      <p className="text-muted-foreground mt-3 leading-relaxed">{copy.body}</p>
      <form action={confirm} className="mt-8">
        <input type="hidden" name="u" value={v.userId} />
        <input type="hidden" name="s" value={v.scope} />
        <input type="hidden" name="t" value={str("t")} />
        <Button type="submit" size="xl">
          Onayla
        </Button>
      </form>
    </>
  );
}
