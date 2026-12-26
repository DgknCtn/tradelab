/**
 * Mentorluk satış sayfası metinleri (claude.md 4.4). Fiyat, başlık ve süre
 * mentorship_programs tablosundan gelir; buradaki metinler program kapsamını anlatır.
 * [KÖŞELİ PARANTEZ] alanlar program kararı verildiğinde doldurulmalı.
 * Kural: sonuç/kazanç vaadi yok; kapsam, yöntem ve somut öğrenme çıktıları anlatılır.
 */

import { SITE } from "./site";

export const mentorshipContent = {
  goal: "Kendi işlem planını yazılı, test edilebilir ve tutarlı uygulanabilir hâle getirmen için birebir çalışma.",
  outcomes: [
    "Giriş, çıkış ve geçersizlik kuralları yazılı bir işlem planı",
    "Pozisyon büyüklüğü ve kayıp sınırlarını içeren kişisel risk çerçevesi",
    "Düzenli tutulan ve birlikte değerlendirilen bir işlem günlüğü",
    "Program sonrası bağımsız devam edebileceğin bir çalışma rutini",
  ],
  suitableFor: [
    "Ücretsiz mini kursu tamamlamış ve temel kavramlara hâkim olanlar",
    "Bir süredir işlem yapan ama tutarlı bir sistemi olmayanlar",
    "Haftada en az [X] saatini çalışmaya ayırabilecek olanlar",
  ],
  notSuitableFor: [
    "Kısa sürede kesin kazanç bekleyenler",
    "Al-sat sinyali veya hazır işlem önerisi arayanlar",
    "Kaybetmeyi göze alamayacağı birikimle işlem yapmayı düşünenler",
  ],
  prerequisites: [
    "Ücretsiz mini kursun tamamlanmış olması (önerilir)",
    "Bir aracı kurumda demo veya gerçek hesap (hesap bilgilerin istenmez)",
  ],
  format: [
    { label: "Süre", value: "{weeks} hafta" },
    { label: "Görüşme sıklığı", value: "[Haftada 1 görüşme]" },
    { label: "Görüşme süresi", value: "[60 dakika]" },
    { label: "Görüşme şekli", value: "Çevrim içi (görüntülü görüşme)" },
    {
      label: "Materyaller",
      value: "[İşlem planı şablonu, işlem günlüğü şablonu, görüşme notları]",
    },
    {
      label: "Görüşmeler arası destek",
      value: "[Hafta içi e-posta ile, 2 iş günü içinde yanıt]",
    },
  ],
  supportLimits:
    "Mentorluk eğitim amaçlıdır. Görüşmelerde ve mesajlarda belirli bir varlık için al-sat önerisi verilmez, hesabın senin adına yönetilmez ve işlem kararları senin sorumluluğundadır.",
  paymentTerms:
    "Ücret tek seferde, kredi veya banka kartıyla, iyzico güvenli ödeme sayfası üzerinden alınır. Kart bilgilerin TradeLab tarafından görülmez veya saklanmaz.",
  refundSummary:
    "[İade koşulları özeti — ör. ilk görüşmeden önce tam iade; sonrası için koşullar. Hukuki onayla kesinleşecek.]",
  faq: [
    {
      q: "Program bana kazanç garantisi veriyor mu?",
      a: "Hayır. Hiçbir eğitim kazanç garanti edemez; finansal piyasalarda işlem yapmak kayıp riski içerir. Program, kendi kararlarını sistematik biçimde vermen için bir çalışma yöntemi sunar.",
    },
    {
      q: "Görüşmeleri nasıl planlıyoruz?",
      a: "Ödeme sonrasında sana e-posta ile ulaşıp ilk görüşme zamanını birlikte belirliyoruz.",
    },
    {
      q: "Hesap bilgilerimi paylaşmam gerekiyor mu?",
      a: "Hayır. Hesap bakiyesi, giriş bilgisi veya hassas finansal veri istenmez. İşlem günlüğünü kendi istediğin ayrıntıda paylaşırsın.",
    },
    {
      q: "Satın almadan önce soru sorabilir miyim?",
      a: `Evet. ${SITE.contactEmail} adresine yazabilirsin.`,
    },
  ],
};
