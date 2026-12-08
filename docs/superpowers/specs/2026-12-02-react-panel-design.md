# React Panel Tasarımı

Tarih: 2 Aralık 2026. Durum: onay bekliyor. Kod yazılmadı.

## Amaç

Kullanıcı panelini (`/dashboard`) ve admin panelini (`/admin`) modern, sade ve profesyonel bir React arayüzüne taşımak. Kullanıcı mevcut tasarımı beğenmiyor ve ShitUI kullanmak istiyor.

## Kullanıcının kararları

- Yaklaşım B: panel ve admin React olur.
- Tasarım modern, sade ve profesyonel olur.
- Ana sayfadaki video kaldırılmaz.
- Az token harcanır.

Bu belgedeki diğer kararlar öneridir.

## Kapsam dışı

- Ana sayfa, ilanlar, başvurular, kullanıcılar, bölümler, duyurular ve giriş sayfaları Express'te kalır. Bu sayfaların düzeni ayrı bir iş olur.
- Veritabanı şeması, giriş akışı ve roller değişmez.
- Genel `/api/*` uçlarının yetkilendirmesi bu işte değişmez (bkz. Güvenlik notu).
- Koyu tema, neon renkler, 3D ve canlı (websocket) veri yok.

## Yaklaşımlar

| | Artı | Eksi | Sonuç |
|---|---|---|---|
| A: Express'te kal | Build yok | ShitUI uyarlanır, kurulamaz | Seçilmedi |
| B: React panel | ShitUI kurulur; genel sayfalar etkilenmez | Build adımı ve iki yeni JSON ucu | **Kullanıcı seçti** |
| C: Tümü Next.js | Tek teknoloji | 11 view dosyası yeniden yazılır | Seçilmedi |

## Mimari

```
Tarayıcı -> Express :3000
             /dashboard, /admin      -> React uygulaması (index.html)
             /panel-assets/*         -> derlenmiş JS ve CSS
             /api/panel/dashboard    -> JSON (yeni)
             /api/panel/admin        -> JSON (yeni)
             POST /dashboard/*, POST /admin/* -> mevcut işlemler
             diğer sayfalar          -> mevcut Express view'ları
```

- Yeni klasör: `Alumni/frontend/` (Vite, React, TypeScript, Tailwind, shadcn CLI).
- Ayrı frontend servisi yok. Oturum çerezi aynı origin'de çalışır; CORS veya token taşıma gerekmez.
- `backend/Dockerfile` çok aşamalı olur: önce `frontend` derlenir, çıktı `/app/panel` altına kopyalanır. Compose `./backend/src` klasörünü `/app/src` üzerine bağladığı için çıktı `src` içine konmaz.
- `docker-compose.yml` build context'i `.` ve dockerfile `backend/Dockerfile` olur. Dockerfile'daki `COPY` yolları buna göre değişir.
- Kök `.dockerignore` eklenir: `.env`, `.git`, `node_modules`, `logs`, `backend/src/public/videos`, `backend/src/public/uploads`. Video ve uploads, volume ile konteynere gelmeye devam eder.
- `docker compose up` kuralı korunur. Var olan imajlarda değişikliği almak için bir kez `docker compose up --build` gerekir.
- `GET /dashboard` ve `GET /admin`, mevcut `authenticate`, `checkAccountStatus` ve `authorize('admin')` zincirinden geçtikten sonra `index.html` gönderir.
- Geliştirmede Vite sunucusu `/api`, `/login`, `/logout` ile POST isteklerini 3000 portuna yönlendirir.

## Sunucu değişiklikleri

1. `GET /api/panel/dashboard`: `authenticate`, `checkAccountStatus()`. Yanıt: `user`, `roleProfile` ve role ait listeler. Mevcut `renderDashboard` sorguları kullanılır.
2. `GET /api/panel/admin`: ek olarak `authorize('admin')`. Yanıt: beş liste.
3. Alanlar açıkça seçilir. `password_hash` gibi alanlar hiçbir yanıtta yer almaz.
4. Mevcut POST rotaları aynı adreste kalır. `Accept: application/json` gelirse redirect yerine JSON döner: başarıda `200 {"message": "..."}`, doğrulama hatasında `400 {"error": "..."}`, kayıt yoksa `404`. Form ile gelen isteklerde redirect davranışı sürer.
5. `adminController` içindeki `redirectWithMsg` ve `redirectWithErr` bu ayrımı tek yerde yapar. `dashboardController` aynı yardımcıyı kullanır.
6. `dashboardViews.js` ve `adminViews.js`, React panel doğrulanana kadar kalır. Silinmeleri ayrı onay ister.

