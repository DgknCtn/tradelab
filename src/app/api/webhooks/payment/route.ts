import { NextResponse, type NextRequest } from "next/server";
import { getPaymentProvider } from "@/server/payments";
import { confirmPayment } from "@/server/payments/service";

/**
 * Sağlayıcı bildirimi. İmza doğrulanır (iyzico X-IYZ-SIGNATURE-V3), ardından sonuç
 * yine sağlayıcıdan sorgulanır. Tekrarlanan bildirimler idempotent işlenir.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 16_384) return new NextResponse(null, { status: 413 });

  const token = getPaymentProvider().parseWebhook(request.headers, raw);
  if (!token) return new NextResponse(null, { status: 401 });

  try {
    const outcome = await confirmPayment(token, "webhook");
    return NextResponse.json({ ok: true, result: outcome.kind });
  } catch (error) {
    console.error("[payments] webhook işlenemedi", error);
    // 5xx → sağlayıcı bildirimi daha sonra yeniden dener.
    return new NextResponse(null, { status: 500 });
  }
}
