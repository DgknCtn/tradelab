import { NextResponse, type NextRequest } from "next/server";
import {
  ANONYMOUS_ID_COOKIE,
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE,
  parseAttribution,
  serializeAttribution,
} from "@/lib/utm";

/**
 * İlk ziyarette anonim kimlik ve ilk temas (UTM) çerezlerini yazar.
 * Mevcut çerezlere dokunmaz: kaynak bilgisi "first-touch" olarak korunur.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const secure = request.nextUrl.protocol === "https:";
  const base = { httpOnly: true, sameSite: "lax" as const, secure, path: "/" };

  if (!request.cookies.has(ANONYMOUS_ID_COOKIE)) {
    response.cookies.set(ANONYMOUS_ID_COOKIE, crypto.randomUUID(), {
      ...base,
      maxAge: ATTRIBUTION_MAX_AGE,
    });
  }

  if (!request.cookies.has(ATTRIBUTION_COOKIE)) {
    const attribution = parseAttribution(request.nextUrl, request.headers.get("referer"));
    response.cookies.set(ATTRIBUTION_COOKIE, serializeAttribution(attribution), {
      ...base,
      maxAge: ATTRIBUTION_MAX_AGE,
    });
  }

  return response;
}

export const config = {
  matcher: [
    // Yalnız sayfa istekleri: API, Next.js dosyaları ve uzantılı statik dosyalar hariç.
    {
      source: "/((?!api|_next/static|_next/image|monitoring|.*\\..*).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
