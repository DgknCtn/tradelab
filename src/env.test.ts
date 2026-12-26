import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

const valid = { DATABASE_URL: "postgresql://user:pass@localhost:5432/tradelab" };

describe("parseServerEnv", () => {
  it("geçerli minimum ortamı kabul eder ve varsayılanları doldurur", () => {
    const env = parseServerEnv(valid);
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.ADMIN_EMAIL).toBeUndefined();
  });

  it("DATABASE_URL eksikse anlaşılır bir hata verir", () => {
    expect(() => parseServerEnv({})).toThrow(/DATABASE_URL/);
  });

  it("postgres dışı bir bağlantı adresini reddeder", () => {
    expect(() => parseServerEnv({ DATABASE_URL: "mysql://localhost/db" })).toThrow(/DATABASE_URL/);
  });

  it("boş string opsiyonel değişkenleri tanımsız sayar", () => {
    const env = parseServerEnv({ ...valid, ADMIN_EMAIL: "", SENTRY_DSN: "" });
    expect(env.ADMIN_EMAIL).toBeUndefined();
    expect(env.SENTRY_DSN).toBeUndefined();
  });

  it("EMAIL_FROM değerini saran tırnakları temizler", () => {
    const from = (v: string) => parseServerEnv({ ...valid, EMAIL_FROM: v }).EMAIL_FROM;
    expect(from('"TradeLab <a@b.com>" ')).toBe("TradeLab <a@b.com>");
    expect(from('"Trade, Lab" <a@b.com>')).toBe('"Trade, Lab" <a@b.com>');
  });

  it("kısa AUTH_SECRET değerini reddeder", () => {
    expect(() => parseServerEnv({ ...valid, AUTH_SECRET: "kisa" })).toThrow(/AUTH_SECRET/);
  });
});
