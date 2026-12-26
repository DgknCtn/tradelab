import { describe, expect, it } from "vitest";
import { filled, isPlaceholder } from "./placeholder";

describe("isPlaceholder", () => {
  it("köşeli parantezli alanları yakalar", () => {
    for (const v of ["[Ad Soyad]", "Haftada [X] saat", "[PLACEHOLDER] Ders özeti."])
      expect(isPlaceholder(v)).toBe(true);
  });
  it("markdown bağlantısı, görev kutusu ve düz metni yer tutucu saymaz", () => {
    for (const v of [
      "[kaynak](https://example.com)",
      "- [ ] yaz\n- [x] oku",
      "Düz metin",
      "",
      null,
    ])
      expect(isPlaceholder(v)).toBe(false);
  });
});

describe("filled", () => {
  it("yalnız dolu değeri döner", () => {
    expect(filled("Merhaba")).toBe("Merhaba");
    expect(filled("[Ad]")).toBeNull();
    expect(filled(null)).toBeNull();
  });
});
