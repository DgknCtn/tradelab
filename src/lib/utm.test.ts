import { describe, expect, it } from "vitest";
import { deserializeAttribution, parseAttribution, serializeAttribution } from "./utm";

const now = new Date("2026-10-12T10:00:00Z");

describe("parseAttribution", () => {
  it("UTM parametrelerini okur ve kaynağı küçük harfe çevirir", () => {
    const url = new URL(
      "https://tradelab.app/?utm_source=Instagram&utm_medium=story&utm_campaign=ekim-risk",
    );
    expect(parseAttribution(url, null, now)).toEqual({
      utm_source: "instagram",
      utm_medium: "story",
      utm_campaign: "ekim-risk",
      landing_path: "/",
      first_seen_at: now.toISOString(),
    });
  });

  it("UTM yoksa Instagram referrer'ından kaynağı çıkarır", () => {
    const a = parseAttribution(new URL("https://tradelab.app/"), "https://l.instagram.com/", now);
    expect(a.utm_source).toBe("instagram");
    expect(a.referrer_host).toBe("l.instagram.com");
  });

  it("kendi alan adını referrer olarak kaydetmez", () => {
    const a = parseAttribution(new URL("https://tradelab.app/sss"), "https://tradelab.app/", now);
    expect(a.referrer_host).toBeUndefined();
    expect(a.landing_path).toBe("/sss");
  });

  it("tehlikeli karakterleri temizler ve uzunluğu sınırlar", () => {
    const url = new URL("https://tradelab.app/");
    url.searchParams.set("utm_campaign", `<script>"x"</script>${"a".repeat(300)}`);
    const a = parseAttribution(url, null, now);
    expect(a.utm_campaign).not.toMatch(/[<>"/]/);
    expect(a.utm_campaign!.length).toBeLessThanOrEqual(100);
  });
});

describe("attribution çerezi", () => {
  it("serialize/deserialize gidiş-dönüş yapar", () => {
    const a = parseAttribution(new URL("https://x.app/?utm_source=instagram"), null, now);
    expect(deserializeAttribution(serializeAttribution(a))).toEqual(a);
  });

  it("bozuk veya beklenmeyen içeriği reddeder", () => {
    expect(deserializeAttribution("%%%")).toBeUndefined();
    expect(deserializeAttribution(encodeURIComponent("[1,2]"))).toBeUndefined();
    expect(
      deserializeAttribution(encodeURIComponent(JSON.stringify({ utm_source: "ig", evil: "x" }))),
    ).toEqual({ utm_source: "ig" });
  });
});
