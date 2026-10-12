/**
 * İlk temas (first-touch) kaynak bilgisi.
 * Proxy, kullanıcının ilk ziyaretinde bu bilgiyi çereze yazar; kayıt anında
 * lead_profiles.attribution alanına aktarılır. Kişisel veri içermez.
 *
 * Instagram bağlantı örnekleri (docs/PLAN.md → "Kampanya bağlantıları"):
 *   ?utm_source=instagram&utm_medium=bio
 *   ?utm_source=instagram&utm_medium=story&utm_campaign=<kampanya>
 *   ?utm_source=instagram&utm_medium=reels&utm_content=<icerik-etiketi>
 */

export const ATTRIBUTION_COOKIE = "tl_ft";
export const ANONYMOUS_ID_COOKIE = "tl_aid";
/** 90 gün */
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 90;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const MAX_VALUE_LENGTH = 100;

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number], string>> & {
  referrer_host?: string;
  landing_path?: string;
  first_seen_at?: string;
};

function clean(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  // Yalnız görünür, güvenli karakterler; uzunluk sınırı çerez boyutunu korur.
  const v = value
    .trim()
    .replace(/[^\p{L}\p{N}._\-+ ]/gu, "")
    .slice(0, MAX_VALUE_LENGTH);
  return v || undefined;
}

/** URL ve (varsa) referrer'dan ilk temas bilgisini çıkarır. */
export function parseAttribution(url: URL, referrer: string | null, now = new Date()): Attribution {
  const result: Attribution = {};
  for (const key of UTM_KEYS) {
    const value = clean(url.searchParams.get(key));
    if (value) result[key] = key === "utm_source" ? value.toLowerCase() : value;
  }

  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, "");
      if (host && host !== url.hostname) result.referrer_host = clean(host);
    } catch {
      // geçersiz referrer yok sayılır
    }
  }

  // Instagram uygulama içi tarayıcısı çoğu zaman referrer gönderir ama UTM göndermez.
  if (!result.utm_source && result.referrer_host?.endsWith("instagram.com")) {
    result.utm_source = "instagram";
  }

  result.landing_path = url.pathname.replace(/[^\w\-/.]/g, "").slice(0, MAX_VALUE_LENGTH) || "/";
  result.first_seen_at = now.toISOString();
  return result;
}

export function serializeAttribution(a: Attribution): string {
  return encodeURIComponent(JSON.stringify(a));
}

/** Çerezden okunan değeri doğrular; bozuk veya beklenmeyen içerik yok sayılır. */
export function deserializeAttribution(raw: string | undefined): Attribution | undefined {
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;
    const allowed = new Set<string>([
      ...UTM_KEYS,
      "referrer_host",
      "landing_path",
      "first_seen_at",
    ]);
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (allowed.has(k) && typeof v === "string") out[k] = v.slice(0, MAX_VALUE_LENGTH);
    }
    return out as Attribution;
  } catch {
    return undefined;
  }
}
