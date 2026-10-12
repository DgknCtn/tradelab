import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/env";
import { expireStaleOrders, processDueEmails, purgeExpiredRecords } from "@/server/email/jobs";

/**
 * Günlük bakım (Vercel Cron, Hobby planında günde bir kez):
 * zamanı gelen e-postalar + başarısız gönderimlerin tekrarı + terk edilmiş siparişler + tablo bakımı.
 * Anlık e-postalar (sipariş onayı, kurs tamamlandı) olay anında gönderilir; bu yalnız yedek.
 *
 * Geliştirmede zaman simülasyonu: /api/cron/daily?now=2026-10-20T09:00:00Z
 */
export async function GET(request: NextRequest) {
  const env = serverEnv();
  const auth = request.headers.get("authorization");
  if (env.CRON_SECRET ? auth !== `Bearer ${env.CRON_SECRET}` : env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 401 });
  }

  const nowParam = request.nextUrl.searchParams.get("now");
  const now =
    nowParam && env.NODE_ENV !== "production" && !Number.isNaN(Date.parse(nowParam))
      ? new Date(nowParam)
      : new Date();

  const totals = { claimed: 0, sent: 0, cancelled: 0, failed: 0 };
  // Fonksiyon süresini aşmamak için en fazla 10 parti (500 e-posta).
  for (let batch = 0; batch < 10; batch++) {
    const r = await processDueEmails({ now, limit: 50 });
    for (const k of Object.keys(totals) as (keyof typeof totals)[]) totals[k] += r[k];
    if (r.claimed < 50) break;
  }
  const expiredOrders = await expireStaleOrders(now);
  const purged = await purgeExpiredRecords(now);

  return NextResponse.json({ now: now.toISOString(), emails: totals, expiredOrders, purged });
}
