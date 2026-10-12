import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/env";
import { withdrawCommunication } from "@/server/consent/withdraw";
import { verifyUnsubscribe } from "@/server/email/unsubscribe";

function params(request: NextRequest) {
  return Object.fromEntries(request.nextUrl.searchParams);
}

/** RFC 8058 tek tık abonelikten çıkma (e-posta istemcisinin List-Unsubscribe-Post isteği). */
export async function POST(request: NextRequest) {
  const v = verifyUnsubscribe(serverEnv().AUTH_SECRET ?? "dev-secret", params(request));
  if (!v) return new NextResponse(null, { status: 400 });
  await withdrawCommunication(v.userId, v.scope, "list_unsubscribe");
  return new NextResponse(null, { status: 200 });
}

/** Tarayıcıda açılırsa onay sayfasına yönlendir (GET hiçbir şeyi değiştirmez). */
export async function GET(request: NextRequest) {
  const url = new URL("/abonelik", request.nextUrl);
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url, 303);
}
