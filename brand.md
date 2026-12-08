# 🎨 Brand & Design Guidelines (`brand.md`)

> **İstanbul Üniversitesi • İktisat Fakültesi • Yönetim Bilişim Sistemleri (İÜ YBS)**  
> Mezun & Kariyer Takip Portalı — Görsel Kimlik ve Tasarım Sistemi

---

## 📑 İçindekiler

- [1. Marka Kimliği ve Konumlandırma](#1-marka-kimliği-ve-konumlandırma)
- [2. Logo ve Monogram Kullanımı](#2-logo-ve-monogram-kullanımı)
- [3. Renk Paleti](#3-renk-paleti)
- [4. Tipografi](#4-tipografi)
- [5. Arayüz Bileşenleri ve Düzen İlkeleri](#5-arayüz-bileşenleri-ve-düzen-ilkeleri)
- [6. Dil ve İletişim Tonu](#6-dil-ve-iletişim-tonu)

---

## 1. Marka Kimliği ve Konumlandırma

**İÜ YBS Mezun & Kariyer Portalı**, 1453'ten gelen köklü **İstanbul Üniversitesi** akademik mirasını modern **Yönetim Bilişim Sistemleri (MIS)** teknolojisiyle birleştiren kurumsal bir platformdur.

- **Ana Slogan:** *Teknoloji, Yönetim ve Verinin Kesiştiği Köklü Çatı*
- **Hedef Kitle:** Mezunlar, aktif lisans/lisansüstü öğrenciler ve akademik kadro.
- **Tasarım Felsefesi:** Fildişi zemin üzerinde lacivert, az altın ve serif başlıklarla (Source Serif 4; Cinzel yalnızca logoda) akademik kimliği taşıyan, ölçülü hareketli arayüz.

---

## 2. Logo ve Monogram Kullanımı

Logo; Beyazıt kapısı, kep ve altın kavisten oluşan yazısız portal işareti ile Cinzel `YBS` yazısıdır. Resmî İÜ amblemi kullanılmaz.

- **Dosyalar:** `backend/src/public/images/iu-ybs-logo.png` (açık zemin), `iu-ybs-logo-acik.png` (koyu zemin), `docs/logo/from_photo.py` ile `docs/logo/kaynak.webp` görselinden üretilir. `favicon.png` ve `favicon.ico` aynı işaretin sade hâlidir (kep, kapı, altın çizgi; `docs/logo/favicon.py`). Favicon değişirse sayfalardaki `?v=` artırılır.
- **Header ve footer:** `mintlifyTheme.js` içindeki `brandLockup()`; işaret, `YBS` ve "Mezun ve Kariyer Portalı" satırı. Footer'da büyük boyu kullanılır.
- **React panel:** Kenar çubuğunun üstünde aynı işaret.

---

## 3. Renk Paleti

Uygulama fildişi zemin kullanır. Gece laciverti zemin yalnızca video açılışı, liste sayfası başlıkları, profil başlığı, kapanış ve footer bölümlerinde bulunur. Değerlerin kaynağı `backend/src/views/mintlifyTheme.js` içindeki `:root` bloğudur.

| Renk | Değer | CSS değişkeni | Kullanım |
|---|---|---|---|
| Zemin | `#f7f2e8` | `--canvas` | Sayfa |
| Kâğıt | `#fffdf8` | `--paper` | Form alanları, panel kartları |
| Kum | `#efe7d8` | `--sand` | Form bölümleri |
| Yüzey | `#efe7d8` / `#f3ecdf` | `--surface` / `--surface-soft` | Rozet, hover, ikincil bölüm |
| Metin | `#14202e` | `--ink` | Başlık ve ana metin |
| İkincil metin | `#56534d` / `#5e5b54` | `--steel` / `--muted` | Açıklama ve etiket |
| Çizgi | `#d9cfbd` | `--hairline` | Ayırıcı |
| Alan çizgisi | `#8f8571` | `--field-line` | Form alanı kenarlığı |
| Lacivert | `#1b3a5c` | `--brand-green` | Birincil düğme, odak halkası, aktif öğe |
| Koyu lacivert | `#122842` | `--brand-green-deep` | Hover |
| Açık lacivert | `#e6edf4` | `--brand-green-soft` | Rozet zemini, koyu zeminde vurgu metni |
| Altın | `#c9a24b` | `--brand-gold` | Hero birincil düğmesi, koyu zeminde sayılar, ince çizgi |
| Gece laciverti | `#0d1b2e` | `--canvas-dark` | Koyu bantlar |
| Başarı | `#12704d` | `--brand-annotate` | Olumlu durum |
| Uyarı | `#8f5a06` | `--brand-warn` | Bekleyen durum |
| Hata | `#b3261e` | `--brand-error` | Hata ve silme |

- `--brand-green` adı eski şablondan kaldı; değeri laciverttir.
- Altın, açık zemin üzerinde metin rengi olmaz (kontrast yetersiz).
- Koyu zemin üzerinde lacivert metin kullanılmaz; beyaz veya `#e6edf4` kullanılır.

---

## 4. Tipografi

| Aile | Değişken | Kullanım |
|---|---|---|
| Cinzel | `--font-title` | Yalnızca logo |
| Source Serif 4 | `--font-display` | Tüm başlıklar ve büyük rakamlar |
| Inter | `--font-sans` | Diğer tüm arayüz metni |
| Geist Mono | `--font-mono` | Yalnızca kod örnekleri ve küçük veri etiketleri |

---

## 5. Arayüz Bileşenleri ve Düzen İlkeleri

- **Header:** Fildişi, yapışkan; solda monogram ve `YBS Portal`, ortada role göre menü, sağda giriş veya kullanıcı düğmeleri.
- **Ana sayfa açılışı:** Sessiz kampüs videosu oynar (`public/videos/kampus.mp4`; `main(1).mov` dosyasının 10,1. saniyeden sonrası, kapıdan giriş yok). Videonun kendi "İstanbul Üniversitesi" yazılı sahnesi (yaklaşık 11–14,6. sn) atlanır; ekran karartılmaz. Kapanış bandında (ziyaretçiye kayıt, yöneticiye panel) fotoğraf yoktur: bant görününce dağınık altın noktalar toplanıp ağ çizgileriyle "YBS" yazısını oluşturur (`canvas.join-net`, Source Serif 4 kalın). Birkaç saniyede bir kenardan yeni bir nokta halka dalgasıyla gelip yerine oturur; imleç noktaları hafifçe iter. Hareket azaltma tercihinde ağ durağan çizilir. Panel sayfa başlıklarında sağa doğru açılan altın nokta ızgarası vardır. 3B kapı çizimleri kaldırıldı.
- **Ana sayfa düzeni:** Fildişi `#f7f2e8`, kum `#efe7d8` ve gece laciverti bölümler; kart yerine ince çizgi, büyük serif başlık ve rakam. Duyurular bloğu duyurular sayfasındaki satırı kullanır (önce sabitlenenler, en çok 3). Kapanıştaki gece laciverti bant ziyaretçiye kayıt çağrısı, yöneticiye "Yönetim paneli" gösterir; diğer üyelere gösterilmez.
- **Diğer liste sayfaları:** Tam genişlikte gece laciverti başlık bandı, çizgiyle ayrılan büyük rakamlar, çerçevesiz tablo.
- **Bölümler:** İktisat Fakültesi'nden 5 bölüm (Ekonometri, İktisat, İşletme, Maliye, YBS); her bölümün konusuna uygun fotoğrafı bölüm koduna bağlıdır (`departmentViews.js` içinde `PHOTOS`). Yan yana dikey fotoğraf panelleri, satır başına en çok 6. Üzerine gelinen veya odaklanan panel genişler; fakülte, açıklama ve ilan bağlantısı görünür. 860px altında paneller alt alta dizilir. Panellerin kenarları sayfa kenar boşluğuyla, başlık ve açıklama aynı sol hizayla başlar.
- **Bölüm detayı:** Tam genişlikte bölüm fotoğrafı üzerinde başlık; solda bilgi, sağda ilan listesi, altta sonraki bölüm. Liste fotoğrafı detay fotoğrafına geçişle bağlanır (`@view-transition`).
- **Duyurular:** Kısa başlık ve açıklama; altında sayılı kategori düğmeleri ve arama. Sabitlenen en çok iki duyuru üstte kum rengi kartta, diğerleri aya göre gruplanmış satırlarda: solda küçük tarih, sağda yeşil kategori, serif başlık ve iki satırlık özet (`views/announcementShared.js`, ana sayfa da kullanır). Yeni duyuru formu yalnızca akademik personele ve yöneticiye, kapalı (`<details>`) gelir. Başlıktaki emoji ve simgeler gösterilmez. Detay sayfası tek okunaklı sütun (kategori, başlık, yazar · tarih, metin), altında "Diğer duyurular".
- **İlanlar:** Kampüs kapısı fotoğraflı üst alan, altına binen arama çubuğu (arama, çalışma şekli, bölüm, yeni ilan). Solda şirket logolu satırlar, sağda seçilen ilanın sabit detay paneli; 980px altında satır doğrudan detay sayfasına gider. Logosu olmayan şirket harf karosu alır. Logolar `backend/src/public/images/sirketler/`.
- **Giriş:** Solda kartsız form, sağda sayfa kenarına dayanan Beyazıt Kulesi fotoğrafı; 900px altında fotoğraf üstte.
- **Kayıt:** Solda temiz (karartmasız, yazısız) meydan fotoğrafı, sağda üstte adım çizgileri ve üç adımlı form. İsteğe bağlı alanlar kapalı bölümde. Ziyaretçi "Başvur" veya "Yeni ilan oluştur" düğmesinden gelirse adımların altında kum rengi bilgi satırı çıkar ve giriş sonrası aynı sayfaya dönülür. Şifre ve doğrulama sayfaları önceki düzeni kullanır.
- **İlan detayı:** Büyük logo ve başlık, künye satırı, serif açıklama, sağda başvuru düğmeleri. Altta gece laciverti bantta başvuru adımları ve "Başvuruya başla" düğmesi; şirket sitesine yönlendirme yoktur. Gelen başvurular yalnızca ilan sahibine ve yöneticiye görünür.
- **Başvuru formu (`/job-postings/:id/apply`):** Dört adım ve ilerleme çizgisi: iletişim, özgeçmiş (profildeki CV veya PDF yükleme), ilanın soruları (evet/hayır, sayı, seçim, metin), ön yazı ve onay özeti. İlan sahibi soruları ilan oluştururken veya düzenlerken ekler (en çok 5).
- **Başvurular:** Aday ve ilan sahibi ayrı görünür: "Gönderdikleriniz" ve ilana göre gruplanan "İlanlarınıza gelenler". Durum sayıları süzgeçtir; üç parçalı çizgi aşamayı gösterir. Satır detay sayfasına gider; işlemler oradadır.
- **Topluluk (`/users`):** Yıllık düzeni: kum rengi başlık bandı, solda büyük mezuniyet yılı, sağda kişi satırları. Sekmeler Mezunlar, Öğrenciler, Akademik kadro; arama, bölüm ve mentör süzgeci. Fotoğrafı olmayan kişi baş harf alır. Akademik kadro fakültenin resmi sayfasından gelir (`backend/src/data/academicStaff.js`): her bölümden dört önemli isim, mezun ve öğrenci satırlarıyla aynı düzende, solda fotoğraf (yoksa baş harf), unvan, birim ve görev; ad resmi profil sayfasına gider. Portaldaki akademik ve yönetici hesaplarını yalnızca yönetici, Portal hesapları sekmesinde görür. Düzenle ve sil yalnızca yetkiliye görünür.
- **Başvuru detayı:** Solda gönderilen mektup, telefon, CV bağlantısı ve ilan sorularına verilen cevaplar; sağda durum çizgisi ve işlemler. Mektup, logo ve durum etiketi `views/jobShared.js` içindedir. Düğmeler role göre gösterilir (`utils/permissions.js`).
- **Profil (`/users/:id`):** Koyu bant yok. Solda büyük fotoğraf (yoksa baş harf), yeşil rol · bölüm satırı, serif ad ve tek satırlık tanıtım. Solda Hakkında ve bilgi listesi, sağda kum rengi kutularda iletişim, özgeçmiş ve portal bağlantıları. Sahibi profili, fotoğrafı ve CV'yi aynı sayfanın altındaki "Profili düzenle" bölümünde değiştirir. Depolama sağlayıcısı (Cloudinary vb.) kullanıcıya gösterilmez.
- **Hakkında:** Büyük başlık, İktisat Fakültesi kütüphanesi fotoğrafı, kullanıcı satırları, adres. Sitede teknik mimari, API veya teknoloji bilgisi gösterilmez.
- **Fotoğraf kaynakları (Wikimedia Commons):** Sitede künye satırı gösterilmez. Atıf isteyen (CC BY-SA) fotoğraflar: `portal/kule-genis.webp` ([Selencimenci](https://commons.wikimedia.org/wiki/File:Beyazit_Tower.png), 4.0), `portal/kule.webp` ([Selencimenci](https://commons.wikimedia.org/wiki/File:Beyaz%C4%B1t_Tower.png), 4.0), `portal/meydan.webp` ([Alikural](https://commons.wikimedia.org/wiki/File:Beyaz%C4%B1t_Square_in_November_2022..jpg), 4.0), `portal/kutuphane.webp` ([Kadı](https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_%C3%9Cniversitesi_%C4%B0ktisat_Fak%C3%BCltesi_K%C3%BCt%C3%BCphanesi_(03102023).jpg), 4.0), `bolumler/ikt.webp` ([Jorge Franganillo](https://commons.wikimedia.org/wiki/File:Istanbul_-_Grand_Bazaar_(55106527962).jpg), CC BY 4.0). Atıf gerektirmeyen (CC0): `bolumler/` içinde `ybs` ([Markus Spiske](https://commons.wikimedia.org/wiki/File:Colorful_code_(Unsplash).jpg)), `eko` ([Negative Space](https://commons.wikimedia.org/wiki/File:Blur-chart-data-69760.jpg)), `isl` ([Acode37](https://commons.wikimedia.org/wiki/File:IFM_G%C3%B6rsel_(cropped).jpg)), `mly` ([Kevin Schneider](https://commons.wikimedia.org/wiki/File:Stacks_of_Coins.jpg)); ilanlar sayfasının kapağı `portal/ofis.webp` ([Crew](https://commons.wikimedia.org/wiki/File:Desks_in_an_open_office_space_(Unsplash).jpg)). Ana sayfadaki kule fotoğrafı 2880 px genişliğindedir.
- **Köşe:** Düğme ve alanlarda 8 px, kartlarda 12 px.
- **Gölge:** Yüzeyler düz kalır; ayrımı ince çizgi yapar.
- **Odak:** Tüm etkileşimli öğelerde lacivert `:focus-visible` halkası.
- **Hareket:** Ana sayfada video oynar, sayılar sayar, filtre göstergesi kayar, bölümler belirir.
- **Mobil:** Menü yatay kaydırılır; sayfa yatay taşmaz.

---

## 6. Dil ve İletişim Tonu

- **Dil:** Türkçe. Kullanıcı sayfalarında API yolu, HTTP metodu veya kayıt numarası gösterilmez.
- **Ton:** Saygılı, akademik ve yönlendirici.
- **Görsel temizlik:** Emoji ve süs simgesi yerine tipografik hiyerarşi.
