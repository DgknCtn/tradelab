/**
 * Landing page metinleri. Kod değil içerik: kurucu metinleri buradan düzenler.
 * Kural (claude.md 4.2): doğrulanamayan öğrenci yorumu, performans tablosu veya
 * kazanç vaadi eklenmez. [KÖŞELİ PARANTEZ] içindeki alanlar yayından önce doldurulmalı.
 */

export const hero = {
  eyebrow: "Ücretsiz mini kurs · 6 ders",
  title: "İşleme girmeden önce planını yaz.",
  description:
    "Strateji, risk yönetimi ve işlem günlüğü üzerine Türkçe, adım adım bir mini kurs. Kazanç vaadi yok; rastgele denemelerin yerine koyacağın bir çalışma yöntemi var.",
  primaryCta: "Ücretsiz Mini Kursa Katıl",
  secondaryCta: "Mentorluk Programını İncele",
  facts: ["Kart bilgisi istenmez", "Şifre yok, e-postayla giriş", "Kendi hızında ilerle"],
};

/** Hero'daki örnek yaprak: gerçek bir işlem değil, şematik bir plan. */
export const planSheet = {
  title: "İşlem planı",
  rows: [
    { label: "Giriş", value: "Direnç üstünde kapanış" },
    { label: "Geçersizlik", value: "Kapanış tekrar altına inerse" },
    { label: "Çıkış", value: "Önceki tepe bölgesi" },
    { label: "Risk", value: "Hesabın en fazla %1'i" },
  ],
  note: "önce bunu yaz, sonra işleme gir",
  caption: "Şematik örnek; gerçek bir işlem ya da öneri değildir.",
};

export const signup = {
  title: "Ücretsiz mini kursa katıl",
  description: "Kayıt bir dakikadan kısa sürer.",
  steps: [
    { title: "E-postanı yaz", body: "Yalnız e-posta adresin yeterli." },
    { title: "Bağlantıya dokun", body: "Sana tek kullanımlık bir giriş bağlantısı gönderiyoruz." },
    { title: "İlk derse başla", body: "Kaldığın yeri hatırlarız; istediğin zaman dönersin." },
  ],
};

export const curriculum = {
  title: "Kursta neler öğreneceksin?",
  description:
    "Her ders tek bir soruya odaklanır ve bir sonrakinin temelini oluşturur. Kursun sonunda kendi işlem planının ilk taslağını yazabilecek durumda olman hedeflenir.",
  lessons: [
    {
      title: "Trading'e sistematik yaklaşım",
      outcome: "Rastgele işlem ile kurallı işlem arasındaki farkı ve temel çerçeveyi öğrenirsin.",
    },
    {
      title: "Strateji nasıl tanımlanır?",
      outcome: "Bir stratejinin giriş, çıkış ve geçersizlik koşullarını yazılı hâle getirirsin.",
    },
    {
      title: "Risk yönetimi ve işlem planı",
      outcome:
        "Pozisyon büyüklüğünü ve kabul edilebilir kaybı işlemden önce belirlemeyi öğrenirsin.",
    },
    {
      title: "İşlem günlüğü",
      outcome: "Neyi, neden kaydetmen gerektiğini ve kayıtları nasıl okuyacağını görürsün.",
    },
    {
      title: "Strateji testine giriş",
      outcome: "Bir fikrin gerçek parayla denenmeden önce nasıl sınanabileceğini anlarsın.",
    },
    {
      title: "Kişisel yol haritan",
      outcome: "Öğrendiklerini kendi seviyene ve hedefine göre bir çalışma planına dönüştürürsün.",
    },
  ],
};

export const approach = {
  title: "Eğitim yaklaşımı",
  description:
    "Kısa yollar yerine, uzun vadede kendi kararlarını verebilmeni sağlayacak alışkanlıklar.",
  principles: [
    {
      title: "Önce plan, sonra işlem",
      body: "Her işlemin giriş, çıkış ve risk kuralı işlemden önce yazılıdır. Karar anında doğaçlama yapılmaz.",
    },
    {
      title: "Risk, getiriden önce gelir",
      body: "Pozisyon büyüklüğü ve kayıp sınırı stratejinin parçasıdır; sonradan düşünülen bir ayrıntı değildir.",
    },
    {
      title: "Ölç, kaydet, değerlendir",
      body: "İşlem günlüğü olmadan bir stratejinin işe yarayıp yaramadığı bilinemez. Sonuçlar duyguyla değil kayıtla değerlendirilir.",
    },
  ],
};

