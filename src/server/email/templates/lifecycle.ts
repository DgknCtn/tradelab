import type { EmailTemplate } from "../rules";
import { emailButton, emailLayout, escapeHtml } from "./layout";

/**
 * Yaşam döngüsü e-postaları (claude.md 5.3). Metinler kurucunun diliyle
 * güncellenebilir; [KÖŞELİ PARANTEZ] alanlar gerçek içerikle doldurulmalı.
 * Kural: kazanç vaadi yok, aciliyet baskısı yok.
 */

export type EmailContext = {
  appUrl: string;
  name: string | null;
  courseUrl: string;
  nextLesson: { title: string; url: string } | null;
  completedCount: number;
  totalLessons: number;
  marketingConsent: boolean;
  mentorshipUrl: string;
  order?: { id: string; programTitle: string; amountLabel: string; onboardingUrl: string };
  unsubscribe: { marketing: string; reminders: string };
};

type Rendered = { subject: string; html: string; text: string; unsubscribeUrl?: string };

const hello = (name: string | null) => (name ? `Merhaba ${escapeHtml(name)},` : "Merhaba,");
const p = (text: string) => `<p style="margin:0 0 16px">${text}</p>`;
const btn = (href: string, label: string) =>
  `<p style="margin:8px 0 24px">${emailButton(href, label)}</p>`;

function render(
  subject: string,
  preheader: string,
  htmlParts: string[],
  textParts: string[],
  unsubscribe?: { href: string; label: string },
): Rendered {
  return {
    subject,
    html: emailLayout({
      preheader,
      body: htmlParts.join(""),
      footerLinks: unsubscribe ? [unsubscribe] : [],
    }),
    text: [
      ...textParts,
      ...(unsubscribe ? [`${unsubscribe.label}: ${unsubscribe.href}`] : []),
    ].join("\n\n"),
    unsubscribeUrl: unsubscribe?.href,
  };
}

