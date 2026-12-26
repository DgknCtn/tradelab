# TradeLab — Yayına alma kontrol listesi

Sırayla ilerle. ⚠️ işaretli maddeler tamamlanmadan gerçek kullanıcıya açma.

## 1. Hesaplar ve alan adı

- [ ] **Alan adı** (ör. `tradelab.com.tr`).
- [ ] **Vercel** hesabı → GitHub reposunu (`DgknCtn/tradelab`) içe aktar. Hobby plan ücretsiz; ticari
      kullanım için Vercel koşullarını kontrol et (gerekirse Pro).
- [ ] Alan adını Vercel'e bağla (Settings → Domains).

## 2. E-posta (Resend) ⚠️

- [ ] Resend → Domains → alan adını ekle, verilen DNS kayıtlarını (SPF, DKIM) gir, doğrulanmasını bekle.
      Doğrulanmadan yalnız kendi adresine e-posta gidebilir.
- [ ] `EMAIL_FROM` = `TradeLab <merhaba@alanadin.com>` gibi doğrulanmış bir adres.

## 3. Ödeme (iyzico) ⚠️

- [ ] Sandbox: sandbox-merchant.iyzipay.com → API anahtarları → `.env` ile yerelde test et:
      başarılı ödeme, başarısız ödeme, webhook, panelden iade.
- [ ] Canlı üye işyeri başvurusu (eğitim/mentorluk kategorisinin kabulünü teyit et).
- [ ] iyzico panelinde bildirim (webhook) adresi: `https://alanadin/api/webhooks/payment`,
      webhook imza özelliği (V3) açık.
- [ ] Canlıda `IYZICO_BASE_URL=https://api.iyzipay.com`.

## 4. Vercel ortam değişkenleri (Production)

| Değişken                                                 | Not                                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                           | Supabase transaction pooler (6543). Vercel'de Supabase bağlantısı kuruluysa gerekmez: `POSTGRES_URL` kullanılır |
| `DIRECT_URL`                                             | Supabase session pooler (5432) — migration için                                                                 |
| `AUTH_SECRET`                                            | **Zorunlu.** `npx auth secret` ile yeni üret (yereldekini kullanma)                                             |
| `NEXT_PUBLIC_APP_URL`                                    | `https://alanadin` (e-posta bağlantıları ve ödeme callback'i bunu kullanır)                                     |
| `RESEND_API_KEY`, `EMAIL_FROM`                           | Bölüm 2                                                                                                         |
| `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` | Bölüm 3                                                                                                         |
| `CRON_SECRET`                                            | **Zorunlu.** `openssl rand -hex 32`; yoksa günlük e-postalar çalışmaz                                           |
| `ADMIN_EMAIL`                                            | Yönetim paneline girecek e-posta                                                                                |
| `BOOKING_URL`                                            | Opsiyonel: Cal.com/Calendly ilk görüşme bağlantısı                                                              |
| `BUNNY_STREAM_LIBRARY_ID`, `BUNNY_STREAM_TOKEN_KEY`      | Opsiyonel: Bunny ile video                                                                                      |
| `SENTRY_*`, `NEXT_PUBLIC_SENTRY_DSN`                     | Opsiyonel ama önerilir                                                                                          |

`ALLOW_FAKE_PAYMENTS` üretimde **tanımlanmamalı** (Vercel production'da zaten devre dışı).

## 5. Veritabanı

- Üretim dağıtımı migration ve seed'i kendisi çalıştırır (`vercel-build` → `scripts/vercel-prepare.ts`).
- [ ] `ADMIN_EMAIL` ile `npm run db:seed` → admin hesabı, ders taslakları ve taslak program.
      Panelden düzenlenmiş dersin üzerine yazmaz; yalnızca `[PLACEHOLDER]` metinleri doldurur.
- [ ] `/admin` sayfasındaki **Yayın kontrol listesi**nde zorunlu eksik kalmamalı.
- [ ] Ders taslakları (`scripts/seed-content.ts`) genel ilkelerdir; kurucu gözden geçirip kendi
      yöntemiyle panelden güncellemeli.
- [ ] ⚠️ Yedekleme kararı (bkz. `docs/QA.md` → Yedekleme).

## 6. İçerik ⚠️

- [ ] `/admin/kurslar`: 6 dersin gerçek başlık, özet, video ve metinleri; durum "Yayında".
- [ ] `/admin/program`: fiyat, süre, durum "Yayında".
- [ ] `src/content/landing.ts`: eğitmen biyografisi (yalnız doğrulanabilir bilgi), `[...]` alanları.
- [ ] `src/content/mentorship.ts`: görüşme sıklığı/süresi, materyaller, iade özeti, iletişim e-postası.
- [ ] `src/server/email/templates/lifecycle.ts`: `[X]` alanları, 3. gün e-postasının öğrenme notu.
- [ ] `src/content/legal.ts`: şirket unvanı, iletişim, tedarikçi listesi.

## 7. Hukuki ⚠️ (lansman engeli)

- [ ] KVKK aydınlatma metni, gizlilik/çerez politikası (çerez onayı gerekip gerekmediği dahil).
- [ ] Kullanım koşulları, ön bilgilendirme formu, mesafeli satış sözleşmesi, iptal/iade koşulları.
- [ ] Ticari elektronik ileti: kurs hatırlatmalarının izinsiz gönderilebilir "hizmet e-postası" sayılıp
      sayılmadığı; İYS kaydı gerekliliği.
- [ ] Eğitim / yatırım danışmanlığı sınırı ve risk açıklaması metni.
- [ ] Fatura: TCKN toplanmıyor (iyzico'ya varsayılan değer gidiyor) — e-arşiv fatura gereksinimini
      muhasebeciyle netleştir.
- [ ] Metin değişince `src/server/consent/policies.ts` içindeki sürümleri güncelle.

## 8. Yayın sonrası duman testi

- [ ] Instagram UTM'li bağlantıyla landing → kayıt → e-posta → giriş → ders tamamla.
- [ ] `/admin` panelinde kayıt, kaynak ve olayların göründüğünü kontrol et.
- [ ] Gerçek kartla küçük tutarlı test satın alma → onay e-postası → panelden iade.
- [ ] Ertesi gün cron'un çalıştığını Vercel → Cron Jobs ekranından kontrol et.

### Instagram bağlantıları

- Profil: `https://alanadin/?utm_source=instagram&utm_medium=bio`
- Story: `https://alanadin/?utm_source=instagram&utm_medium=story&utm_campaign=<kampanya>`
- Reels: `https://alanadin/?utm_source=instagram&utm_medium=reels&utm_content=<icerik>`
