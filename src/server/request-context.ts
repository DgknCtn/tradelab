import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { serverEnv } from "@/env";
import { ANONYMOUS_ID_COOKIE, ATTRIBUTION_COOKIE, deserializeAttribution } from "@/lib/utm";

/** Ham değer saklamadan karşılaştırılabilir anahtar üretir (IP, e-posta). */
export function hashKey(value: string): string {
  return createHash("sha256")
    .update(`${serverEnv().AUTH_SECRET ?? "dev"}:${value}`)
    .digest("hex")
    .slice(0, 32);
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Proxy'nin yazdığı anonim kimlik ve ilk temas çerezleri. */
export async function trackingContext() {
  const c = await cookies();
  return {
    anonymousId: c.get(ANONYMOUS_ID_COOKIE)?.value,
    attribution: deserializeAttribution(c.get(ATTRIBUTION_COOKIE)?.value),
  };
}
