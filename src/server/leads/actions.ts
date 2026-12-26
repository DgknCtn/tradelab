"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { safeNextPath } from "@/lib/validation/checkout";
import { formDataToObject, leadFormSchema, loginFormSchema } from "@/lib/validation/lead";
import { track } from "@/server/analytics/track";
import { signIn } from "@/server/auth";
import { consumeRateLimit, RATE_LIMITS } from "@/server/rate-limit";
import { clientIp, hashKey, trackingContext } from "@/server/request-context";
import { createLead } from "./register";

export type FormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** React 19 form action sonrası alanları sıfırlar; girilen değerler geri verilir. */
  values?: Record<string, string>;
};

const AFTER_LOGIN = "/kurs";
const VERIFY_PAGE = "/giris/e-posta-gonderildi";

const TOO_MANY: FormState = {
  status: "error",
  message: "Çok fazla deneme yapıldı. Lütfen birkaç dakika sonra tekrar dene.",
};

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}

/** Form gönderimini IP başına sınırlar; bağlantı gönderim limiti auth callback'inde. */
async function allowed(): Promise<boolean> {
  return consumeRateLimit(`form-ip:${hashKey(await clientIp())}`, RATE_LIMITS.authPerIp);
}

/** `sonra`: giriş sonrası dönülecek site içi yol (ör. checkout); yoksa kurs. */
async function sendMagicLink(email: string, next?: string): Promise<FormState> {
  try {
    const target: string = await signIn("resend", {
      email,
      redirectTo: safeNextPath(next) ?? AFTER_LOGIN,
      redirect: false,
    });
    // Auth.js ara adresine (/api/auth/verify-request) gitmek adres çubuğunda o adresi bırakıyordu;
    // doğrudan sayfaya gidilir. Diğer hedefler signIn callback'inin döndürdüğü durum sayfalarıdır.
    const url = new URL(target, "http://localhost");
    redirect(url.pathname.endsWith("/verify-request") ? VERIFY_PAGE : url.pathname + url.search);
  } catch (error) {
    unstable_rethrow(error); // başarılı akış redirect fırlatır
    console.error("[auth] giriş bağlantısı gönderilemedi", error);
    return {
      status: "error",
      message: "Giriş bağlantısı şu an gönderilemedi. Lütfen biraz sonra tekrar dene.",
    };
  }
  return { status: "idle" };
}

export async function registerLead(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formDataToObject(formData);
  const result = await registerLeadInner(values);
  return result.status === "error" ? { ...result, values } : result;
}

async function registerLeadInner(values: Record<string, string>): Promise<FormState> {
  const parsed = leadFormSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrors(parsed.error.issues) };
  }
  // Bot: başarılıymış gibi davran, hiçbir şey kaydetme.
  if (parsed.data.website) redirect(VERIFY_PAGE);

  if (!(await allowed())) return TOO_MANY;

  const ctx = await trackingContext();
  const { userId, isNew } = await createLead(parsed.data, ctx);
  if (isNew) {
    await track({
      name: "lead_form_completed",
      userId,
      anonymousId: ctx.anonymousId,
      attribution: ctx.attribution,
      properties: {
        market_interest: parsed.data.marketInterest ?? null,
        experience_level: parsed.data.experienceLevel ?? null,
        marketing_email: parsed.data.marketingEmail,
      },
    });
  }

  return sendMagicLink(parsed.data.email, values.sonra);
}

export async function requestLoginLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formDataToObject(formData);
  const parsed = loginFormSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrors(parsed.error.issues), values };
  }
  if (parsed.data.website) redirect(VERIFY_PAGE);
  if (!(await allowed())) return { ...TOO_MANY, values };
  const result = await sendMagicLink(parsed.data.email, values.sonra);
  return { ...result, values };
}
