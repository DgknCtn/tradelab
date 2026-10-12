import { createHash } from "node:crypto";

/**
 * lessons.content_reference → gömülebilir oynatıcı adresi.
 *   "youtube:<11 karakter id>"  liste dışı YouTube videosu (ücretsiz, erişim kontrolü yok)
 *   "bunny:<video guid>"        Bunny Stream, süreli imzalı adres (erişim kontrollü)
 * Tanınmayan veya yapılandırılmamış referans için null döner (ders metinle devam eder).
 */

export type VideoEmbed = { provider: "youtube" | "bunny"; src: string };
export type BunnyConfig = { libraryId?: string; tokenKey?: string };

const YOUTUBE_ID = /^[\w-]{11}$/;
const BUNNY_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** İmzalı Bunny adresinin geçerlilik süresi. */
export const BUNNY_TOKEN_TTL_SECONDS = 4 * 60 * 60;

export function resolveVideoEmbed(
  reference: string | null | undefined,
  bunny: BunnyConfig,
  now = new Date(),
): VideoEmbed | null {
  if (!reference) return null;
  const sep = reference.indexOf(":");
  if (sep < 0) return null;
  const provider = reference.slice(0, sep);
  const id = reference.slice(sep + 1).trim();

  if (provider === "youtube" && YOUTUBE_ID.test(id)) {
    // nocookie alan adı: video oynatılana kadar izleme çerezi yazılmaz.
    return {
      provider,
      src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
    };
  }

  if (provider === "bunny" && BUNNY_ID.test(id) && bunny.libraryId && bunny.tokenKey) {
    const expires = Math.floor(now.getTime() / 1000) + BUNNY_TOKEN_TTL_SECONDS;
    // Bunny Stream embed token: SHA256_HEX(token_key + video_id + expires)
    const token = createHash("sha256").update(`${bunny.tokenKey}${id}${expires}`).digest("hex");
    const params = new URLSearchParams({ token, expires: String(expires), preload: "false" });
    return {
      provider,
      src: `https://iframe.mediadelivery.net/embed/${bunny.libraryId}/${id}?${params}`,
    };
  }

  return null;
}
