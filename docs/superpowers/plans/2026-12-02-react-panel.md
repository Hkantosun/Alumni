# React Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/dashboard` ve `/admin` sayfalarını, mevcut Express oturumunu kullanan bir React paneline taşımak.

**Architecture:** `frontend/` Vite ile derlenir ve backend imajında `/app/panel` altına konur. Express, yetki zincirinden sonra `index.html` gönderir. Okuma iki yeni JSON ucundan, yazma mevcut POST rotalarından yapılır.

**Tech Stack:** Express 4, Node 20, React, TypeScript, Vite, Tailwind, shadcn CLI, ShitUI, base-ui, Sonner, recharts, motion.

**Spec:** `docs/superpowers/specs/2026-12-02-react-panel-design.md`

## Global Constraints

- `docker compose up` tüm sistemi başlatır; tek port 3000.
- Ana sayfadaki video kaldırılmaz. Genel sayfaların düzeni değişmez.
- Veritabanı şeması, giriş akışı ve roller değişmez. Panel genel `/api/*` uçlarını kullanmaz.
- Yanıtlarda `password_hash` bulunmaz.
- Renk: bordo `#800020`, altın `#d4af37` (metin rengi değil). Başlık Cinzel, kalan Inter. Köşe 8 px.
- Arayüz dili Türkçe. `prefers-reduced-motion` desteklenir.
- `dashboardViews.js` ve `adminViews.js` silinmez.
- Panel alt bilgisinde görünür "UI: ShitUI" linki: `https://shitui.in`.
- Paket sürümleri tam yazılır (`^` yok), `package-lock.json` eklenir.
- Çalışma dalı `feat/react-panel`. Commit yalnızca kullanıcı isterse yapılır; her görev sonunda `git diff --stat` gösterilir.

## Review Focus

1. `/app/panel/index.html` yok: 500 yerine eski Express view'ı açılır (Task 2).
2. Rol profili olmayan kullanıcı (`roleProfile: null`): panel çökmez (Task 1 ve 4).
3. Oturum panel açıkken biter: fetch 401 alır, `/login` açılır (Task 3).
4. Duyuru veya mesajda HTML metni: düz metin görünür, çalışmaz (Task 4).
5. Form ile gelen eski POST: JSON değil redirect alır (Task 1).

---

### Task 1: JSON uçları ve redirect/JSON ayrımı

**Files:**
- Create: `backend/src/utils/respond.js`, `backend/src/controllers/panelController.js`, `backend/src/routes/panelApiRoutes.js`
- Modify: `backend/src/controllers/adminController.js`, `backend/src/controllers/dashboardController.js`, `backend/src/index.js` (API rotalarının yanına), `backend/package.json` (`"test": "node --test"`)
- Test: `backend/test/panel.test.js`

**Interfaces:**
- Produces: `wantsJson(req): boolean` (json kabul, html değil); `respondOk(req, res, path, message)` JSON'da `200 {message}`, formda `redirect(path + '?msg=')`; `respondErr(req, res, path, error, status = 400)` JSON'da `{error}`, formda `redirect(path + '?err=')`.
- Produces: `DashboardController.loadDashboard(user)` dönüşü `{ roleProfile, myApplications, myJobPostings, availableMentors, mentorshipRequests, recentAnnouncements }`.
- Produces: `GET /api/panel/dashboard` dönüşü `{ user, ...loadDashboard }`; `GET /api/panel/admin` dönüşü `{ user, users, departments, announcements, jobPostings, applications }`.
- `user` alanları: `id, name, email, role, phone, profile_image_url, is_active, is_verified, created_at`. Profil alanları eski `renderRoleProfileRows` içinde kullanılanlar ve `available_for_mentorship`. Liste alanları model `format*Row` çıktısındandır; başvurudan `resume_url` ve `cover_letter` çıkarılır.

- [ ] **Step 1: Testleri yaz** (`node:test`, `mock.method` ile modeller ve `db.query`; gerçek veritabanı yok)

```js
test('form POST redirects', () => { /* Accept: text/html */ assert.equal(res.redirectedTo, '/admin?msg=Tamam'); });
test('json POST returns message', () => { assert.deepEqual(res.body, { message: 'Tamam' }); });
test('json error uses status', () => { assert.equal(res.statusCode, 404); assert.deepEqual(res.body, { error: 'Kullanıcı bulunamadı.' }); });
test('dashboard tolerates null roleProfile', () => { assert.equal(res.body.roleProfile, null); });
test('admin payload has no password_hash', () => { assert.ok(!JSON.stringify(res.body).includes('password_hash')); });
```

