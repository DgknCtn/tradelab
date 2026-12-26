type RawEnv = Record<string, string | undefined>;

/**
 * Supabase'in pooler sertifikası kendi CA'sıyla imzalıdır; pg, `sslmode=require` değerini
 * `verify-full` gibi yorumlayıp bağlantıyı reddeder. libpq davranışı istenir: bağlantı şifreli,
 * sertifika zinciri doğrulanmaz.
 */
function withLibpqSsl(url: string): string {
  return url.includes("sslmode=require") && !url.includes("uselibpqcompat")
    ? `${url}&uselibpqcompat=true`
    : url;
}

/**
 * Veritabanı adresleri. Vercel'deki Supabase bağlantısı POSTGRES_URL (transaction pooler) ve
 * POSTGRES_URL_NON_POOLING (session pooler) değerlerini kendisi günceller; varsa onlar geçerlidir,
 * yoksa elle tanımlanan DATABASE_URL / DIRECT_URL kullanılır.
 */
export function databaseUrls(raw: RawEnv): { DATABASE_URL?: string; DIRECT_URL?: string } {
  if (raw.POSTGRES_URL) {
    return {
      DATABASE_URL: withLibpqSsl(raw.POSTGRES_URL),
      DIRECT_URL: withLibpqSsl(raw.POSTGRES_URL_NON_POOLING || raw.POSTGRES_URL),
    };
  }
  return { DATABASE_URL: raw.DATABASE_URL, DIRECT_URL: raw.DIRECT_URL };
}

/** Sitenin kök adresi: açıkça tanımlı değer, yoksa Vercel'in üretim alan adı, yoksa yerel. */
export function appUrl(raw: RawEnv = process.env): string {
  if (raw.NEXT_PUBLIC_APP_URL) return raw.NEXT_PUBLIC_APP_URL;
  if (raw.VERCEL_ENV === "production" && raw.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${raw.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
