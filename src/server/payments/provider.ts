/**
 * Ödeme sağlayıcısı arayüzü. Uygulama yalnız bu arayüzü bilir; iyzico'dan
 * başka bir sağlayıcıya (ör. PayTR) geçiş yeni bir adaptör yazmakla sınırlı kalır.
 * Tutarlar her yerde kuruş (integer) cinsindendir.
 */

export type ProviderPaymentStatus = "succeeded" | "failed" | "pending";

export type CheckoutBuyer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  city: string;
  address: string;
  ip: string;
};

export type InitializeInput = {
  orderId: string;
  amount: number;
  currency: string;
  item: { id: string; name: string };
  buyer: CheckoutBuyer;
  callbackUrl: string;
};

export type InitializeResult = { token: string; redirectUrl: string };

export type RetrieveResult = {
  status: ProviderPaymentStatus;
  /** Ödeme başlatılırken dönen token; payments.provider_reference ile eşleşir. */
  reference: string;
  /** Sağlayıcının bildirdiği sipariş ID'si (iyzico basketId). */
  orderId?: string;
  paidAmount?: number;
  currency?: string;
  providerPaymentId?: string;
  failureReason?: string;
};

export type RefundInput = {
  providerPaymentId: string;
  amount: number;
  currency: string;
  ip: string;
  orderId: string;
};

export interface PaymentProvider {
  readonly id: string;
  initialize(input: InitializeInput): Promise<InitializeResult>;
  /** Sunucudan sunucuya sorgu: ödemenin tek güvenilir kaynağı budur. */
  retrieve(token: string): Promise<RetrieveResult>;
  refund(input: RefundInput): Promise<{ ok: true } | { ok: false; error: string }>;
  /** Webhook isteğini doğrular ve sorgulanacak token'ı döner; geçersizse null. */
  parseWebhook(headers: Headers, rawBody: string): string | null;
}

/** 150000 kuruş → "1500.00" */
export function formatMinorUnits(amount: number): string {
  return (amount / 100).toFixed(2);
}

/** "1500.0" | 1500 → 150000 kuruş */
export function parseMajorUnits(value: string | number | undefined | null): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) : undefined;
}
