import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/env";
import { confirmPayment } from "@/server/payments/service";

/**
 * Ödeme sayfası (iyzico) kullanıcının tarayıcısını buraya POST eder (form: token).
 * Bu istek kanıt değildir: sonuç confirmPayment içinde sağlayıcıdan sorgulanır.
 */
export async function POST(request: NextRequest) {
  const base = serverEnv().NEXT_PUBLIC_APP_URL;
  let token: FormDataEntryValue | null = null;
  try {
    token = (await request.formData()).get("token");
  } catch {
    // geçersiz gövde
  }
  if (typeof token !== "string" || token.length > 2048) {
    return NextResponse.redirect(`${base}/mentorluk`, 303);
  }

  try {
    const outcome = await confirmPayment(token, "callback");
    if (outcome.kind !== "ignored") {
      return NextResponse.redirect(`${base}/checkout/sonuc?siparis=${outcome.orderId}`, 303);
    }
  } catch (error) {
    console.error("[payments] callback işlenemedi", error);
  }
  return NextResponse.redirect(`${base}/mentorluk?odeme=hata`, 303);
}
