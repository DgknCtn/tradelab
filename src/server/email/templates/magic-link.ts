import { emailButton, emailLayout, escapeHtml } from "./layout";

export function magicLinkEmail({ url, expiresInHours }: { url: string; expiresInHours: number }) {
  const subject = "TradeLab giriş bağlantın";
  const html = emailLayout({
    preheader: "Tek tıkla giriş yap ve kursa başla.",
    body: `<p style="margin:0 0 16px">Merhaba,</p>
<p style="margin:0 0 24px">TradeLab hesabına giriş yapmak için aşağıdaki butona dokun. Bu bağlantı ${expiresInHours} saat geçerlidir ve yalnızca bir kez kullanılabilir.</p>
<p style="margin:0 0 24px">${emailButton(url, "Giriş Yap")}</p>
<p style="margin:0 0 8px;font-size:13px;color:#6b7280">Buton çalışmazsa bu adresi tarayıcına yapıştır:</p>
<p style="margin:0 0 24px;font-size:13px;word-break:break-all"><a href="${escapeHtml(url)}" style="color:#1f5f4a">${escapeHtml(url)}</a></p>
<p style="margin:0;font-size:13px;color:#6b7280">Bu isteği sen yapmadıysan e-postayı yok sayabilirsin; hesabına erişim verilmez.</p>`,
  });
  const text = `TradeLab hesabına giriş yapmak için bu bağlantıyı aç (${expiresInHours} saat geçerli, tek kullanımlık):\n\n${url}\n\nBu isteği sen yapmadıysan e-postayı yok sayabilirsin.`;
  return { subject, html, text };
}
