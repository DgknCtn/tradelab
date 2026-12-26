/**
 * Mini kurs için başlangıç taslağı. Piyasadan ve stratejiden bağımsız genel ilkeler içerir;
 * kurucunun kendi yöntemi, örnekleri ve videolarıyla yönetim panelinden güncellenmelidir
 * (claude.md 4.3). Kural: kazanç vaadi, al-sat önerisi ve gerçek varlık adı yok.
 */
export const COURSE = {
  slug: "trading-temelleri",
  title: "Sistematik Trading'e Giriş",
  description:
    "Altı kısa derste rastgele işlemden yazılı bir plana geçiyorsun. Her dersin sonunda kendi planına ekleyeceğin küçük bir çalışma var.",
};

export const LESSONS = [
  {
    slug: "sistematik-yaklasim",
    title: "Trading'e sistematik yaklaşım",
    summary: "Kurallı işlem ile o anki hisle açılan işlem arasındaki fark ve kursun çerçevesi.",
    body: `Bir işlemin kazançla kapanması, o işlemin iyi bir karar olduğunu göstermez. Kötü bir karar şansla kazandırabilir, iyi bir karar da zararla sonuçlanabilir. Tek tek sonuçlara bakarak öğrenmeye çalışmak bu yüzden yanıltıcıdır.

Sistematik yaklaşım, sonucu değil **kararı** tekrarlanabilir hâle getirir: aynı koşullar oluştuğunda aynı şeyi yaparsın ve bunu yeterince tekrarladıktan sonra yöntemini değerlendirebilirsin.

## Rastgele işlem nasıl görünür?

- Giriş nedeni işlemden sonra bulunur.
- Zarar büyüdükçe çıkış noktası değişir.
- Her kayıptan sonra yeni bir yöntem aranır.
- Pozisyon büyüklüğü o günkü güvene göre belirlenir.

Bunların ortak noktası, geriye dönüp neyin işe yaradığını anlamanın mümkün olmamasıdır. Kural yoksa ölçülecek bir şey de yoktur.

## Çerçevenin dört parçası

1. **Strateji:** Hangi koşulda işlem açıyorsun, hangi koşulda fikrin yanlış sayılıyor?
2. **Risk:** Yanılırsan ne kadar kaybediyorsun?
3. **Günlük:** Ne yaptığını ve neden yaptığını kaydediyor musun?
4. **Değerlendirme:** Kayıtlara bakıp neyi değiştireceğine nasıl karar veriyorsun?

Sonraki dersler bu dört parçayı sırayla ele alıyor.

> Hiçbir sistem kaybı ortadan kaldırmaz. Amaç, kaybın önceden bilinen ve göze alınan bir sınırda kalmasıdır.

## Bu dersin çalışması

Son açtığın üç işlemi (ya da takip ettiğin üç fikri) düşün. Her biri için şu iki soruyu yaz:

- İşleme girme nedenim, girmeden önce yazılı mıydı?
- Hangi durumda yanılmış olacağımı biliyor muydum?

Cevaplar "hayır" ise sorun değil. Kursun geri kalanı tam olarak bunun için.`,
  },
  {
    slug: "strateji-tanimlama",
    title: "Strateji nasıl tanımlanır?",
    summary: "Bir fikri, başkasının da aynen uygulayabileceği yazılı kurallara dönüştürmek.",
    body: `"Trend yönünde işlem açarım" bir strateji değil, bir eğilimdir. İki kişi aynı grafiğe bakıp bu cümleyle iki farklı işlem açabilir.

İyi bir tanımın sınavı basittir: **kurallarını başka birine versen, aynı grafikte aynı kararı verir mi?**

## Yazılması gereken dört kural

**1. Bağlam.** Hangi piyasada, hangi zaman diliminde ve hangi koşullarda işlem arıyorsun? Neyi yapmayacağını yazmak da bağlamın parçasıdır.

**2. Giriş koşulu.** Gözlemlenebilir olmalı. "Fiyat güçlü görünüyorsa" yerine "günlük mum, işaretlediğim seviyenin üstünde kapandıysa" gibi.

**3. Geçersizlik.** Fikrinin yanlış olduğunu gösteren nokta. Kaybetmek istediğin tutardan değil, fikrin mantığından çıkar: hangi fiyat hareketi giriş nedenini ortadan kaldırır?

**4. Çıkış.** İşlem lehine gittiğinde nerede ve nasıl çıkacaksın? Tek seferde mi, kademeli mi?

## Belirsiz ifadeleri yakala

Yazdığın kurallarda şu kelimeleri ara: *güçlü, zayıf, iyi görünüyor, yeterince, genelde.* Her biri karar anında yoruma dönüşür. Yerine ölçülebilir bir koşul koy.

## Kısa bir örnek

- **Bağlam:** Günlük grafik. Önemli veri açıklamasının olduğu gün yeni işlem yok.
- **Giriş:** Daha önce en az iki kez dönülen seviyenin üstünde günlük kapanış.
- **Geçersizlik:** Seviyenin altında yeni bir günlük kapanış.
- **Çıkış:** Bir önceki belirgin tepe bölgesi.

Bu örnek işe yarayan bir strateji iddiası değildir; yalnızca kuralların ne kadar açık yazılması gerektiğini gösterir.

## Bu dersin çalışması

Kendi yaklaşımını dört başlık altında, toplam on satırı geçmeyecek şekilde yaz. Sonra belirsiz kelimelerin altını çiz ve her birini ölçülebilir bir koşulla değiştir.`,
  },
  {
    slug: "risk-yonetimi",
    title: "Risk yönetimi ve işlem planı",
    summary: "Kaybı ve pozisyon büyüklüğünü işlemden önce hesaplamak.",
    body: `Bir işlemde kontrol edebileceğin tek şey, yanıldığında ne kadar kaybedeceğindir. Bunu bile her zaman tam kontrol edemezsin: sert hareketlerde emirler planladığın fiyattan gerçekleşmeyebilir.

## Kayıplar simetrik değildir

Kaybettiğini geri kazanmak için gereken oran, kayıp büyüdükçe hızla artar:

- %10 kayıp için yaklaşık %11 kazanç
- %25 kayıp için yaklaşık %33 kazanç
- %50 kayıp için %100 kazanç

Kaybı küçük tutmak bu yüzden stratejinin bir ayrıntısı değil, temelidir.

## Pozisyon büyüklüğünü hesaplamak

Önce ne kadar almak istediğine değil, ne kadar kaybetmeyi göze aldığına karar ver:

1. **Risk tutarı** = hesap büyüklüğü × işlem başına risk oranı
2. **Birim risk** = giriş fiyatı ile geçersizlik fiyatı arasındaki fark
3. **Pozisyon** = risk tutarı ÷ birim risk

Örnek: 50.000 TL'lik bir hesapta işlem başına %1 risk 500 TL eder. Giriş 100 TL, geçersizlik 95 TL ise birim risk 5 TL'dir. 500 ÷ 5 = 100 adet, yani 10.000 TL'lik pozisyon.

Geçersizlik noktan uzaklaşırsa pozisyon küçülür; risk tutarı aynı kalır. Sırayı tersine çevirip geçersizliği istediğin pozisyona göre kaydırırsan hesap anlamını yitirir.

> Kaldıraç bu hesabı değiştirmez, yalnızca hatanın bedelini hızlandırır. Kaldıraçlı işlemlerde yatırdığın tutarın tamamını kaybedebilirsin.

## Üç sınır belirle

- **İşlem başına sınır:** Tek işlemde kaybetmeyi göze aldığın oran.
- **Günlük ya da haftalık sınır:** Ulaşınca işlem yapmayı bıraktığın nokta.
- **Toplam açık risk:** Birbirine benzer hareket eden işlemler aslında tek bir büyük işlemdir.

## Bu dersin çalışması

Üç sınırını yaz. Ardından geçen dersteki kuralların için hayalî bir giriş ve geçersizlik fiyatı seçip pozisyon büyüklüğünü adım adım hesapla.`,
  },
  {
    slug: "islem-gunlugu",
    title: "İşlem günlüğü",
    summary: "Neyi kaydedeceğin ve kayıtlardan nasıl sonuç çıkaracağın.",
    body: `Hafıza kazanan işlemleri parlatır, kaybedenleri bulanıklaştırır. Günlük bunun panzehiridir: ne düşündüğünü, sonucu bilmeden önce yazarsın.

## İşlemden önce

- Tarih, piyasa ve zaman dilimi
- Hangi kurala göre giriyorsun?
- Giriş, geçersizlik ve çıkış fiyatı
- Risk tutarı

## İşlemden sonra

- Gerçekleşen giriş ve çıkış
- Sonuç, risk birimi (**R**) olarak
- Plana uydun mu? Evet ya da hayır
- Tek cümlelik not

## Neden R?

R, işlem başına göze aldığın risk tutarıdır. 500 TL risk alıp 1.000 TL kazandıysan sonuç +2R, planladığın gibi kaybettiysen -1R olur. Hesap büyüklüğün değişse de işlemlerini aynı ölçekte karşılaştırabilirsin.

## En değerli sütun: plana uydun mu?

İşlemleri iki gruba ayır: plana uyulanlar ve uyulmayanlar.

- Kayıplar çoğunlukla **uyulmayanlarda** ise sorun strateji değil, uygulamadır.
- Plana uyduğun hâlde uzun süre kaybediyorsan stratejinin kendisini incelemen gerekir.

Bu ayrımı yapmadan strateji değiştirmek, aynı sorunu yeni bir yönteme taşımaktır.

## Haftalık değerlendirme

Haftada bir kez, piyasa kapalıyken ya da işlem yapmadığın bir saatte otur ve üç soruya cevap ver:

1. Bu hafta kaç işlemde plana uydum?
2. En sık tekrarladığım hata neydi?
3. Gelecek hafta değiştireceğim **tek** şey ne?

## Bu dersin çalışması

Bir tablo ya da defter aç ve yukarıdaki başlıkları yaz. Geçmişten hatırladığın bir işlemi örnek olarak doldur; hangi alanları dolduramadığına dikkat et.`,
  },
  {
    slug: "strateji-testi",
    title: "Strateji testine giriş",
    summary: "Bir fikri gerçek parayla denemeden önce nasıl sınayabileceğin.",
    body: `Yazılı kuralların varsa onları geçmişe bakarak sınayabilirsin. Amaç stratejinin "kanıtlanması" değil, ondan ne bekleyebileceğini öğrenmektir.

## Üç aşama

**1. Geçmiş veride deneme.** Grafiği geçmişe sar, ilerisini görmeden adım adım ilerle ve kurallarına uyan her işlemi günlüğüne yaz. Yalnızca hoşuna gidenleri değil, hepsini.

**2. Demo ile ileri test.** Aynı kuralları gerçek zamanda, para riske atmadan uygula. Burada asıl ölçtüğün, kurallara canlı koşullarda uyup uyamadığındır.

**3. Küçük tutarla başlama.** Demo ile gerçek para arasındaki psikolojik fark büyüktür. Geçişi, tamamını kaybetmeyi göze alabileceğin küçük bir tutarla yap.

## Neye bakmalı?

- **Kazanma oranı** tek başına anlamsızdır.
- **Ortalama kazanç ve ortalama kayıp**, R cinsinden.
- **Beklenti** = (kazanma oranı × ortalama kazanç) − (kaybetme oranı × ortalama kayıp)
- **En uzun kayıp serisi:** Buna dayanabilir misin?

Örnek: İşlemlerin %40'ı ortalama 2R kazandırıyor, %60'ı 1R kaybettiriyorsa beklenti 0,4 × 2 − 0,6 × 1 = 0,2R olur. Komisyon ve fiyat farkı bu sayıdan ayrıca düşer.

## Sık yapılan üç hata

- **Az örnek:** On işlemlik sonuç neredeyse hiçbir şey söylemez. Yüz işlem bile kesinlik vermez, yalnızca daha iyi bir fikir verir.
- **Aşırı uydurma:** Kuralları geçmiş grafiğe tam oturana dek değiştirmek, geleceği değil geçmişi tarif eder.
- **Geleceği görmek:** Karar anında bilinmeyen bir bilgiyi, örneğin henüz kapanmamış bir mumun kapanışını kullanmak.

> Geçmiş sonuçlar gelecekteki sonuçların göstergesi değildir. Test, belirsizliği azaltır; ortadan kaldırmaz.

## Bu dersin çalışması

Kurallarını geçmiş grafikte yirmi örnek üzerinde uygula ve her birini R olarak kaydet. Sonuçtan çok şuna dikkat et: hangi kuralı uygularken tereddüt ettin? O kural henüz yeterince açık değil.`,
  },
  {
    slug: "yol-haritasi",
    title: "Kişisel yol haritan",
    summary: "Yazdıklarını tek sayfalık bir plana ve sürdürebileceğin bir rutine dönüştürmek.",
    body: `Elinde artık bir planın parçaları var. Bu derste onları tek sayfada topluyorsun.

## Tek sayfalık işlem planı

1. **Bağlam:** Piyasa, zaman dilimi, işlem yapmayacağım durumlar
2. **Giriş koşulu**
3. **Geçersizlik**
4. **Çıkış**
5. **Risk:** İşlem başına, günlük ya da haftalık ve toplam sınır
6. **Rutin:** Ne zaman hazırlanıyorum, ne zaman değerlendiriyorum?

Bir sayfaya sığmıyorsa büyük ihtimalle fazla karmaşıktır.

## Nereden devam etmeli?

**Yeni başlıyorsan** acele etme. Önce kurallarını geçmiş grafikte uygula, sonra demoda. Gerçek para, günlüğün düzenli tutulduktan sonra gelir.

**Bir süredir işlem yapıyorsan** strateji aramayı bırak ve son işlemlerini "plana uydum / uymadım" diye ayır. Çoğu zaman ilk iyileştirme burada bulunur.

## Dört haftalık başlangıç

- **1. hafta:** Planını yaz, belirsiz ifadeleri temizle.
- **2. hafta:** Geçmiş grafikte en az yirmi örnek kaydet.
- **3. hafta:** Demoda uygula. Tek hedefin plana uymak.
- **4. hafta:** Günlüğünü oku, tek bir şeyi değiştir.

## Planı ne zaman değiştirmeli?

Kötü bir günün ardından değil. Değişiklikleri yalnızca haftalık değerlendirmede, kayda dayanarak ve birer birer yap; aksi hâlde hangisinin işe yaradığını bilemezsin.

## Son çalışma

Tek sayfalık planını yaz ve işlem yaptığın yerde görebileceğin bir noktaya koy. Bir ay sonra bu sayfaya dönüp neyin değiştiğine bak.

Kurstaki derslere istediğin zaman geri dönebilirsin.`,
  },
];