- [ ] **Step 2:** `cd backend && npm test`. Beklenen: modül bulunamadı, FAIL.
- [ ] **Step 3: `respond.js` yaz.** `adminController` içindeki `redirectWithMsg`/`redirectWithErr` ve `dashboardController` içindeki redirect'ler bunu kullanır. "bulunamadı" mesajlarında durum 404, diğerlerinde 400. Çağrılara `req` eklenir.
- [ ] **Step 4: `loadDashboard` ayır.** `renderDashboard` sorguları taşınır, SQL değişmez. Eski view aynı veriyi almaya devam eder.
- [ ] **Step 5: Panel uçlarını ekle.** Dashboard: `authenticate, checkAccountStatus()`. Admin: ek olarak `authorize('admin')`. Rota `app.use('/api/panel', panelApiRoutes)`.
- [ ] **Step 6:** `cd backend && npm test`. Beklenen: PASS. Swagger tanımına iki uç eklenir.

### Task 2: Vite iskeleti, Docker ve sayfa sunumu

**Files:**
- Create: `frontend/` (package.json, vite.config.ts, tsconfig.json, components.json, index.html, src/main.tsx, src/index.css), kök `.dockerignore`, `backend/src/utils/panelPage.js`
- Modify: `backend/Dockerfile`, `docker-compose.yml:4-6`, `backend/src/controllers/dashboardController.js`, `backend/src/controllers/adminController.js`, `backend/src/index.js`
- Test: `backend/test/panelPage.test.js`

**Interfaces:**
- Produces: `sendPanel(res, fallback)`; `PANEL_DIR = process.env.PANEL_DIR || path.join(__dirname, '../../panel')`. `index.html` yoksa `fallback()` çağrılır.
- Produces: Vite `base: '/panel-assets/'`; Express `app.use('/panel-assets', express.static(PANEL_DIR))`.

- [ ] **Step 1: Test yaz:** dosya yoksa `fallback` bir kez çağrılır; dosya varsa `res.sendFile` o yolla çağrılır.
- [ ] **Step 2:** `cd backend && npm test`. Beklenen: FAIL.
- [ ] **Step 3: `sendPanel` yaz** ve `GET /dashboard` ile `GET /admin` içinde, eski view `fallback` olacak şekilde kullan. Yetki zinciri aynı kalır.
- [ ] **Step 4: Frontend iskeleti.** React + TypeScript + Tailwind; `@/*` alias. Vite proxy: `/api`, `/login`, `/logout` ve POST `/dashboard`, `/admin` istekleri `http://localhost:3000`'e gider. Fontlar Google Fonts'tan Cinzel 600/700 ve Inter 400-700.
- [ ] **Step 5: Docker.** Aşama 1 `node:20-alpine`, `npm ci && npm run build`; aşama 2 `COPY --from=... /frontend/dist /app/panel`. Compose: `context: .`, `dockerfile: backend/Dockerfile`. `.dockerignore`: `.env`, `.git`, `**/node_modules`, `logs`, `backend/src/public/videos`, `backend/src/public/uploads`.
- [ ] **Step 6:** `npm test`; `docker compose up --build -d`; `curl -s -o /dev/null -w '%{http_code}' localhost:3000/dashboard`. Beklenen: PASS, sonra `302` (giriş yok). `/home` video isteği `200` veya `206`.

### Task 3: Panel kabuğu, API istemcisi ve bileşenler

**Files:**
- Create: `frontend/src/lib/{api,types,nav,stats}.ts`, `frontend/src/components/{AppShell,Sidebar,StatCard,DataTable,StatusBadge,ConfirmDialog,StateBlock}.tsx`, `frontend/src/components/ui/*` (ShitUI/shadcn)
- Test: `frontend/src/lib/{api,stats}.test.ts` (Vitest)

**Interfaces:**
- Produces: `getJson<T>(url): Promise<T>`, `postAction(url, body): Promise<{message: string}>` (`application/x-www-form-urlencoded`, `Accept: application/json`). 401'de `location.assign('/login')`; diğer hatada `Error(error ?? reason)`.
- Produces: `countByStatus(apps): {status, count}[]`, `countByMonth(apps): {month: 'YYYY-MM', count}[]` (eskiden yeniye).
- Produces: `navFor(role, userId)`; `mintlifyTheme.js` `getNavItemsForUser` ile aynı öğeler, admin için ek "Admin Paneli" `/admin`, çıkış `/logout`.
- Produces: `<StateBlock state="loading|empty|error" />`, `<DataTable columns rows searchKeys pageSize={10} />`, `<ConfirmDialog title onConfirm />`.

