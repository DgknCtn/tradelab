import { describe, expect, it } from "vitest";
import { checkoutFormSchema, normalizeTrPhone, safeNextPath } from "./checkout";

const valid = {
  firstName: " Ayşe ",
  lastName: "Yılmaz",
  city: "İzmir",
  address: "Örnek Mah. 1. Sok. No: 2",
  acceptContract: "on",
  idempotencyKey: "0f8fad5b-d9cb-469f-a165-70867728950e",
};

describe("checkoutFormSchema", () => {
  it("geçerli formu kabul eder, telefon boşsa yok sayar", () => {
    const r = checkoutFormSchema.parse({ ...valid, phone: "" });
    expect(r.firstName).toBe("Ayşe");
    expect(r.phone).toBeUndefined();
  });

  it("sözleşme onayı olmadan reddeder", () => {
    const r = checkoutFormSchema.safeParse({ ...valid, acceptContract: undefined });
    expect(r.success).toBe(false);
    expect(r.error!.issues[0].path).toEqual(["acceptContract"]);
  });

  it("geçersiz telefonu reddeder", () => {
    const r = checkoutFormSchema.safeParse({ ...valid, phone: "12345" });
    expect(r.error!.issues[0].path).toEqual(["phone"]);
  });
});

describe("normalizeTrPhone", () => {
  it("farklı yazımları +90 biçimine çevirir", () => {
    expect(normalizeTrPhone("0532 123 45 67")).toBe("+905321234567");
    expect(normalizeTrPhone("+90 (532) 123-4567")).toBe("+905321234567");
    expect(normalizeTrPhone("5321234567")).toBe("+905321234567");
    expect(normalizeTrPhone("0212 123 45 67")).toBeNull();
  });
});

describe("safeNextPath", () => {
  it("yalnız site içi göreli yolları kabul eder", () => {
    expect(safeNextPath("/checkout/birebir-mentorluk")).toBe("/checkout/birebir-mentorluk");
    expect(safeNextPath("//evil.com")).toBeUndefined();
    expect(safeNextPath("/\\evil.com")).toBeUndefined();
    expect(safeNextPath("https://evil.com")).toBeUndefined();
    expect(safeNextPath("/a/../../b")).toBeUndefined();
    expect(safeNextPath(null)).toBeUndefined();
  });
});
