import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { BUNNY_TOKEN_TTL_SECONDS, resolveVideoEmbed } from "./embed";

const now = new Date("2026-10-12T10:00:00Z");
const guid = "0f8fad5b-d9cb-469f-a165-70867728950e";
const bunny = { libraryId: "12345", tokenKey: "gizli-anahtar" };

describe("resolveVideoEmbed", () => {
  it("YouTube referansını nocookie embed adresine çevirir", () => {
    expect(resolveVideoEmbed("youtube:dQw4w9WgXcQ", {}, now)?.src).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1",
    );
  });

  it("Bunny referansını süreli imzalı adrese çevirir", () => {
    const embed = resolveVideoEmbed(`bunny:${guid}`, bunny, now)!;
    const url = new URL(embed.src);
    const expires = Math.floor(now.getTime() / 1000) + BUNNY_TOKEN_TTL_SECONDS;
    expect(url.pathname).toBe(`/embed/12345/${guid}`);
    expect(url.searchParams.get("expires")).toBe(String(expires));
    expect(url.searchParams.get("token")).toBe(
      createHash("sha256").update(`gizli-anahtar${guid}${expires}`).digest("hex"),
    );
  });

  it("yapılandırma yoksa veya referans geçersizse null döner", () => {
    expect(resolveVideoEmbed(`bunny:${guid}`, {}, now)).toBeNull();
    expect(resolveVideoEmbed("youtube:../../x", {}, now)).toBeNull();
    expect(resolveVideoEmbed("vimeo:123", {}, now)).toBeNull();
    expect(resolveVideoEmbed("[PLACEHOLDER]", {}, now)).toBeNull();
    expect(resolveVideoEmbed(null, {}, now)).toBeNull();
  });
});