- [ ] **Step 1: Testler:** 401 `/login` çağırır; 400 gövdesindeki `error` fırlatılır; `countByStatus([])` `[]` döner; iki ay doğru sıralanır.
- [ ] **Step 2:** `cd frontend && npx vitest run`. Beklenen: FAIL.
- [ ] **Step 3: `lib/*` yaz.** Vitest PASS.
- [ ] **Step 4: ShitUI.** Önce `npx shadcn@latest view https://shitui.in/r/<ad>.json` ile kod okunur; `animated-tab`, `liquid-tooltip`, `loading-spinner` eklenir. Adlar dokümandan doğrulanır. Uymayan bileşen yerine base-ui.
- [ ] **Step 5: Kabuk.** Sidebar 1024 px altında base-ui Drawer. Toast: Sonner. Alt bilgide ShitUI linki. Odak halkası görünür.
- [ ] **Step 6:** `npm run build`. Beklenen: hata yok.

### Task 4: Rol panelleri (`/dashboard`)

**Files:**
- Create: `frontend/src/pages/DashboardPage.tsx`, `frontend/src/pages/dashboard/{Student,Alumni,Academic,Admin}Home.tsx`, `frontend/src/components/ProfileSummary.tsx`
- Test: `frontend/src/pages/DashboardPage.test.tsx`

**Interfaces:**
- Consumes: Task 1 uçları, Task 3 bileşenleri. `AdminHome` verisini `/api/panel/admin`'den alır.

- [ ] **Step 1: Testler:** her rol için doğru başlık; `roleProfile: null` iken "Rol profili tanımlanmamış" metni; `<b>x</b>` içeren mesaj düz metin görünür.
- [ ] **Step 2:** Vitest. Beklenen: FAIL.
- [ ] **Step 3: Ekranlar.** KPI ve alanlar spec'teki tabloya göre. İşlemler: öğrenci `POST /dashboard/mentorship-request` (`mentor_alumni_id`, `request_message`); mezun `POST /dashboard/mentorship-requests/:id/respond` (`status=accepted|rejected`) ve `POST /dashboard/toggle-mentorship`; akademik `POST /dashboard/announcements` (`title`, `category`, `content`). Başarıda toast ve yeniden yükleme.
- [ ] **Step 4:** Vitest ve `npm run build`. Beklenen: PASS.

### Task 5: Admin paneli (`/admin`)

**Files:**
- Create: `frontend/src/pages/AdminPage.tsx`, `frontend/src/pages/admin/{Overview,Users,Departments,Announcements,Jobs,Applications}Tab.tsx`
- Test: `frontend/src/pages/AdminPage.test.tsx`

**Interfaces:**
- Consumes: Task 1 admin ucu; Task 3 `countByStatus`, `countByMonth`, `DataTable`, `ConfirmDialog`.

- [ ] **Step 1: Testler:** altı sekme görünür; silme, onaydan önce istek atmaz; kendi satırında sil ve pasif yap düğmesi yoktur.
- [ ] **Step 2:** Vitest. Beklenen: FAIL.
- [ ] **Step 3: Sekmeler.** Bütün işlemler `adminRoutes.js` rotalarıyla yapılır: kullanıcı `role|toggle-active|toggle-verified|delete`, bölüm ekle (`code`, `name`, `faculty`, `description`) ve sil, duyuru ekle (`title`, `content`, `category`), `toggle-pin` ve sil, ilan `toggle-active` ve sil, başvuru `status`. Sekme `?tab=` ile saklanır.
- [ ] **Step 4: Grafikler.** recharts ile başvuru durumu (yatay çubuk) ve aylık başvuru (çubuk); tek renk bordo, eksen etiketi ve tooltip var. Uygulamadan önce `dataviz` skill'i okunur.
- [ ] **Step 5:** Vitest ve `npm run build`. Beklenen: PASS.

### Task 6: Marka renkleri, belgeler ve son kontrol

**Files:**
- Modify: `backend/src/views/mintlifyTheme.js:84-110` ve `--brand-green*` kullanan kurallar; `README.md` (Frontend, uçlar), `brand.md` (renk), `DESIGN.md` (panel notu)

- [ ] **Step 1:** `--brand-green: #800020`, `--brand-green-deep: #5c0017`, `--brand-green-soft: #f3e3e7`. Bordo zeminli düğmelerin metni `#ffffff` olur. Koyu zemin üzerindeki kullanım (hero, duyuru şeridi) tek tek kontrol edilir; `antislop-contrast` ile en az 4.5:1.
- [ ] **Step 2: Belgeleri güncelle.** README'ye React/Vite ve iki uç; brand.md'ye açık zemin kararı.
- [ ] **Step 3: Canlı kontrol.** `docker compose up --build -d`. Dört rol için kullanıcı kendi test hesaplarıyla giriş yapar veya seed hesapları kullanılır. Admin olmayan `/admin` ve `/api/panel/admin` için 403. Her POST işlemi yerel test verisiyle JSON ve form olarak denenir; silme yalnızca bu testte oluşturulan kayıtta yapılır. 375 px ve 1440 px ekran görüntüsü, klavye, `/home` videosu.
- [ ] **Step 4:** `npm test`, `npx vitest run`, `npm run build` son kez. Beklenen: hepsi PASS.
