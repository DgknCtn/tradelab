import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import {
  formatMinorUnits,
  parseMajorUnits,
  type InitializeInput,
  type InitializeResult,
  type PaymentProvider,
  type RefundInput,
  type RetrieveResult,
} from "./provider";

/**
 * iyzico Checkout Form adaptörü (REST, IYZWSv2 kimlik doğrulama).
 * Doküman: docs.iyzico.com → Authentication (HMACSHA256), Checkout Form, Webhook, Refund V2.
 */

export const IYZICO_SANDBOX_URL = "https://sandbox-api.iyzipay.com";

export type IyzicoConfig = { apiKey: string; secretKey: string; baseUrl: string };

/** Authorization: IYZWSv2 base64("apiKey:..&randomKey:..&signature:" + HMAC_SHA256_HEX(secret, rnd + path + body)) */
export function iyzicoAuthHeader(
  config: Pick<IyzicoConfig, "apiKey" | "secretKey">,
  randomKey: string,
  path: string,
  body: string,
): string {
  const signature = createHmac("sha256", config.secretKey)
    .update(randomKey + path + body)
    .digest("hex");
  const auth = `apiKey:${config.apiKey}&randomKey:${randomKey}&signature:${signature}`;
  return `IYZWSv2 ${Buffer.from(auth, "utf8").toString("base64")}`;
}

/** Webhook (HPP / Checkout Form) X-IYZ-SIGNATURE-V3 imzası. */
export function iyzicoWebhookSignature(
  secretKey: string,
  p: {
    iyziEventType: string;
    iyziPaymentId: string | number;
    token: string;
    paymentConversationId: string;
    status: string;
  },
): string {
  const key =
    secretKey + p.iyziEventType + p.iyziPaymentId + p.token + p.paymentConversationId + p.status;
  return createHmac("sha256", secretKey).update(key).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

type IyzicoResponse = {
  status: "success" | "failure";
  errorCode?: string;
  errorMessage?: string;
  [key: string]: unknown;
};

export class IyzicoProvider implements PaymentProvider {
  readonly id = "iyzico";

  constructor(private readonly config: IyzicoConfig) {}

  private async request(path: string, payload: Record<string, unknown>): Promise<IyzicoResponse> {
    const body = JSON.stringify(payload);
    const randomKey = `${Date.now()}${randomBytes(6).toString("hex")}`;
    const res = await fetch(`${this.config.baseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: iyzicoAuthHeader(this.config, randomKey, path, body),
        "x-iyzi-rnd": randomKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body,
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`iyzico HTTP ${res.status}`);
    return (await res.json()) as IyzicoResponse;
  }

  async initialize(input: InitializeInput): Promise<InitializeResult> {
    const price = formatMinorUnits(input.amount);
    const res = await this.request("/payment/iyzipos/checkoutform/initialize/auth/ecom", {
      locale: "tr",
      conversationId: input.orderId,
      price,
      paidPrice: price,
      currency: input.currency,
      basketId: input.orderId,
      paymentGroup: "PRODUCT",
      callbackUrl: input.callbackUrl,
      enabledInstallments: [1],
      buyer: {
        id: input.buyer.id,
        name: input.buyer.firstName,
        surname: input.buyer.lastName,
        email: input.buyer.email,
        ...(input.buyer.phone ? { gsmNumber: input.buyer.phone } : {}),
        // TCKN toplanmıyor (veri minimizasyonu); iyzico alanı zorunlu tuttuğu için
        // dokümandaki varsayılan değer gönderiliyor. Fatura gereksinimi hukuki onayla netleşmeli.
        identityNumber: "11111111111",
        registrationAddress: input.buyer.address,
        city: input.buyer.city,
        country: "Turkey",
        ip: input.buyer.ip,
      },
      billingAddress: {
        contactName: `${input.buyer.firstName} ${input.buyer.lastName}`,
        city: input.buyer.city,
        country: "Turkey",
        address: input.buyer.address,
      },
      basketItems: [
        {
          id: input.item.id,
          name: input.item.name,
          category1: "Eğitim",
          itemType: "VIRTUAL",
          price,
        },
      ],
    });

    if (res.status !== "success" || typeof res.token !== "string") {
      throw new Error(`iyzico başlatma hatası: ${res.errorCode ?? "?"} ${res.errorMessage ?? ""}`);
    }
    return { token: res.token, redirectUrl: String(res.paymentPageUrl) };
  }

  async retrieve(token: string): Promise<RetrieveResult> {
    const res = await this.request("/payment/iyzipos/checkoutform/auth/ecom/detail", {
      locale: "tr",
      token,
    });

    // API çağrısı başarısızsa ödeme hakkında karar verilmez; sonraki bildirim beklenir.
    if (res.status !== "success") {
      return {
        status: "pending",
        reference: token,
        failureReason: `${res.errorCode ?? ""} ${res.errorMessage ?? ""}`.trim(),
      };
    }

    const paymentStatus = String(res.paymentStatus ?? "");
    const fraudStatus = Number(res.fraudStatus ?? 1);
    let status: RetrieveResult["status"] = "pending";
    if (paymentStatus === "SUCCESS" && fraudStatus === 1) status = "succeeded";
    else if (paymentStatus === "FAILURE" || fraudStatus === -1) status = "failed";

    return {
      status,
      reference: token,
      orderId: typeof res.basketId === "string" ? res.basketId : undefined,
      paidAmount: parseMajorUnits(res.paidPrice as string | number | undefined),
      currency: typeof res.currency === "string" ? res.currency : undefined,
      providerPaymentId: res.paymentId != null ? String(res.paymentId) : undefined,
      failureReason:
        status === "failed" ? String(res.errorMessage ?? res.mdStatus ?? paymentStatus) : undefined,
    };
  }

  async refund(input: RefundInput) {
    const res = await this.request("/v2/payment/refund", {
      locale: "tr",
      conversationId: input.orderId,
      paymentId: input.providerPaymentId,
      price: formatMinorUnits(input.amount),
      currency: input.currency,
      ip: input.ip,
    });
    return res.status === "success"
      ? ({ ok: true } as const)
      : ({ ok: false, error: `${res.errorCode ?? ""} ${res.errorMessage ?? ""}`.trim() } as const);
  }

  parseWebhook(headers: Headers, rawBody: string): string | null {
    const signature = headers.get("x-iyz-signature-v3");
    if (!signature) return null;
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return null;
    }
    const { iyziEventType, iyziPaymentId, token, paymentConversationId, status } = body;
    if (typeof token !== "string") return null;
    const expected = iyzicoWebhookSignature(this.config.secretKey, {
      iyziEventType: String(iyziEventType ?? ""),
      iyziPaymentId: String(iyziPaymentId ?? ""),
      token,
      paymentConversationId: String(paymentConversationId ?? ""),
      status: String(status ?? ""),
    });
    return safeEqualHex(signature.toLowerCase(), expected) ? token : null;
  }
}
