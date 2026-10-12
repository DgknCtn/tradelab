import "server-only";
import { serverEnv } from "@/env";
import { FakeProvider } from "./fake";
import { IYZICO_SANDBOX_URL, IyzicoProvider } from "./iyzico";
import type { PaymentProvider } from "./provider";

let cached: PaymentProvider | undefined;

/**
 * Sahte sağlayıcı yalnız geliştirmede. Yerel üretim derlemesiyle (next start) test için
 * ALLOW_FAKE_PAYMENTS=1 açıkça verilebilir; Vercel production ortamında hiçbir koşulda açılmaz.
 */
function fakeAllowed(nodeEnv: string): boolean {
  if (process.env.VERCEL_ENV === "production") return false;
  return nodeEnv !== "production" || process.env.ALLOW_FAKE_PAYMENTS === "1";
}

/**
 * Yapılandırmaya göre ödeme sağlayıcısı. iyzico anahtarları varsa iyzico;
 * yoksa yalnız geliştirmede sahte sağlayıcı. Üretimde anahtar yoksa hata verir.
 */
export function getPaymentProvider(): PaymentProvider {
  if (cached) return cached;
  const env = serverEnv();
  if (env.IYZICO_API_KEY && env.IYZICO_SECRET_KEY) {
    cached = new IyzicoProvider({
      apiKey: env.IYZICO_API_KEY,
      secretKey: env.IYZICO_SECRET_KEY,
      baseUrl: env.IYZICO_BASE_URL ?? IYZICO_SANDBOX_URL,
    });
  } else if (fakeAllowed(env.NODE_ENV)) {
    cached = new FakeProvider(env.AUTH_SECRET ?? "dev-secret", env.NEXT_PUBLIC_APP_URL);
  } else {
    throw new Error("Ödeme sağlayıcısı yapılandırılmamış (IYZICO_API_KEY / IYZICO_SECRET_KEY)");
  }
  return cached;
}

export function getFakeProvider(): FakeProvider | null {
  const p = getPaymentProvider();
  return p instanceof FakeProvider ? p : null;
}
