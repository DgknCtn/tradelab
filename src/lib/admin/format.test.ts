import { describe, expect, it } from "vitest";
import {
  formatRate,
  formatTryInput,
  normalizeVideoReference,
  parseDateRange,
  parseTryAmount,
  rate,
  slugify,
  SLUG_PATTERN,
} from "./format";

describe("parseTryAmount", () => {
  it("Türkçe ve sade yazımları kuruşa çevirir", () => {
    expect(parseTryAmount("7.500")).toBe(750000);
    expect(parseTryAmount("7.500,50")).toBe(750050);
    expect(parseTryAmount("7500")).toBe(750000);
    expect(parseTryAmount("7500,5")).toBe(750050);
    expect(parseTryAmount("7500.25")).toBe(750025);
    expect(parseTryAmount("₺ 12.000 TL")).toBe(1200000);
  });

  it("belirsiz veya geçersiz değerleri reddeder", () => {
    expect(parseTryAmount("")).toBeNull();
    expect(parseTryAmount("abc")).toBeNull();
    expect(parseTryAmount("-5")).toBeNull();
    expect(parseTryAmount("7,500.00")).toBeNull();
  });

  it("form değerine geri çevirir", () => {
    expect(formatTryInput(750000)).toBe("7500");
    expect(formatTryInput(750050)).toBe("7500,50");
    expect(parseTryAmount(formatTryInput(750050))).toBe(750050);
  });
});

describe("slugify", () => {
  it("Türkçe karakterleri dönüştürür ve geçerli slug üretir", () => {
    const s = slugify("Risk Yönetimi & İşlem Planı: Giriş!");
    expect(s).toBe("risk-yonetimi-islem-plani-giris");
    expect(SLUG_PATTERN.test(s)).toBe(true);
    expect(slugify("ÇĞÖŞÜ çğöşü")).toBe("cgosu-cgosu");
  });
});

describe("parseDateRange", () => {
  const now = new Date("2026-10-12T10:00:00Z");

  it("varsayılan olarak son 30 günü (bugün dahil) verir", () => {
    const r = parseDateRange(undefined, undefined, now);
    expect(r.fromInput).toBe("2026-09-13");
    expect(r.toInput).toBe("2026-10-12");
    expect(r.to.toISOString()).toBe("2026-10-12T21:00:00.000Z");
  });

  it("bitiş gününü dahil eder ve ters aralığı reddeder", () => {
    const r = parseDateRange("2026-10-01", "2026-10-01", now);
    expect(r.from.toISOString()).toBe("2026-09-30T21:00:00.000Z");
    expect(r.to.toISOString()).toBe("2026-10-01T21:00:00.000Z");
    expect(parseDateRange("2026-10-05", "2026-10-01", now).toInput).toBe("2026-10-12");
  });
});

describe("rate", () => {
  it("payda 0 ise null döner", () => {
    expect(rate(1, 0)).toBeNull();
    expect(formatRate(rate(1, 0))).toBe("—");
    expect(formatRate(rate(1, 3))).toBe("%33,3");
  });
});

describe("normalizeVideoReference", () => {
  it("YouTube bağlantılarını youtube:ID biçimine çevirir", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=10s",
      "https://youtu.be/aqz-KE-bpKQ?si=x",
      "https://www.youtube.com/embed/aqz-KE-bpKQ",
      "https://youtube.com/shorts/aqz-KE-bpKQ",
      "https://m.youtube.com/watch?v=aqz-KE-bpKQ",
    ]) {
      expect(normalizeVideoReference(url)).toBe("youtube:aqz-KE-bpKQ");
    }
  });

  it("hazır referansları ve tanınmayan değerleri değiştirmez", () => {
    expect(normalizeVideoReference(" youtube:aqz-KE-bpKQ ")).toBe("youtube:aqz-KE-bpKQ");
    expect(normalizeVideoReference("https://vimeo.com/123")).toBe("https://vimeo.com/123");
    expect(normalizeVideoReference("")).toBe("");
  });
});
