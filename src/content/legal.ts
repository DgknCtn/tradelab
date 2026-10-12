/**
 * Yasal metin iskeletleri. TASLAKTIR: yayından önce KVKK, tüketici mevzuatı ve
 * ticari elektronik ileti kuralları açısından hukuki uzman onayı gerekir (claude.md 11.5).
 * Metin değiştiğinde src/server/consent/policies.ts içindeki sürümü artırın.
 */

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDoc = { slug: string; title: string; summary: string; sections: LegalSection[] };

const company = "[Şirket / şahıs unvanı]";
const contact = "[iletişim e-postası]";

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "kvkk",
    title: "KVKK Aydınlatma Metni",
    summary: "Kişisel verilerinin hangi amaçla, hangi hukuki sebeple işlendiği ve hakların.",
    sections: [
      {
        heading: "Veri sorumlusu",
        paragraphs: [
          `6698 sayılı KVKK kapsamında veri sorumlusu ${company}'dır. İletişim: ${contact}.`,
        ],
      },
      {
        heading: "İşlenen veriler",
        paragraphs: [
          "Kimlik ve iletişim: e-posta adresi, (isteğe bağlı) ad.",
          "Eğitim tercihleri: ilgilenilen piyasa, deneyim seviyesi (isteğe bağlı).",
          "Kullanım verileri: ders ilerlemesi, sayfa görüntüleme ve kayıt olayları, kampanya kaynağı (UTM).",
          "Hesap bakiyesi, yatırım hesabı bilgileri veya kart bilgileri toplanmaz.",
        ],
      },
      {
        heading: "Amaçlar ve hukuki sebepler",
        paragraphs: [
          "Kursa erişim ve hesap yönetimi: sözleşmenin kurulması ve ifası (KVKK m.5/2-c).",
          "Hizmetin iyileştirilmesi ve dönüşüm ölçümü: meşru menfaat (KVKK m.5/2-f).",
          "Bilgilendirme ve pazarlama e-postaları: yalnızca açık rıza ile (KVKK m.5/1).",
        ],
      },
      {
        heading: "Aktarım",
        paragraphs: [
          "Veriler; barındırma, veritabanı ve e-posta gönderimi için hizmet aldığımız tedarikçilere, yalnız bu hizmetlerin gerektirdiği ölçüde aktarılır. [Tedarikçi listesi ve yurt dışı aktarım dayanağı hukuki onayla eklenecek.]",
        ],
      },
      {
        heading: "Hakların",
        paragraphs: [
          `KVKK m.11 kapsamındaki haklarını (bilgi talep etme, düzeltme, silme, itiraz vb.) ${contact} adresine yazarak kullanabilirsin.`,
        ],
      },
    ],
  },
  {
    slug: "gizlilik",
    title: "Gizlilik ve Çerez Politikası",
    summary: "Sitede kullanılan çerezler ve verilerin korunması.",
    sections: [
      {
        heading: "Kullanılan çerezler",
        paragraphs: [
          "Oturum çerezi: giriş yaptığında hesabını tanımak için (zorunlu).",
          "Kaynak çerezi (tl_ft): siteye ilk hangi bağlantıdan geldiğini (ör. Instagram kampanyası) 90 gün saklar. Kişisel veri içermez.",
          "Anonim kimlik çerezi (tl_aid): kayıt hunisini ölçmek için rastgele bir kimlik; üçüncü taraflarla paylaşılmaz.",
          "[Çerez onayı gerekliliği hukuki değerlendirmeyle netleştirilecek.]",
        ],
      },
      {
        heading: "Güvenlik",
        paragraphs: [
          "Şifre kullanılmaz; giriş tek kullanımlık e-posta bağlantısıyla yapılır. IP adresleri yalnız kötüye kullanımı önlemek için, özetlenmiş (hash) hâlde ve kısa süreli tutulur.",
        ],
      },
    ],
  },
  {
    slug: "kullanim",
    title: "Kullanım Koşulları",
    summary: "Platformu kullanırken geçerli kurallar.",
    sections: [
      {
        heading: "Hizmetin niteliği",
        paragraphs: [
          "TradeLab bir eğitim platformudur. İçerikler yatırım danışmanlığı veya yatırım tavsiyesi değildir; al-sat sinyali verilmez. İşlem kararlarının sorumluluğu kullanıcıya aittir.",
        ],
      },
      {
        heading: "Hesap",
        paragraphs: [
          "Hesabına erişim e-posta adresine gönderilen bağlantıyla sağlanır. E-posta hesabının güvenliğinden sen sorumlusun.",
        ],
      },
      {
        heading: "Fikri mülkiyet",
        paragraphs: [
          "Kurs videoları ve metinleri kişisel kullanım içindir; izinsiz çoğaltılamaz ve paylaşılamaz.",
        ],
      },
    ],
  },
  {
    slug: "iade",
    title: "İptal ve İade Koşulları",
    summary: "Mentorluk programında iptal ve iade süreci.",
    sections: [
      {
        heading: "Taslak",
        paragraphs: [
          "[Program kapsamı ve fiyatı kesinleştiğinde, Mesafeli Sözleşmeler Yönetmeliği'ne uygun cayma ve iade koşulları burada yer alacak.]",
        ],
      },
    ],
  },
  {
    slug: "on-bilgilendirme",
    title: "Ön Bilgilendirme Formu",
    summary: "Mesafeli sözleşme kurulmadan önce tüketiciye sunulan bilgiler.",
    sections: [
      {
        heading: "Taslak",
        paragraphs: [
          "[Satıcı bilgileri, hizmetin temel nitelikleri, toplam fiyat, ödeme ve ifa bilgileri, cayma hakkı ve kullanılamayacağı durumlar, şikâyet ve itiraz yolları — Mesafeli Sözleşmeler Yönetmeliği m.5'e göre hukuki onayla eklenecek.]",
        ],
      },
    ],
  },
  {
    slug: "mesafeli-satis",
    title: "Mesafeli Satış Sözleşmesi",
    summary: "Mentorluk programı satın alımına ilişkin sözleşme.",
    sections: [
      {
        heading: "Taslak",
        paragraphs: [
          "[Satıcı bilgileri, hizmetin tanımı, bedel, ifa şekli, cayma hakkı ve uyuşmazlık çözümü hukuki onayla eklenecek.]",
        ],
      },
    ],
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}
