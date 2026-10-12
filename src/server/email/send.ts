import "server-only";
import { serverEnv } from "@/env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Pazarlama e-postalarında zorunlu: tek tıkla abonelikten çıkma adresi. */
  unsubscribeUrl?: string;
};

/**
 * Sağlayıcıdan bağımsız gönderim noktası. Şimdilik Resend REST API;
 * sağlayıcı değişirse yalnız bu dosya değişir.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  const env = serverEnv();

  if (!env.RESEND_API_KEY) {
    if (env.NODE_ENV === "production") throw new Error("RESEND_API_KEY tanımlı değil");
    // Geliştirmede anahtar yoksa e-postayı konsola yaz.
    console.info(`[email:dev] ${message.to} — ${message.subject}\n${message.text}`);
    return;
  }

  const headers: Record<string, string> = {};
  if (message.unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${message.unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      headers,
    }),
  });

  if (!res.ok) {
    throw new Error(`E-posta gönderilemedi (${res.status}): ${await res.text()}`);
  }
}
