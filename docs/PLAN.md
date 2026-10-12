# TradeLab — MVP Uygulama Planı

## Durum (2026-10-12, M6 sonrası)

| Aşama                             | Durum          | Not                                                                                 |
| --------------------------------- | -------------- | ----------------------------------------------------------------------------------- |
| M0 — İskelet                      | ✅ Tamamlandı  | Next.js 16 + Drizzle + Sentry + CI; şema ve seed Supabase'e uygulandı               |
| M1 — Landing + Kayıt + Analitik   | ✅ Tamamlandı  | Uçtan uca test edildi (UTM → kayıt → magic link → giriş → olaylar/izinler DB'de)    |
| M2 — Mini kurs                    | ✅ Tamamlandı  | 6 ders tamamlanınca course_completed üretildiği uçtan uca test edildi               |
| M3 — Mentorluk + Checkout + Ödeme | 🟡 Kodda tamam | Sahte sağlayıcıyla uçtan uca test edildi; **iyzico sandbox testi anahtar bekliyor** |
| M4 — Onboarding + E-posta         | ⏭️ Sıradaki    | `order_confirmation` e-posta işleri kuyruğa yazılıyor, gönderici M4'te              |
| M5–M6                             | ⏳ Bekliyor    |                                                                                     |

**Plandan sapmalar / alınan kararlar**

- Veritabanı: Neon yerine **Supabase** (Frankfurt, `eu-central-1`). Supabase yalnızca Postgres olarak kullanılıyor; giriş Auth.js ile.
  - Tüm tablolarda RLS açık, policy yok → Supabase Data API veri döndürmez. Yeni tablolara `.enableRLS()` eklenmeli.
  - `DATABASE_URL` = transaction pooler (6543, uygulama), `DIRECT_URL` = session pooler (5432, migration/seed).
- E-posta: **Resend ücretsiz plan** (günde 100 e-posta). Gerçek alıcılara gönderim için alan adı doğrulaması gerekli (yayından önce). Gönderim katmanı sağlayıcıdan bağımsız yazılacak.
- Admin e-postası: `ADMIN_EMAIL` (seed ile admin rolü verilir).
- Node.js: yerelde 20.17 kurulu; 22 LTS'e geçilmesi önerildi (shadcn ≥ 20.18.1 istiyor). CI Node 22 kullanıyor.
- Sentry v11: `withSentryConfig` → `@sentry/nextjs/config`; KVKK için `dataCollection` kısıtlı (`src/lib/sentry-options.ts`).

- Tasarım yönü **A · "Defter"** seçildi: kâğıt zemin `#faf7f2`, mürekkep `#1f2a37`, koyu yeşil vurgu `#1f5f4a`; başlıklar Fraunces (serif), metin Inter. Token'lar `src/app/globals.css`'te.
- Landing ve yasal metinler kodda değil `src/content/` altında; `[KÖŞELİ PARANTEZ]` alanlar (kurucu biyografisi, şirket unvanı vb.) yayından önce doldurulmalı.
- Hesap yalnızca kayıt formuyla açılır (izin kayıtlarıyla birlikte). Giriş sayfasına bilinmeyen e-posta gelirse kullanıcı oluşturulmaz (`/giris?durum=kayit-yok`).
- Magic link 1 saat geçerli. Gönderim limiti Auth.js `signIn` callback'inde (e-posta başına 3/15 dk, IP başına 10/15 dk), çünkü `/api/auth/signin/resend` doğrudan da çağrılabilir. Sayaçlar `rate_limits` tablosunda, anahtarlar tuzlanmış hash.
- `email_verified` olayı = e-postadaki bağlantıya ilk tıklama (`lead_stage` `new` → `email_verified`).
- İstemciden yalnız `landing_page_view` ve `lead_form_started` kabul edilir (`/api/events`); diğer olaylar sunucuda üretilir.
- Çerezler: `tl_ft` (ilk temas UTM, 90 gün), `tl_aid` (anonim kimlik). **Çerez onayı banner'ı gerekip gerekmediği hukuki değerlendirmede netleşmeli.**
- Next.js 16 + Auth.js: oturum okuyan kod `await connection()` ile başlamalı (Auth.js prerender'da `crypto` kullanıyor) — `src/server/auth/guards.ts`.
- Bilinen risk: kurumsal e-posta tarayıcıları (Outlook Safe Links) bağlantıyı önceden açıp tek kullanımlık token'ı harcayabilir. Şikâyet gelirse "Girişi onayla" ara sayfası eklenecek.

- Video: `lessons.content_reference` = `youtube:<id>` (liste dışı video, ücretsiz başlangıç) veya `bunny:<guid>` (imzalı, erişim kontrollü; `BUNNY_STREAM_*` env). Plan Bunny'ydi; ücretsiz başlamak için YouTube desteği eklendi, ders bazında geçiş yapılabilir.
- Ders metni markdown (`react-markdown`, ham HTML render edilmez).
- Kurs içeriği `"use cache"` + `cacheTag("course:<slug>")` ile önbellekli; M5'te admin düzenlemesi bu etiketi geçersiz kılmalı. İlerleme kişiye özel, önbelleksiz.
- "Başladı" kaydı render'da değil, ders açıldığında istemciden (`startLesson`) yazılır — prefetch ilerleme üretmesin.
- `lead_stage` yalnız ileri gider (`src/server/leads/stage.ts`).
- Dev ortamı notu: Scribe gibi `<html>`'e öznitelik ekleyen tarayıcı eklentileri, dev modunda dinamik rotalarda sonsuz yeniden yüklemeye yol açıyor (Next dev HMR davranışı). Üretimde sorun yok; test için eklentisiz profil veya `next build && next start` kullanın.

- Ödeme: `PaymentProvider` arayüzü (`src/server/payments/`). iyzico Checkout Form + IYZWSv2 imza; webhook `X-IYZ-SIGNATURE-V3` doğrulaması (formüller docs.iyzico.com ile karşılaştırıldı). iyzico anahtarı yoksa geliştirmede **sahte sağlayıcı** (HMAC imzalı token, `/checkout/sahte-odeme`); üretimde yalnız `ALLOW_FAKE_PAYMENTS=1` ile yerel test için açılır, Vercel production'da asla.
- Ödeme sonucu yalnız sağlayıcı sorgusuyla (`retrieve`) kabul edilir; tutar/para birimi siparişle eşleşmezse başarısız sayılır. Idempotency: `payments` satırı yalnız `initiated` iken güncellenir → aynı bildirim N kez gelse de tek enrollment (test edildi: 3× webhook + callback tekrarı).
- Checkout giriş ister; `?sonra=` ile giriş/kayıt sonrası checkout'a dönülür (yalnız site içi yol kabul edilir).
- TCKN toplanmıyor; iyzico zorunlu alanına dokümandaki varsayılan `11111111111` gönderiliyor. E-arşiv fatura gereksinimi muhasebeci/hukuk ile netleşmeli.
- Program fiyatı/yayın durumu `mentorship_programs`'tan; fiyat 0 veya taslaksa satış sayfası "hazırlanıyor" gösterir. Metinler `src/content/mentorship.ts`.
- İade: `refundOrder()` servis fonksiyonu hazır (iyzico Refund V2, tek kalem sepet) ama UI M5 admin panelinde; henüz test edilmedi.
- Bilinen: terk edilen checkout'lar `pending` kalır; M4 cron'unda süresi geçenler `cancelled` yapılabilir.

- E-posta akışı (`src/server/email/`): kayıtta +1/+3/+7 gün işleri kuyruğa girer; **karar gönderim anında** güncel duruma göre verilir (`rules.ts`, test edildi). Kategoriler: işlemsel (sipariş onayı, kurs tamamlandı) her zaman; hatırlatmalar (kurs) varsayılan açık, `course_reminders` tercihiyle kapanır; pazarlama (mentorluk takibi, kurs sonu mentorluk paragrafı) yalnız `marketing_email` izniyle.
- Vercel Hobby'de cron günde 1 kez (`vercel.json`, 06:00 UTC). Sipariş onayı ve kurs tamamlandı e-postaları olay anında `after()` ile gönderilir; cron yedek + yeniden deneme (15 dk × deneme, en çok 5). İşler `FOR UPDATE SKIP LOCKED` + 10 dk kira ile alınır. Daha sık çalıştırma gerekirse GitHub Actions zamanlanmış iş ücretsiz alternatif.
- Abonelikten çıkma: imzalı, süresiz bağlantı → onay sayfası (`/abonelik`, GET hiçbir şeyi değiştirmez) + RFC 8058 tek tık `POST /api/abonelik` (`List-Unsubscribe` başlığı). Bekleyen ilgili işler iptal edilir, `consent_withdrawn` olayı yazılır. `lead_stage` değiştirilmez (huni konumu korunur).
- Onboarding `/mentorluk/baslangic`: hedef, deneyim, piyasalar, haftalık süre, uygun zamanlar → `enrollments.onboarding_data`, durum `onboarded`. Sonrasında `BOOKING_URL` (harici takvim) veya e-posta ile planlama.
- Cron günlük işi 24 saattir bekleyen siparişleri `cancelled` yapar.
- Test notu: Chrome penceresi arka plandayken sekme dondurulabiliyor (sayfa "Yükleniyor…"da kalır, tıklamalar işlenmez); ekran görüntüsü almak sekmeyi uyandırıyor.

- Yönetim paneli `/admin` (yalnız `role=admin`; her sayfa ve işlem ayrıca `requireAdmin`). Admin hesabı seed'deki `ADMIN_EMAIL`; giriş normal magic link ile.
- İçerik değişiklikleri `updateTag` ile kurs/program önbelleğini anında geçersiz kılar. Ders silinmez, "Arşiv" yapılır (ilerleme kayıtları korunur). YouTube bağlantısı yapıştırılabilir (`youtube:ID`'ye çevrilir).
- Fiyat formda TL yazılır ("7.500", "7500,50"); yayındaki programın fiyatı 0 olamaz. Fiyat değişikliği mevcut siparişleri etkilemez.
- KVKK silme = anonimleştirme: e-posta/ad/profil/oturum/onboarding silinir; sipariş-fatura kayıtları yasal saklama için, izin kayıtları ispat için kişisel veri olmadan kalır. Dışa aktarma JSON; her iki işlem `data_requests`'e yazılır. Saklama süreleri hukuki onayla netleşmeli.
- Yönetim formları gönderim sonrası sıfırlanmaz (uzun ders metni kaybolmaz). Kapsam/SSS gibi uzun pazarlama metinleri hâlâ `src/content/` dosyalarında (panelden düzenlenmiyor).

**Kampanya bağlantıları (Instagram):**

| Yer          | Bağlantı                                                               |
| ------------ | ---------------------------------------------------------------------- |
| Profil (bio) | `/?utm_source=instagram&utm_medium=bio`                                |
| Story        | `/?utm_source=instagram&utm_medium=story&utm_campaign=<kampanya>`      |
| Reels        | `/?utm_source=instagram&utm_medium=reels&utm_content=<icerik-etiketi>` |

UTM yoksa ve referrer `instagram.com` ise kaynak yine `instagram` sayılır.

**Yayından önce gerekenler:** alan adı (Resend + Vercel), Vercel hesabı, Sentry hesabı (opsiyonel), iyzico üye işyeri başvurusu, yasal metinlerin uzman onayı.

## Context

Başlangıçta `D:\2026TradeLab` yalnızca `claude.md` (ürün stratejisi) içeriyordu. Doküman; Instagram → Landing → Ücretsiz mini kurs → Mentorluk satış sayfası → Checkout → Onboarding hunisini uçtan uca kuran, Türkçe, mobil öncelikli bir platform tarif ediyor. Bu plan, dokümandaki P0 kapsamını (bölüm 7) geliştirilebilir iş paketlerine çeviriyor. İçerik/fiyat gibi iş kararları (bölüm 12) henüz verilmediği için **placeholder + yönetim panelinden düzenlenebilir** olarak tasarlanıyor; böylece kararlar geldiğinde kod değil veri değişir.

## Varsayılan teknik kararlar (değiştirilebilir)

| Alan                   | Seçim                                                        | Gerekçe                                               |
| ---------------------- | ------------------------------------------------------------ | ----------------------------------------------------- |
| Uygulama               | Next.js (App Router) + TypeScript                            | Dokümanın önerisi; SSR/SEO, server actions            |
| UI                     | Tailwind CSS + shadcn/ui (Radix)                             | Erişilebilir bileşenler, ortak tasarım sistemi        |
| Veritabanı             | PostgreSQL (Supabase) + Drizzle ORM + migration'lar          | Yönetilen, ücretsiz başlangıç                         |
| Kimlik doğrulama       | Auth.js, e-posta magic link (doğrulama = ilk giriş)          | Şifresiz, e-posta doğrulama doğal olarak çözülür      |
| E-posta                | Resend + React Email                                         | İşlemsel + izinli pazarlama ayrımı                    |
| Zamanlanmış e-postalar | Vercel Cron + `email_jobs` tablosu                           | Ek altyapı olmadan 1./3. gün akışları                 |
| Ödeme                  | `PaymentProvider` arayüzü + ilk adaptör iyzico Checkout Form | TR'de yaygın; adaptör sayesinde PayTR'ye geçiş mümkün |
| Video                  | Bunny Stream (imzalı URL)                                    | Erişim kontrolü, düşük maliyet                        |
| Analitik               | Kendi `analytics_events` tablosu (+ isteğe bağlı PostHog EU) | KVKK: PII dışarı aktarılmaz, huni raporu SQL'den      |
| Hata izleme            | Sentry                                                       | İstemci + sunucu                                      |
| Barındırma             | Vercel                                                       | Yönetilen, preview ortamları                          |

## Proje yapısı

```
src/
  app/
    (marketing)/         page.tsx (landing), mentorluk/, sss/, yasal/{gizlilik,kvkk,kullanim,iade,mesafeli-satis}
    (auth)/              giris/, dogrula/
    kurs/[courseSlug]/   ders listesi, [lessonSlug]/ ders sayfası
    hesabim/             kayıtlar, siparişler, izinler, veri talepleri
    checkout/            [programId]/, sonuc/
    admin/               leads/, kullanicilar/[id], kurslar/, programlar/, siparisler/, analitik/
    api/
      webhooks/payment/route.ts
      cron/emails/route.ts
      events/route.ts
  server/
    db/ schema.ts, index.ts
    auth/ config.ts, guards.ts (requireUser, requireAdmin)
    payments/ provider.ts (arayüz), iyzico.ts, service.ts (order/payment/enrollment)
    email/ templates/, send.ts, sequences.ts
    analytics/ track.ts, events.ts (olay adı sabitleri — bölüm 9.3)
    consent/ service.ts
  components/ ui/ (shadcn), marketing/, course/
  lib/ utm.ts, validation (zod), rate-limit.ts
drizzle/ (migration'lar)
```

## Veri modeli (bölüm 8.3 + eklemeler)

Dokümandaki tablolar aynen: `users, consents, lead_profiles, courses, lessons, lesson_progress, mentorship_programs, orders, payments, enrollments, analytics_events`.
Eklemeler:

- `users.role` (`user | admin`), `users.lead_stage` (bölüm 5.2 ana durum) + olay geçmişi `analytics_events`'ten.
- `consents`: append-only (geri çekme = yeni satır), `policy_version` zorunlu.
- `orders.idempotency_key` (unique), `payments.provider_reference` (unique) → yinelenen webhook/sipariş koruması.
- `webhook_events` (provider, external_id unique, payload hash, processed_at) → webhook idempotency.
- `email_jobs` (user_id, template, scheduled_at, sent_at, cancelled_at) → durum bazlı tetikleme.
- `data_requests` (export/delete, status) → KVKK talepleri.
- `lessons.slug`, `courses.slug`, `courses.version`.
- Kart verisi hiçbir tabloda tutulmaz.

## Geliştirme aşamaları

### M0 — İskelet (2–3 gün)

- Next.js + TS + Tailwind + shadcn kurulumu, ESLint/Prettier, `git init`.
- Drizzle + Supabase bağlantısı, ilk migration (tüm şema), seed (örnek kurs/6 ders, 1 program, admin kullanıcı).
- Sentry, env doğrulama (zod), Vercel projesi + preview.
- **Kabul:** `npm run dev` açılıyor, migration + seed çalışıyor.

### M1 — Landing + Kayıt + Analitik temeli (3–4 gün)

- Landing (bölüm 4.2 bileşenleri; doğrulanamayan yorum/performans yok), SSS, yasal sayfa iskeletleri.
- UTM/kaynak yakalama (`lib/utm.ts`, first-touch cookie → `lead_profiles`).
- Kayıt formu: e-posta + (opsiyonel) ad, piyasa tercihi, deneyim seviyesi; **ayrı, işaretlenmemiş** pazarlama izni kutusu; Aydınlatma metni linki.
- Magic link doğrulama, `email_verified`, rate limit.
- `track()` + olaylar: `landing_page_view, lead_form_started, lead_form_completed, email_verified`.
- **Kabul:** Instagram UTM'li link → kayıt → e-posta → giriş; olaylar ve izin kaydı DB'de.

### M2 — Mini kurs (3–4 gün)

- Ders listesi, ders sayfası (Bunny imzalı embed + metin içerik), "tamamlandı" butonu, ilerleme çubuğu, "kaldığın yerden devam".
- Yetki: yalnızca doğrulanmış kullanıcı; kullanıcı yalnız kendi ilerlemesini görür.
- Kurs sonu CTA → mentorluk sayfası.
- Olaylar: `course_started, lesson_completed, course_completed`.
- **Kabul:** Kullanıcı 6 dersi tamamlayınca kurs tamamlandı durumu ve olayı oluşuyor.

### M3 — Mentorluk sayfası + Checkout + Ödeme (5–7 gün) — en kritik

- Satış sayfası (bölüm 4.4 tüm başlıklar, risk açıklaması), içerik `mentorship_programs`'tan.
- Checkout: program özeti, koşul/mesafeli satış onay kutuları, fatura bilgisi minimum alanlar.
- `POST /api/checkout/session` → order (`pending`, idempotency_key) → iyzico Checkout Form başlat.
- Callback sayfası sadece "işleniyor" gösterir; **erişim yalnız sunucu doğrulamasıyla**: webhook/callback'te iyzico `retrieve` API'si ile ödeme sorgulanır, imza/token doğrulanır.
- Tek transaction: `webhook_events` insert (unique) → payment `succeeded` → order `paid` → enrollment `active` → onay e-postası job'u. Tekrar gelen bildirim no-op.
- Başarısız/geciken ödeme durumları, iade akışı (admin tetikler → provider refund → order `refunded`, enrollment `revoked`).
- Olaylar: `mentorship_page_viewed, checkout_started, payment_succeeded, payment_failed, enrollment_activated, refund_requested, refund_completed`.
- **Kabul:** Sandbox'ta başarılı/başarısız ödeme; aynı webhook 3 kez gönderildiğinde tek enrollment.

### M4 — Onboarding + E-posta otomasyonu (3 gün)

- Ödeme sonrası onboarding formu (hedefler, deneyim, uygun saatler; hassas finansal veri yok) + ilk görüşme planlama linki (MVP: harici takvim linki, P1'de entegrasyon).
- `email_jobs` + Vercel Cron: kayıt anı, +1 gün, +3 gün, ilerleme hatırlatması, kurs tamamlandı, sipariş onayı. Gönderim anında durum yeniden kontrol edilir (tamamlayana hatırlatma gitmez; pazarlama izni yoksa yalnız işlemsel).
- Tek tıkla abonelikten çıkma (imzalı link) → `consent_withdrawn`.
- **Kabul:** Zaman simülasyonuyla (cron'u elle tetikleyerek) doğru e-postalar, doğru kullanıcılara gidiyor.

### M5 — Yönetim paneli (4–5 gün)

- `requireAdmin` guard (tüm `/admin` ve `/api/admin`).
- Lead/kullanıcı listesi: arama, aşama/kaynak/kampanya filtreleri; kullanıcı detayı (ilerleme, izinler, siparişler, olay geçmişi).
- Kurs/ders CRUD, sıralama, yayınla/kaldır; program açıklama/fiyat düzenleme.
- Sipariş listesi, ödeme durumu, iade başlatma; onboarding durumu.
- Analitik: huni (bölüm 9.2 oranları), tarih aralığı + UTM kaynak/kampanya filtresi.
- KVKK: veri dışa aktarma (JSON) ve silme/anonimleştirme (sipariş kayıtları yasal saklama için anonim tutulur).
- **Kabul:** Kurucu teknik destek olmadan ders ekleyip fiyat değiştirebiliyor, huni oranlarını görüyor.

### M6 — QA, güvenlik, beta (5 gün)

- Bölüm 10 Faz 3 test senaryolarının tamamı (aşağıda).
- Güvenlik: rate limit (auth, checkout, events), CSRF (Auth.js/server actions), güvenlik başlıkları, IDOR testleri, admin yetki testleri.
- Yedekleme: Supabase yedek/PITR doğrulama (PITR Pro planda); Sentry alarmları.
- Yasal metinlerin uzman onayı (KVKK aydınlatma, açık rıza, mesafeli satış, iade, risk açıklaması) — **lansman engeli**.

**Toplam:** ~5–6 hafta geliştirme (tek geliştirici), dokümandaki 5–11 hafta aralığıyla uyumlu.

## Kod yazmadan önce netleşmesi gerekenler (bölüm 12–14)

Kod engellemez (placeholder ile ilerlenir) ama lansmanı engeller:

1. Ana piyasa ve ilk kampanya problemi → landing metni.
2. Mini kurs gerçek müfredatı ve videolar → M2 içeriği.
3. Mentorluk süresi/kapsamı/fiyat/taksit → M3 verisi.
4. Ödeme sağlayıcısı onayı (iyzico'nun eğitim/mentorluk kategorisini kabulü) → M3 başlamadan teyit.
5. Şirket/vergi yapısı ve fatura süreci (MVP'de manuel e-arşiv).
6. Yasal metinler ve uzman görüşü (yatırım danışmanlığı sınırı dahil).

## Doğrulama (uçtan uca)

- **Otomatik:** Vitest ile servis testleri (payment service idempotency, consent, email sequence kuralları); Playwright ile E2E: UTM'li landing → kayıt → magic link (test mail yakalayıcı) → 6 ders → mentorluk → iyzico sandbox ödeme → enrollment → admin'de sipariş görünür.
- **Webhook:** aynı payload'ı tekrar gönderme, geçersiz imza, geciken bildirim, ödeme başarısız senaryoları.
- **Yetki:** başka kullanıcının `orderId`/ilerlemesine erişim denemesi → 403/404; admin olmayan `/admin` → yönlendirme.
- **İzin:** abonelikten çıkma sonrası pazarlama e-postası gitmemesi; işlemsel e-postanın gitmeye devam etmesi.
- **Mobil:** 360px genişlikte landing, form ve checkout manuel kontrolü; Lighthouse mobil ≥ 90.
- **Faz 2 çıkış kriteri:** Instagram linkinden başlayan bir kullanıcının ödeme doğrulandıktan sonra programa erişebilmesi (Playwright senaryosu yeşil).
