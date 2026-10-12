/** Yönetim paneli yardımcıları (saf fonksiyonlar). */

/**
 * Kurucunun yazdığı TL tutarını kuruşa çevirir. Türkçe ("7.500", "7.500,50")
 * ve sade ("7500", "7500.5") yazımları kabul eder. Geçersizse null.
 */
export function parseTryAmount(input: string): number | null {
  const s = input.trim().replace(/\s|₺|TL/gi, "");
  if (!s) return null;
  let normalized: string;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s) || /^\d+,\d{1,2}$/.test(s)) {
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+(\.\d{1,2})?$/.test(s)) {
    normalized = s;
  } else {
    return null;
  }
  const value = Math.round(Number(normalized) * 100);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/** 750000 → "7500" / 750050 → "7500,50" (form alanı için) */
export function formatTryInput(amount: number): string {
  return amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2).replace(".", ",");
}

const TR_MAP: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u" };

/** "Risk Yönetimi & İşlem Planı" → "risk-yonetimi-islem-plani" */
export function slugify(input: string): string {
  return input
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (c) => TR_MAP[c] ?? TR_MAP[c.toLowerCase()] ?? c)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * ?bas=2026-10-01&bit=2026-10-31 → [from, to) aralığı (Türkiye saati, bitiş günü dahil).
 * Geçersiz/eksikse son 30 gün.
 */
export function parseDateRange(
  from: string | undefined,
  to: string | undefined,
  now = new Date(),
): { from: Date; to: Date; fromInput: string; toInput: string } {
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const istanbulDate = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);
  const toInput = to && day.test(to) ? to : istanbulDate(now);
  const fromInput =
    from && day.test(from) ? from : istanbulDate(new Date(now.getTime() - 29 * 86_400_000));
  // Türkiye UTC+3 (yaz saati yok).
  const start = new Date(`${fromInput}T00:00:00+03:00`);
  const end = new Date(new Date(`${toInput}T00:00:00+03:00`).getTime() + 86_400_000);
  return start < end
    ? { from: start, to: end, fromInput, toInput }
    : parseDateRange(undefined, undefined, now);
}

/** Oran: payda 0 ise null (UI'da "—"). */
export function rate(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}

export function formatRate(r: number | null): string {
  return r === null ? "—" : `%${(r * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
}

/**
 * Kurucunun yapıştırdığı video bağlantısını ders referansına çevirir:
 *   https://www.youtube.com/watch?v=ID · https://youtu.be/ID · /embed/ID · /shorts/ID → youtube:ID
 *   youtube:ID ve bunny:GUID olduğu gibi kalır. Tanınmayan değer aynen döner (doğrulama reddeder).
 */
export function normalizeVideoReference(input: string): string {
  const v = input.trim();
  if (!v || /^(youtube|bunny):/i.test(v)) return v;
  try {
    const url = new URL(v);
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id =
        url.searchParams.get("v") ??
        url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1] ??
        null;
    }
    return id ? `youtube:${id}` : v;
  } catch {
    return v;
  }
}
