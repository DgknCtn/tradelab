import { describe, expect, it } from "vitest";
import { communicationSchema, isDeleteConfirmed, profileFormSchema } from "./account";

describe("profileFormSchema", () => {
  it("boş alanları tanımsız sayar", () => {
    expect(profileFormSchema.parse({ name: "", marketInterest: "", experienceLevel: "" })).toEqual({
      name: undefined,
      marketInterest: undefined,
      experienceLevel: undefined,
    });
  });

  it("bilinmeyen piyasayı ve fazladan alanları kabul etmez", () => {
    expect(profileFormSchema.safeParse({ marketInterest: "altin" }).success).toBe(false);
    expect(profileFormSchema.parse({ name: " Ada ", role: "admin" })).toEqual({ name: "Ada" });
  });
});

describe("communicationSchema", () => {
  it("yalnız bilinen kapsamları kabul eder", () => {
    expect(communicationSchema.safeParse({ scope: "marketing", enabled: true }).success).toBe(true);
    expect(communicationSchema.safeParse({ scope: "whatsapp", enabled: true }).success).toBe(false);
  });
});

describe("isDeleteConfirmed", () => {
  it("Türkçe büyük/küçük harfi tanır", () => {
    for (const v of ["SİL", "sil", " Sil "]) expect(isDeleteConfirmed(v)).toBe(true);
  });
  it("başka değerleri reddeder", () => {
    for (const v of ["", "silme", "evet", null, undefined])
      expect(isDeleteConfirmed(v)).toBe(false);
  });
});
