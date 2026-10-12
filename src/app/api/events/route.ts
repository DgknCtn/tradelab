import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { track } from "@/server/analytics/track";
import { auth } from "@/server/auth";
import { enqueueMentorshipFollowup } from "@/server/email/jobs";
import { advanceLeadStage } from "@/server/leads/stage";
import { consumeRateLimit, RATE_LIMITS } from "@/server/rate-limit";
import { clientIp, hashKey, trackingContext } from "@/server/request-context";

/** İstemciden yalnız bu olaylar kabul edilir; diğerleri sunucuda üretilir. */
const CLIENT_EVENTS = ["landing_page_view", "lead_form_started", "mentorship_page_viewed"] as const;

const bodySchema = z.object({
  name: z.enum(CLIENT_EVENTS),
  path: z.string().max(200).optional(),
});

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 1024) return new NextResponse(null, { status: 413 });

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(JSON.parse(raw));
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  if (!(await consumeRateLimit(`ev:${hashKey(await clientIp())}`, RATE_LIMITS.eventsPerIp))) {
    return new NextResponse(null, { status: 429 });
  }

  const ctx = await trackingContext();
  // Giriş yapmış kullanıcının olayları hesabına bağlanır (huni: lead → müşteri).
  const userId = (await auth())?.user?.id ?? null;
  if (userId && body.name === "mentorship_page_viewed") {
    await advanceLeadStage(userId, "mentorship_viewed");
    // Pazarlama takibi: gönderim anında izin ve müşteri durumu kontrol edilir.
    await enqueueMentorshipFollowup(userId);
  }
  await track({
    name: body.name,
    userId,
    anonymousId: ctx.anonymousId,
    attribution: ctx.attribution,
    properties: body.path ? { path: body.path } : undefined,
  });
  return new NextResponse(null, { status: 204 });
}
