import { describe, expect, it } from "vitest";
import { appUrl, databaseUrls } from "./deploy-env";

describe("databaseUrls", () => {
  it("Supabase bağlantısının adreslerini elle tanımlananlara tercih eder", () => {
    const r = databaseUrls({
      DATABASE_URL: "postgres://eski/db",
      POSTGRES_URL: "postgres://yeni:6543/db?sslmode=require&supa=x",
      POSTGRES_URL_NON_POOLING: "postgres://yeni:5432/db?sslmode=require",
    });
    expect(r.DATABASE_URL).toBe(
      "postgres://yeni:6543/db?sslmode=require&supa=x&uselibpqcompat=true",
    );
    expect(r.DIRECT_URL).toBe("postgres://yeni:5432/db?sslmode=require&uselibpqcompat=true");
  });

  it("bağlantı yoksa elle tanımlanan adresleri aynen kullanır", () => {
    expect(
      databaseUrls({ DATABASE_URL: "postgres://a/db", DIRECT_URL: "postgres://b/db" }),
    ).toEqual({ DATABASE_URL: "postgres://a/db", DIRECT_URL: "postgres://b/db" });
  });
});

describe("appUrl", () => {
  it("açık tanım > Vercel üretim alan adı > yerel", () => {
    const vercel = { VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "a.vercel.app" };
    expect(appUrl({ ...vercel, NEXT_PUBLIC_APP_URL: "https://b.com" })).toBe("https://b.com");
    expect(appUrl(vercel)).toBe("https://a.vercel.app");
    expect(appUrl({ ...vercel, VERCEL_ENV: "preview" })).toBe("http://localhost:3000");
  });
});