export function renderLifecycleEmail(template: EmailTemplate, c: EmailContext): Rendered {
  const reminderUnsub = { href: c.unsubscribe.reminders, label: "Kurs hatırlatmalarını kapat" };
  const marketingUnsub = {
    href: c.unsubscribe.marketing,
    label: "Bu e-postaları almak istemiyorum",
  };
  const next = c.nextLesson ?? { title: "Kursa devam et", url: c.courseUrl };

  const lessonCount = c.totalLessons > 0 ? `${c.totalLessons} ders` : "Kısa dersler";

  switch (template) {
    case "course_day1":
      return render(
        "Mini kursu nasıl kullanmalısın?",
        `${lessonCount}, kendi hızında.`,
        [
          p(hello(c.name)),
          p(
            "Mini kurs kısa derslerden oluşuyor. Her ders bir soruya odaklanıyor ve bir sonrakinin temelini oluşturuyor. En verimli kullanım için:",
          ),
          `<ul style="margin:0 0 16px;padding-left:20px"><li>Dersleri sırayla ilerlet; her ders bir öncekinin üzerine kuruluyor.</li><li>Her dersin sonunda kendi notlarını al.</li><li>Bitirdiğinde "Dersi tamamladım"a dokun; kaldığın yeri hatırlarız.</li></ul>`,
          btn(next.url, "İlk derse başla"),
        ],
        [
          `${c.name ? `Merhaba ${c.name},` : "Merhaba,"}`,
          "Mini kurs kısa derslerden oluşuyor. Dersleri sırayla ilerlet, notlar al ve bitirdiğinde dersi tamamlandı olarak işaretle.",
          `İlk derse başla: ${next.url}`,
        ],
        reminderUnsub,
      );

    case "course_day3":
      return render(
        "Bir işlem planında olması gereken üç şey",
        "Giriş, çıkış ve geçersizlik koşulu — işlemden önce yazılı.",
        [
          p(hello(c.name)),
          p(
            "Kursun ana fikirlerinden biri: bir işlemin kuralları işlemden <strong>önce</strong> yazılı olmalı. En azından şu üçü:",
          ),
          `<ol style="margin:0 0 16px;padding-left:20px"><li><strong>Giriş koşulu</strong> — hangi durumda işleme gireceksin?</li><li><strong>Çıkış koşulu</strong> — kâr ve zarar tarafında nerede çıkacaksın?</li><li><strong>Geçersizlik</strong> — fikrin hangi durumda yanlış sayılır?</li></ol>`,
          p(`Sıradaki dersin: <strong>${escapeHtml(next.title)}</strong>`),
          btn(next.url, "Derse devam et"),
        ],
        [
          `${c.name ? `Merhaba ${c.name},` : "Merhaba,"}`,
          "Bir işlemin kuralları işlemden önce yazılı olmalı: giriş koşulu, çıkış koşulu ve geçersizlik.",
          `Sıradaki dersin: ${next.title} — ${next.url}`,
        ],
        reminderUnsub,
      );

    case "course_reminder": {
      const progress =
        c.completedCount > 0
          ? `${c.completedCount}/${c.totalLessons} dersi tamamladın.`
          : "Henüz ilk derse başlamadın.";
      return render(
        "Kaldığın yerden devam etmek ister misin?",
        progress,
        [
          p(hello(c.name)),
          p(`${progress} Kurs seni bekliyor; kaldığın yeri hatırlıyoruz.`),
          p(`Sıradaki ders: <strong>${escapeHtml(next.title)}</strong>`),
          btn(next.url, "Kaldığın yerden devam et"),
          p(
            `<span style="color:#6b7280;font-size:13px">Şu an uygun değilse sorun değil; bu konuda başka hatırlatma göndermeyeceğiz.</span>`,
          ),
        ],
        [
          `${c.name ? `Merhaba ${c.name},` : "Merhaba,"}`,
          progress,
          `Sıradaki ders: ${next.title} — ${next.url}`,
        ],
        reminderUnsub,
      );
    }

    case "course_completed": {
      const parts = [
        p(hello(c.name)),
        p("Mini kursu tamamladın. Kısa bir özet:"),
        `<ul style="margin:0 0 16px;padding-left:20px"><li>Bir stratejiyi yazılı kurallarla tanımlamak</li><li>Riski işlemden önce belirlemek</li><li>Sonuçları işlem günlüğüyle değerlendirmek</li></ul>`,
        p(
          "Bir sonraki adım bu çerçeveyi kendi işlem planına uygulamak. Derslere istediğin zaman geri dönebilirsin.",
        ),
        btn(c.courseUrl, "Kursa dön"),
      ];
      const text = [
        "Mini kursu tamamladın. Bir sonraki adım bu çerçeveyi kendi işlem planına uygulamak.",
        `Kurs: ${c.courseUrl}`,
      ];
      // Mentorluk tanıtımı pazarlama niteliğinde: yalnız açık izin varsa eklenir.
      if (c.marketingConsent) {
        parts.push(
          p(
            `Kendi planın üzerinde birebir geri bildirim almak istersen <a href="${escapeHtml(c.mentorshipUrl)}" style="color:#1f5f4a">mentorluk programının kapsamını</a> inceleyebilirsin.`,
          ),
        );
        text.push(`Mentorluk programı: ${c.mentorshipUrl}`);
      }
      return render(
        "Mini kursu tamamladın",
        "Öğrendiklerinin kısa özeti.",
        parts,
        text,
        c.marketingConsent ? marketingUnsub : undefined,
      );
    }

    case "mentorship_followup":
      return render(
        "Mentorluk programı hakkında sorun var mı?",
        "Kapsam, süre ve koşullar tek sayfada.",
        [
          p(hello(c.name)),
          p(
            "Mentorluk programına göz attığını gördük. Karar vermeden önce kapsamı, görüşme düzenini, fiyatı ve iade koşullarını tek sayfada inceleyebilirsin.",
          ),
          p(
            "Programın sana uygun olup olmadığından emin değilsen bu e-postayı yanıtlayarak soru sorabilirsin.",
          ),
          btn(c.mentorshipUrl, "Program detaylarını incele"),
        ],
        [
          `${c.name ? `Merhaba ${c.name},` : "Merhaba,"}`,
          "Mentorluk programının kapsamını, fiyatını ve iade koşullarını tek sayfada inceleyebilirsin.",
          c.mentorshipUrl,
        ],
        marketingUnsub,
      );

    case "order_confirmation": {
      const o = c.order!;
      return render(
        `Sipariş onayı: ${o.programTitle}`,
        "Ödemen alındı, kaydın aktif.",
        [
          p(hello(c.name)),
          p(
            `<strong>${escapeHtml(o.programTitle)}</strong> için <strong>${escapeHtml(o.amountLabel)}</strong> tutarındaki ödemen alındı ve kaydın aktif.`,
          ),
          p(
            "Başlamak için kısa başlangıç formunu doldur; hedeflerini ve uygun zamanlarını paylaştıktan sonra ilk görüşmeyi planlayacağız.",
          ),
          btn(o.onboardingUrl, "Başlangıç formunu doldur"),
          p(
            `<span style="color:#6b7280;font-size:13px">Sipariş no: ${escapeHtml(o.id)}. Faturan ayrıca iletilecek.</span>`,
          ),
        ],
        [
          `${c.name ? `Merhaba ${c.name},` : "Merhaba,"}`,
          `${o.programTitle} için ${o.amountLabel} tutarındaki ödemen alındı ve kaydın aktif.`,
          `Başlangıç formu: ${o.onboardingUrl}`,
          `Sipariş no: ${o.id}`,
        ],
      );
    }
  }
}
