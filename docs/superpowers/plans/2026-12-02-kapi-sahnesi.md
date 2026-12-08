# Ana Sayfa: Kapıdan Giriş Sahnesi

Tarih: 2 Aralık 2026. Esin: cosmopolhackathon.com (tarz; logo, çizim ve metin alınmaz).

## İstek

- Ziyaretçi aşağı kaydırdıkça İstanbul Üniversitesi ana kapısından içeri girer.
- Sonrası örnek sitenin tarzında ilerler.
- Video ana sayfada oynamaz; kodda ve diskte kalır.
- Rotalar, formlar, veriler ve bağlantılar değişmez.

## Kaynak

`videos/main(1).mov` (1920×1080), 0–6,2 saniye: kamera kapıya yaklaşır, kemerden ışık çıkar, ekran beyaza döner. 64 kare çıkarılır:

| Set | Klasör | Boyut |
|---|---|---|
| Masaüstü | `public/images/gate/w/` | 1600×900 WebP |
| Mobil | `public/images/gate/m/` | 810×1080 orta kesit, WebP |

## Sahne

`.gate-scene` uzun bir bölümdür; içindeki `.gate-stage` ekrana yapışır. Kaydırma oranı `p` 0–1 arasıdır.

| p | Görüntü |
|---|---|
| 0 | Kapı uzakta, "Kaydırarak girin" ve "Sahneyi geç" |
| 0–0,70 | Kareler ilerler, kapıya yaklaşılır |
| 0,08 / 0,24 / 0,40 | "Mezun.", "Öğrenci.", "Kariyer." sırayla belirir |
| 0,56–0,66 | Kelimeler söner, perde açılır, ışık büyür |
| 0,66–0,78 | Işık fildişi zemine döner, header koyu yazıya geçer |
| 0,78–0,90 | H1, açıklama ve üç düğme gelir |

- Canvas komşu iki kareyi karıştırarak çizer; hareket kaydırmayı yumuşak izler.
- Yükleme sırası: ilk kare, her sekizinci kare, kalanlar. Eksik karede en yakın yüklü kare çizilir.
- JavaScript yoksa, hareketi azalt veya veri tasarrufu açıksa tek kapı karesi ve H1 görünür.
- Görünmeyen düğmeye klavyeyle gelinirse sahne sonuna kaydırılır.

## Video

`homeView.js` içinde `HERO_MODE = 'gate'`. Değer `'video'` yapılırsa eski video hero geri gelir. Video işaretlemesi, stili ve betiği silinmez.

## Tasarım dili (yalnız ana sayfa)

- Fildişi `#f7f2e8`, kum `#efe7d8`, gece laciverti `#0d1b2e`. Altın yalnız birincil düğmede ve küçük vurguda.
- Başlıklar Source Serif 4 (400), gövde Inter, logo Cinzel.
- Kart, gölge, kayan vurgu ve ikon motifi yok; ince çizgi, büyük rakam ve boşluk var.

| Bölüm | Zemin | Düzen |
|---|---|---|
| Sayılar | Lacivert | Solda dev kullanıcı sayısı, sağda üç çizgili satır |
| İlanlar | Fildişi | Solda öne çıkan ilan, sağda satırlar; filtre aynı |
| Duyurular | Kum | Büyük gün rakamı, başlık, kategori |
| Portal | Lacivert | Solda yapışık başlık, sağda dört satır |
| Vizyon | Fildişi | Kemer içinde kampüs fotoğrafı; metin kemerin içinde renk değiştirir |
| Bölümler | Kum | İki çizgili liste |
| Kapanış | Lacivert | Dev çağrı, düğmeler, kemer içinde kapı |

## Doğrulama

1440 ve 375 px: sahnenin beş noktası, her bölüm, filtre, yatay taşma, konsol. Hareketi azalt modu. Backend ve frontend testleri. Diğer sayfaların görünümü değişmemeli.
