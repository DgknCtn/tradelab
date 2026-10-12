import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { FakeProvider } from "./fake";
import { IyzicoProvider, iyzicoAuthHeader, iyzicoWebhookSignature } from "./iyzico";
import { formatMinorUnits, parseMajorUnits } from "./provider";

describe("tutar dönüşümü", () => {
  it("kuruşu iyzico fiyat biçimine çevirir ve geri okur", () => {
    expect(formatMinorUnits(150000)).toBe("1500.00");
    expect(formatMinorUnits(1999)).toBe("19.99");
    expect(parseMajorUnits("1500.0")).toBe(150000);
    expect(parseMajorUnits(19.99)).toBe(1999);
    expect(parseMajorUnits(undefined)).toBeUndefined();
    expect(parseMajorUnits("abc")).toBeUndefined();
  });
});

describe("iyzico IYZWSv2", () => {
  it("dokümandaki formatta Authorization başlığı üretir", () => {
    const header = iyzicoAuthHeader(
      { apiKey: "api-key", secretKey: "secret-key" },
      "123456789",
      "/payment/test",
      '{"locale":"tr"}',
    );
    expect(header.startsWith("IYZWSv2 ")).toBe(true);
    const decoded = Buffer.from(header.slice("IYZWSv2 ".length), "base64").toString("utf8");
    const signature = createHmac("sha256", "secret-key")
      .update('123456789/payment/test{"locale":"tr"}')
      .digest("hex");
    expect(decoded).toBe(`apiKey:api-key&randomKey:123456789&signature:${signature}`);
  });
});

describe("iyzico webhook imzası (V3)", () => {
  const provider = new IyzicoProvider({
    apiKey: "api-key",
    secretKey: "secret-key",
    baseUrl: "https://sandbox-api.iyzipay.com",
  });
  const body = {
    iyziEventType: "CHECKOUT_FORM_AUTH",
    iyziPaymentId: 12345,
    token: "tok-1",
    paymentConversationId: "order-1",
    status: "SUCCESS",
  };

  it("geçerli imzayı kabul edip token'ı döner", () => {
    const sig = iyzicoWebhookSignature("secret-key", body);
    const headers = new Headers({ "X-IYZ-SIGNATURE-V3": sig });
    expect(provider.parseWebhook(headers, JSON.stringify(body))).toBe("tok-1");
  });

  it("imzasız, yanlış imzalı veya değiştirilmiş isteği reddeder", () => {
    const sig = iyzicoWebhookSignature("secret-key", body);
    expect(provider.parseWebhook(new Headers(), JSON.stringify(body))).toBeNull();
    expect(
      provider.parseWebhook(
        new Headers({ "X-IYZ-SIGNATURE-V3": "00".repeat(32) }),
        JSON.stringify(body),
      ),
    ).toBeNull();
    const tampered = JSON.stringify({ ...body, token: "baska-token" });
    expect(provider.parseWebhook(new Headers({ "X-IYZ-SIGNATURE-V3": sig }), tampered)).toBeNull();
  });
});

describe("sahte sağlayıcı", () => {
  const fake = new FakeProvider("test-secret-that-is-long-enough", "http://localhost:3000");
  const input = {
    orderId: "order-1",
    amount: 150000,
    currency: "TRY",
    item: { id: "p1", name: "Mentorluk" },
    buyer: {
      id: "u1",
      email: "a@b.co",
      firstName: "A",
      lastName: "B",
      city: "İstanbul",
      address: "Adres",
      ip: "127.0.0.1",
    },
    callbackUrl: "http://localhost:3000/api/payments/callback",
  };

  it("başarılı sonucu imzalı token'dan okur", async () => {
    const { token: reference, redirectUrl } = await fake.initialize(input);
    const pageToken = new URL(redirectUrl).searchParams.get("token")!;
    const outcome = fake.outcomeToken(pageToken, "success")!;
    expect(await fake.retrieve(outcome)).toMatchObject({
      status: "succeeded",
      reference,
      orderId: "order-1",
      paidAmount: 150000,
    });
  });

  it("sonuçsuz token beklemede kalır, sahte token reddedilir", async () => {
    const { redirectUrl } = await fake.initialize(input);
    const pageToken = new URL(redirectUrl).searchParams.get("token")!;
    expect((await fake.retrieve(pageToken)).status).toBe("pending");

    const [body] = pageToken.split(".");
    const forged = `${Buffer.from(
      JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url").toString()), r: "success" }),
    ).toString("base64url")}.sahte-imza`;
    expect(await fake.retrieve(forged)).toMatchObject({ status: "pending", reference: "" });
  });
});
