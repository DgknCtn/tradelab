"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

/** Kök düzen de çökerse gösterilir; stil dosyasına güvenmemek için satır içi stil kullanır. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="tr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#faf7f2",
          color: "#1f2a37",
          fontFamily: "Georgia, serif",
        }}
      >
        <title>Sayfa açılamadı · TradeLab</title>
        <main style={{ maxWidth: 440, padding: 24 }}>
          <h1>Sayfa açılamadı</h1>
          <p>Beklenmeyen bir sorun oluştu. Lütfen tekrar dene.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              background: "#1f5f4a",
              color: "#fff",
              border: 0,
              borderRadius: 10,
              padding: "14px 22px",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Tekrar dene
          </button>
        </main>
      </body>
    </html>
  );
}
