# TradeLab — QA ve güvenlik gözden geçirmesi (M6)

Tarih: 2026-10-12. Testler yerel üretim derlemesiyle (`next build && next start`), Supabase
veritabanında geçici test verisiyle yapıldı; test verileri sonrasında silindi.

## claude.md Faz 3 test senaryoları

| #   | Senaryo                                    | Sonuç | Nasıl doğrulandı                                                                                                                                                   |
| --- | ------------------------------------------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Geçersiz e-posta ve doğrulama bağlantısı   | ✅    | Geçersiz e-posta form hatası; bozuk/süresi dolmuş bağlantı → `/giris?error=Verification` ("süresi dolmuş" uyarısı)                                                 |
| 2   | Aynı kayıt veya satın almanın tekrarı      | ✅    | Aynı e-postayla tekrar kayıt yeni hesap açmaz; idempotency anahtarı ile çift tıklama tek sipariş; kayıtlı öğrenci ikinci kez satın alamaz                          |
| 3   | Başarısız veya geciken ödeme               | ✅    | Sahte sağlayıcıyla başarısız ödeme → sipariş `failed`, "Tekrar dene"; bekleyen ödemede sonuç sayfası kendini yeniler; 24 saat bekleyen siparişleri cron iptal eder |
| 4   | Webhook'un yinelenmesi                     | ✅    | Aynı bildirim 3× webhook + 1× callback → tek enrollment, tek onay e-postası, tek olay; sahte imzalı webhook 401                                                    |
| 5   | Başarılı ödeme sonrası erişimin gecikmesi  | ✅    | Erişim yalnız sağlayıcı sorgusuyla açılır; sonuç sayfası `pending` iken 3 sn aralıkla yenilenir; webhook geç gelirse de aynı akış                                  |
| 6   | Başka hesaba ait veriyi görüntüleme (IDOR) | ✅    | Başka kullanıcının sipariş sonucu → 404; ilerleme, onboarding ve checkout yalnız oturumdaki kullanıcıya bağlı (ID parametreden alınmaz)                            |
| 7   | E-posta aboneliğinden çıkma                | ✅    | İmzalı bağlantı → onay sayfası; tek tık POST (RFC 8058); değiştirilmiş imza 400; tekrar idempotent                                                                 |
| 8   | İletişim izninin geri çekilmesi            | ✅    | Bekleyen ilgili e-postalar iptal edildi; `consent_withdrawn` olayı; sonraki gönderimler kural gereği iptal                                                         |
| 9   | Mobil ekranlarda form ve checkout          | ✅    | Chrome mobil öykünme (390×844): landing, mentorluk, checkout, giriş, yasal sayfalarda yatay taşma yok; formlar tek sütun, butonlar ≥ 44px                          |
| 10  | İade ve iptal akışı                        | ✅    | Panelden iade → sağlayıcı iadesi, sipariş/ödeme `refunded`, erişim `revoked`, iki iade olayı (sahte sağlayıcıyla)                                                  |
| 11  | Yetkisiz yönetim paneli erişimi            | ✅    | Oturumsuz → `/giris`; normal kullanıcı → `/`; dışa aktarma ucu admin dışında 403; her sayfa ve işlem ayrıca `requireAdmin`                                         |

**iyzico sandbox ile gerçek uçtan uca ödeme henüz test edilmedi** (API anahtarı bekleniyor). Adaptör
imza formülleri iyzico dokümanıyla karşılaştırıldı ve birim testleri var; ilk sandbox ödemesinde
callback, webhook (`X-IYZ-SIGNATURE-V3`) ve iade (Refund V2) ayrıca denenmeli.

## Güvenlik kontrolleri

