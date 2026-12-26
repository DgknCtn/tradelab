"use client";

import Link from "next/link";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
    console.error(error);
  }, [error]);

  return (
    <main
      id="icerik"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 py-20"
    >
      <h1 className="text-4xl font-semibold tracking-tight">Sayfa açılamadı</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Bizden kaynaklanan bir sorun oluştu. Tekrar deneyebilir ya da ana sayfaya dönebilirsin.
        Ödeme yaptıysan endişelenme; durumunu hesabım sayfasında görebilirsin.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button size="xl" onClick={() => retry()}>
          Tekrar dene
        </Button>
        <Button asChild size="xl" variant="outline">
          <Link href="/">Ana sayfaya dön</Link>
        </Button>
      </div>
    </main>
  );
}
