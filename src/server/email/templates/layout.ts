/** E-posta HTML'i için kaçış: kullanıcı kaynaklı değerler her zaman bundan geçer. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Tasarım yönü A ("Defter") renkleriyle sade, tablo tabanlı e-posta iskeleti. */
export function emailLayout({
  preheader,
  body,
  footerLinks = [],
}: {
  preheader: string;
  body: string;
  /** Alt bilgideki bağlantılar (ör. abonelikten çıkma). */
  footerLinks?: { href: string; label: string }[];
}): string {
  const links = footerLinks
    .map((l) => `<a href="${escapeHtml(l.href)}" style="color:#6b7280">${escapeHtml(l.label)}</a>`)
    .join(" · ");
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#faf7f2;font-family:Arial,Helvetica,sans-serif;color:#1f2a37">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e8e1d6;border-radius:12px">
<tr><td style="padding:28px 28px 8px;font-family:Georgia,serif;font-size:22px;font-weight:bold">TradeLab</td></tr>
<tr><td style="padding:8px 28px 28px;font-size:15px;line-height:1.6">${body}</td></tr>
</table>
<p style="max-width:480px;font-size:12px;color:#6b7280;line-height:1.5;margin:16px 0 0">
TradeLab içerikleri eğitim amaçlıdır; yatırım tavsiyesi değildir.${links ? `<br>${links}` : ""}</p>
</td></tr></table></body></html>`;
}

export function emailButton(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:#1f5f4a;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:10px">${escapeHtml(label)}</a>`;
}
