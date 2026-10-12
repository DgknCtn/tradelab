import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  InitializeInput,
  InitializeResult,
  PaymentProvider,
  RefundInput,
  RetrieveResult,
} from "./provider";

/**
 * Yalnız geliştirme için sahte sağlayıcı (iyzico anahtarları yokken uçtan uca test).
 * Durumsuzdur: token'lar AUTH_SECRET ile imzalanır, sahte ödeme sayfası sonucu
 * imzalı yeni bir token'la callback'e gönderir. Üretimde kullanılamaz (bkz. index.ts).
 */

type FakeToken = { t: string; o: string; a: number; c: string; r?: "success" | "failure" };

export class FakeProvider implements PaymentProvider {
  readonly id = "fake";

  constructor(
    private readonly secret: string,
    private readonly appUrl: string,
  ) {}

  sign(payload: FakeToken): string {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const mac = createHmac("sha256", this.secret).update(body).digest("base64url");
    return `${body}.${mac}`;
  }

  verify(token: string): FakeToken | null {
    const [body, mac] = token.split(".");
    if (!body || !mac) return null;
    const expected = createHmac("sha256", this.secret).update(body).digest("base64url");
    const a = Buffer.from(mac);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    try {
      return JSON.parse(Buffer.from(body, "base64url").toString()) as FakeToken;
    } catch {
      return null;
    }
  }

  async initialize(input: InitializeInput): Promise<InitializeResult> {
    const reference = `fake-${crypto.randomUUID()}`;
    const token = this.sign({ t: reference, o: input.orderId, a: input.amount, c: input.currency });
    return {
      token: reference,
      redirectUrl: `${this.appUrl}/checkout/sahte-odeme?token=${encodeURIComponent(token)}`,
    };
  }

  /** Sahte ödeme sayfasının "başarılı/başarısız" butonları için imzalı sonuç token'ı. */
  outcomeToken(pageToken: string, outcome: "success" | "failure"): string | null {
    const data = this.verify(pageToken);
    return data ? this.sign({ ...data, r: outcome }) : null;
  }

  async retrieve(token: string): Promise<RetrieveResult> {
    const data = this.verify(token);
    if (!data) return { status: "pending", reference: "", failureReason: "invalid_token" };
    return {
      status: data.r === "success" ? "succeeded" : data.r === "failure" ? "failed" : "pending",
      reference: data.t,
      orderId: data.o,
      paidAmount: data.r === "success" ? data.a : undefined,
      currency: data.c,
      providerPaymentId: data.r === "success" ? `fakepay-${data.t}` : undefined,
      failureReason: data.r === "failure" ? "Kart reddedildi (sahte)" : undefined,
    };
  }

  async refund(input: RefundInput) {
    return input.providerPaymentId.startsWith("fakepay-")
      ? ({ ok: true } as const)
      : ({ ok: false, error: "Sahte sağlayıcıya ait olmayan ödeme" } as const);
  }

  parseWebhook(_headers: Headers, rawBody: string): string | null {
    try {
      const { token } = JSON.parse(rawBody) as { token?: unknown };
      return typeof token === "string" && this.verify(token) ? token : null;
    } catch {
      return null;
    }
  }
}
