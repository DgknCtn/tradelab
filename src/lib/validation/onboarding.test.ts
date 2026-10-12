import { describe, expect, it } from "vitest";
import { onboardingFromFormData, onboardingSchema } from "./onboarding";

function fd(entries: [string, string][]) {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
}

describe("onboarding formu", () => {
  it("çoklu seçimleri dizi olarak okur ve doğrular", () => {
    const input = onboardingFromFormData(
      fd([
        ["goal", "Kendi işlem planımı yazılı hâle getirmek"],
        ["experience", "6m-2y"],
        ["markets", "forex"],
        ["markets", "crypto"],
        ["weeklyHours", "3-6"],
        ["availability", "weekday_evening"],
        ["availability", "weekend"],
        ["challenge", ""],
      ]),
    );
    const r = onboardingSchema.parse(input);
    expect(r.markets).toEqual(["forex", "crypto"]);
    expect(r.availability).toEqual(["weekday_evening", "weekend"]);
    expect(r.challenge).toBeUndefined();
  });

  it("eksik zorunlu alanları ve bilinmeyen değerleri reddeder", () => {
    const r = onboardingSchema.safeParse(
      onboardingFromFormData(
        fd([
          ["goal", "kısa"],
          ["markets", "nft"],
        ]),
      ),
    );
    const fields = new Set(r.error!.issues.map((i) => i.path[0]));
    for (const f of ["goal", "experience", "markets", "weeklyHours", "availability"]) {
      expect(fields.has(f)).toBe(true);
    }
  });
});