| Alan                | Durum                                                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kimlik doğrulama    | Şifresiz magic link (1 saat, tek kullanım), veritabanı oturumu, httpOnly çerez (üretimde `__Secure-`)                                                                                                           |
| Yetkilendirme       | Admin: DB'deki `role`; her sayfa/işlem `requireAdmin`. Kullanıcı verisi: kimlik daima oturumdan                                                                                                                 |
| Rate limit          | Kayıt/giriş formu IP başına 10/15 dk; giriş bağlantısı e-posta başına 3/15 dk (Auth.js callback'inde, doğrudan API çağrısını da kapsar); checkout kullanıcı başına 10/15 dk; analitik olayları IP başına 120/dk |
| CSRF                | Server action'larda Next.js Origin kontrolü; Auth.js CSRF token; çapraz site POST alan uçlar (ödeme callback, webhook, abonelik) yan etkiyi yalnız imza/sağlayıcı sorgusu ile yapar                             |
| Ödeme               | Kart verisi tutulmaz; sonuç `retrieve` ile doğrulanır; tutar/para birimi eşleşmesi; webhook HMAC imzası; idempotent güncelleme                                                                                  |
| İmzalı bağlantılar  | `AUTH_SECRET` üretimde zorunlu (`appSecret()`); yoksa istek hata verir, tahmin edilebilir yedek anahtar kullanılmaz                                                                                             |
| Açık yönlendirme    | `?sonra=` yalnız site içi göreli yol (`safeNextPath`, test edildi)                                                                                                                                              |
| XSS                 | React kaçışı; e-posta şablonlarında `escapeHtml`; ders markdown'ı ham HTML render etmez, `javascript:` bağlantıları temizlenir                                                                                  |
| Güvenlik başlıkları | CSP (nonce'suz, PPR uyumlu; `frame-ancestors 'none'`, `object-src 'none'`, yalnız YouTube-nocookie/Bunny iframe), HSTS (üretim), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`    |
| Veritabanı          | Tüm tablolarda RLS açık ve policy yok → Supabase Data API veri döndürmez; uygulama sunucudan bağlanır                                                                                                           |
| Bağımlılıklar       | `npm audit --omit=dev`: 0 açık (`shadcn` CLI geliştirme bağımlılığına taşındı)                                                                                                                                  |
| Cron                | Üretimde `CRON_SECRET` olmadan 401; zaman simülasyonu yalnız geliştirmede                                                                                                                                       |

### Bilinen kısıtlar / kabul edilen riskler

- CSP `script-src 'unsafe-inline'` içerir (Next.js "nonce'suz" yaklaşımı). Nonce, landing'in statik
  sunulmasını ve Partial Prerendering'i kapatırdı. İleride Next.js'in SRI (deneysel) desteği değerlendirilebilir.
- Rate limit IP'si `x-forwarded-for`'dan okunur; Vercel bu başlığı kendisi yazar. Başka bir barındırmada
  güvenilir proxy yapılandırması gerekir.
- Kurumsal e-posta tarayıcıları (Outlook Safe Links) tek kullanımlık giriş bağlantısını önceden açabilir;
  şikâyet gelirse "Girişi onayla" ara sayfası eklenmeli.
- Otomatik uçtan uca test (Playwright) eklenmedi; testler elle ve birim testleriyle (55) yapıldı.
  Kritik akışlar sabitlendikten sonra Playwright + test veritabanı kurulması önerilir.

## Yedekleme ve izleme (yapılmadı — karar gerekli)

- **Supabase ücretsiz planı otomatik yedek sunmaz** (günlük yedek Pro planda). Lansmandan önce ya Pro'ya
  geçilmeli ya da şifreli `pg_dump` ile düzenli yedek kurulmalı (yedek kişisel veri içerir; saklama yeri
  KVKK açısından değerlendirilmeli).
- Sentry yapılandırması hazır ama hesap/DSN yok; ödeme ve e-posta hataları için alarm kurulması önerilir.

## Uçtan uca iyileştirme turu (2026-12-26)

Yerel geçici PostgreSQL ve sahte ödeme sağlayıcısıyla, mobil görünümde (390 px) tarayıcıdan doğrulandı:

- Kayıt → e-posta bağlantısı → 6 ders → kurs tamamlama; bağlantı ikinci kez kullanılamıyor.
- Başarısız ödeme, ardından aynı sipariş için üç eşzamanlı başarılı bildirim: tek sipariş, tek erişim.
- İmzası bozuk ödeme bildirimi erişim açmıyor; kayıtlı kullanıcı ikinci kez satın alamıyor.
- `/hesabim`: profil, e-posta izinleri, veri indirme, silme talebi, çıkış.
- Silme talebi yönetim panelinde görünüyor; öğrenci yönetim verisine erişemiyor.

Doğrulanmayanlar: iyzico (sandbox ve canlı), Resend ile gerçek gönderim, üretim veritabanı.
