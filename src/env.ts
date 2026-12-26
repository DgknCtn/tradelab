import { z } from "zod";
import { appUrl, databaseUrls } from "@/lib/deploy-env";

/** Boş string'i "tanımsız" kabul eder (.env dosyasında `KEY=` gibi satırlar için). */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema.optional());

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  DIRECT_URL: optional(z.url({ protocol: /^postgres(ql)?$/ })),
  AUTH_SECRET: optional(z.string().min(32)),
  ADMIN_EMAIL: optional(z.email()),
  RESEND_API_KEY: optional(z.string().startsWith("re_")),
  // .env'deki tırnaklar barındırma paneline kopyalanırsa değerin parçası olur; Resend reddeder.
  EMAIL_FROM: z
    .string()
    .transform((v) =>
      v
        .trim()
        .replace(/^(["'])(.*)\1$/, "$2")
        .trim(),
    )
    .default("TradeLab <onboarding@resend.dev>"),
  SENTRY_DSN: optional(z.url()),
  // Bunny Stream (opsiyonel): tanımlıysa "bunny:<video-id>" dersleri imzalı URL ile oynatılır.
  BUNNY_STREAM_LIBRARY_ID: optional(z.string().regex(/^\d+$/)),
  BUNNY_STREAM_TOKEN_KEY: optional(z.string().min(8)),
  // iyzico: ikisi de yoksa geliştirmede sahte ödeme sağlayıcısı kullanılır.
  IYZICO_API_KEY: optional(z.string().min(8)),
  IYZICO_SECRET_KEY: optional(z.string().min(8)),
  IYZICO_BASE_URL: optional(z.url()),
  // Vercel Cron isteklerini doğrulamak için (Authorization: Bearer <CRON_SECRET>).
  CRON_SECRET: optional(z.string().min(16)),
  // Onboarding sonrası ilk görüşme için harici takvim bağlantısı (Cal.com, Calendly vb.).
  BOOKING_URL: optional(z.url()),
  NEXT_PUBLIC_APP_URL: z.url(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  const result = serverSchema.safeParse({
    ...raw,
    ...databaseUrls(raw),
    NEXT_PUBLIC_APP_URL: appUrl(raw),
  });
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Geçersiz ortam değişkenleri:\n${issues}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

/** Sunucu ortam değişkenleri; ilk erişimde doğrulanır. */
export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

/**
 * İmza/özet anahtarı (abonelik bağlantıları, rate limit anahtarları, sahte ödeme token'ı).
 * Üretimde AUTH_SECRET zorunludur: tahmin edilebilir bir yedek değer imzaların
 * taklit edilmesine izin verir. Derleme sırasında değil, kullanım anında kontrol edilir.
 */
export function appSecret(): string {
  const env = serverEnv();
  if (env.AUTH_SECRET) return env.AUTH_SECRET;
  if (env.NODE_ENV === "production") throw new Error("AUTH_SECRET tanımlı değil");
  return "dev-secret-not-for-production";
}
