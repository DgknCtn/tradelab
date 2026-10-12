import { describe, expect, it } from "vitest";
import { formDataToObject, leadFormSchema } from "./lead";

describe("leadFormSchema", () => {
  it("e-postayı normalize eder, boş opsiyonel alanları yok sayar", () => {
    const r = leadFormSchema.parse({
      email: "  Ali@Example.COM ",
      name: "",
      marketInterest: "",
      experienceLevel: "beginner",
    });
    expect(r).toEqual({
      email: "ali@example.com",
      experienceLevel: "beginner",
      marketingEmail: false,
    });
  });

  it("pazarlama izni yalnız açıkça işaretlenirse true olur", () => {
    expect(leadFormSchema.parse({ email: "a@b.co" }).marketingEmail).toBe(false);
    expect(leadFormSchema.parse({ email: "a@b.co", marketingEmail: "on" }).marketingEmail).toBe(
      true,
    );
  });

  it("geçersiz e-posta ve bilinmeyen piyasa değerini reddeder", () => {
    const r = leadFormSchema.safeParse({ email: "abc", marketInterest: "nft" });
    expect(r.success).toBe(false);
    const fields = r.error!.issues.map((i) => i.path[0]);
    expect(fields).toContain("email");
    expect(fields).toContain("marketInterest");
  });
});

describe("formDataToObject", () => {
  it("React'in iç $ACTION alanlarını dışarıda bırakır", () => {
    const fd = new FormData();
    fd.set("email", "a@b.co");
    fd.set("$ACTION_KEY", "k1");
    fd.set("$ACTION_1:0", "{}");
    expect(formDataToObject(fd)).toEqual({ email: "a@b.co" });
  });
});