export const founder = {
  title: "Eğitmen hakkında",
  // [PLACEHOLDER] Yalnız gerçek ve doğrulanabilir bilgiler (claude.md 4.2).
  name: "[Ad Soyad]",
  role: "[Kısa unvan — ör. kaç yıldır hangi piyasalarda işlem yaptığı]",
  bio: [
    "[Kurucunun trading geçmişi: hangi piyasalar, ne kadar süredir, hangi yaklaşımla. Yalnız doğrulanabilir bilgiler.]",
    "[Neden eğitim verdiği ve bu programın kime göre tasarlandığı.]",
  ],
};

export const mentorshipTeaser = {
  title: "Kursu bitirdikten sonra: birebir mentorluk",
  description:
    "Mini kurs temel çerçeveyi verir. Kendi işlem planın üzerinde birebir geri bildirim almak istersen mentorluk programının kapsamını, süresini ve koşullarını açıkça inceleyebilirsin.",
  points: [
    "Kendi stratejin ve işlem planın üzerinde çalışma",
    "İşlem günlüğünün düzenli değerlendirilmesi",
    "Kapsamı, fiyatı ve iade koşulları satın almadan önce açık",
  ],
  cta: "Mentorluk Programını İncele",
};

export const faq = [
  {
    q: "Mini kurs gerçekten ücretsiz mi?",
    a: "Evet. Kayıt için e-posta adresin yeterli; ödeme bilgisi istenmez. Kursun tamamına ücretsiz erişirsin.",
  },
  {
    q: "Hiç deneyimim yok, kurs bana uygun mu?",
    a: "Kurs, temel kavramlardan başlayıp adım adım ilerleyecek şekilde tasarlandı. Bir süredir işlem yapıyorsan da strateji, risk ve günlük bölümleri mevcut yaklaşımını gözden geçirmene yardımcı olabilir.",
  },
  {
    q: "Hangi piyasalara odaklanıyorsunuz?",
    a: "Kursta anlatılan ilkeler (işlem planı, risk yönetimi, işlem günlüğü) piyasadan bağımsızdır. İlgilendiğin piyasayı belirtirsen yeni içerikleri planlarken bunu dikkate alırız.",
  },
  {
    q: "Al-sat sinyali veya yatırım tavsiyesi veriyor musunuz?",
    a: "Hayır. TradeLab bir eğitim platformudur; sinyal, al-sat önerisi veya kişiye özel yatırım tavsiyesi verilmez. Kararlarını kendi değerlendirmenle verirsin.",
  },
  {
    q: "Kurs ya da mentorluk sonrası kazanç garantisi var mı?",
    a: "Hayır. Finansal piyasalarda işlem yapmak kayıp riski içerir ve hiçbir eğitim kazanç garanti edemez. Amacımız sistematik çalışmayı öğretmektir.",
  },
  {
    q: "E-posta adresimi ne için kullanıyorsunuz?",
    a: "Kursa erişimin ve hesabınla ilgili bildirimler için. Bunun dışındaki bilgilendirme e-postaları yalnız izin verirsen gönderilir ve her e-postadaki bağlantıyla istediğin an çıkabilirsin.",
  },
];

export const riskNotice =
  "Kaldıraçlı ürünler ve kripto varlıklar dahil finansal piyasalarda işlem yapmak yüksek risk içerir ve yatırılan sermayenin tamamının kaybına yol açabilir. TradeLab içerikleri yalnızca eğitim amaçlıdır; yatırım danışmanlığı veya yatırım tavsiyesi değildir. Geçmiş sonuçlar gelecekteki sonuçların göstergesi değildir.";