## Ekranlar

Sol sidebar role göre dolar, mobilde çekmece olur. Menü öğeleri mevcut `getNavItemsForUser` rol listesinden gelir; panel dışı öğeler Express sayfalarına gider.

| Rol | KPI | Ana alan | Yan alan |
|---|---|---|---|
| Öğrenci | Başvuru, bekleyen başvuru, mentörlük talebi, uygun mentör | Başvurular, mentörlük talepleri | Yeni mentörlük talebi, profil özeti |
| Mezun | İlan, bekleyen talep, kabul edilen talep | Gelen talepler (Kabul Et, Reddet), ilanlar | Mentörlük aç/kapat, profil özeti |
| Akademik | Duyuru, sabit duyuru | Son duyurular | Duyuru yayınla, profil özeti |
| Admin (`/dashboard`) | Admin KPI'ları | Başvuru durum grafiği, son ilanlar | Admin paneline geçiş |

`/admin` sekmeleri: Genel Bakış, Kullanıcılar, Bölümler, Duyurular, İlanlar, Başvurular. Admin `/dashboard` ekranı verisini `/api/panel/admin` üzerinden alır.

- Grafikler: başvuru durum dağılımı (yatay çubuk) ve aylık başvuru sayısı (çubuk). Veri mevcut kayıtlardan tarayıcıda hesaplanır. Sayı uydurulmaz.
- Tablolarda arama ve sayfalama var.
- Her veri alanında yükleniyor, boş ve hata durumu var.
- Silme işlemleri onay penceresi ister. Başarı ve hata toast ile gösterilir.
- 401 yanıtı `/login` sayfasına götürür.

## Görsel dil

- Açık, nötr zemin. Ana renk bordo `#800020`. Altın `#d4af37` yalnızca küçük vurgularda; metin rengi olmaz.
- Sayfa başlığı Cinzel, kalan her şey Inter.
- İnce kenarlık, az gölge, 8 px köşe.
- Durum renkleri metinle birlikte kullanılır; anlam yalnızca renge bırakılmaz.
- Animasyon kısa olur ve `prefers-reduced-motion` ayarına uyar.
- `mintlifyTheme.js` içindeki `:root` marka renkleri bordoya çekilir; değişken adları aynı kalır. Genel sayfaların düzenine dokunulmaz.

## Kütüphaneler

| İş | Kütüphane |
|---|---|
| Sekme, tooltip, spinner | ShitUI (Animated Tab, Liquid Tooltip, Loading Spinner) |
| Dialog, menü, select, çekmece | base-ui |
| Toast | Sonner |
| Grafik | recharts |
| Animasyon | motion (ShitUI ister) |
| Sınıf adları | clsx, tailwind-merge (ShitUI ister), cva |

ShitUI lisansı MIT + Commons Clause + Attribution. Panel alt bilgisinde görünür "UI: ShitUI" yazısı ve shitui.in linki bulunur. Kurulum öncesi her bileşenin kodu okunur; uymayan bileşen yerine base-ui kullanılır. Kullanıcı isterse dnd, virtuoso, zustand eklenir; şu an gerekmez.

## Güvenlik notu

Genel `/api/users`, `/api/departments`, `/api/job-postings`, `/api/applications` ve `/api/announcements` uçlarının rota ve controller dosyalarında `authenticate`, `authorize` veya `req.user` kullanımı bulunmadı; PUT ve DELETE uçları da dahil. İstek atılarak denenmedi. Panel bu uçları kullanmaz. Düzeltme ayrı iştir.

## Doğrulama

- `docker compose up --build` ile site açılır; `/home` videosu oynar.
- Dört rolle giriş yapılır: her rol yalnız kendi verisini görür, admin olmayan `/admin` ve `/api/panel/admin` için 403 alır.
- Her POST işlemi hem JSON hem form ile denenir.
- Panel 375 px ve 1440 px genişlikte, klavyeyle ve kontrast aracıyla kontrol edilir.
- Panel JSON yanıtlarında `password_hash` aranır; bulunmamalı.
- Projede test dosyası bulunmadı. Yeni JSON uçları ve redirect/JSON ayrımı için `node:test` ile küçük testler eklenir.

## Uygulayıcıya bırakılanlar

Bileşen dosya düzeni, aralıklar, sayfa boyutu ve tam paket sürümleri. Sürümler kurulum sırasında sabitlenir.
