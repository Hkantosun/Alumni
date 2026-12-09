# 🎓 Alumni Tracking System

🌐 **Live site: [https://ybsalumni.com.tr](https://ybsalumni.com.tr)**

> A full-stack web application developed for a Web Programming course, designed to connect and manage alumni, current students, and academic staff within a single unified platform.

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Who Uses This System](#-who-uses-this-system)
- [Key Features](#-key-features)
- [The One-Command Rule](#-the-one-command-rule)
- [Production Deployment & CI/CD](#-production-deployment--cicd)
- [API Documentation & Swagger UI](#-api-documentation--swagger-ui)
- [Tech Stack](#-tech-stack)
- [Database Design Documentation (ddd.md)](#-database-design-documentation-dddmd)
- [Brand & Design Guidelines (brand.md)](#-brand--design-guidelines-brandmd)
- [UI Design System (DESIGN.md)](#-ui-design-system-designmd)
- [Database Migrations, Factories & Seeds](#-database-migrations-factories--seeds)
- [MVC & Application Layers Architecture](#-mvc--application-layers-architecture)
- [External / Outbound Services (Mailing)](#-external--outbound-services-mailing)
- [Other External Services (Redis, Cloudinary, OAuth)](#-other-external-services-redis-cloudinary-oauth)
- [Authentication & Authorization (RBAC)](#-authentication--authorization-rbac)
- [Middleware & Guardian Architecture](#-middleware--guardian-architecture)
- [Logging System & Error Tracking](#-logging-system--error-tracking)
- [Project Philosophy](#-project-philosophy)
- [Developer Notes](#-developer-notes)

---

## 📖 About the Project

The **Alumni Tracking System** is a web application built as part of a Web Programming course. Its core purpose is to record, update, and track information about people who have graduated from an educational institution — including contact details, graduation year, department, and current career/job status.

Beyond alumni, the system is designed to also include:

- 🎓 **Alumni** — graduates of the institution
- 📚 **Current (full-time) students** — students who are still actively enrolled and have not yet graduated
- 👩‍🏫 **Academic staff** — faculty members and advisors associated with the institution

By bringing these three groups together, the system aims to provide an integrated infrastructure for maintaining connections between an institution's past, present, and academic community.

---

## 👥 Who Uses This System

| Role | Description | Example Data Tracked |
|---|---|---|
| **Alumni** | Graduated students | Graduation year, department, current job/company, contact info |
| **Students** | Currently enrolled students | Enrollment year, department, expected graduation date |
| **Academic Staff** | Faculty and advisors | Department, title/position, courses or students supervised |

---
## 🌟 Key Features

The platform acts as a bridge between alumni, current students and academic staff of İstanbul Üniversitesi İktisat Fakültesi (YBS, İktisat, Ekonometri, Maliye, İşletme).

### ✅ Available now
- **Accounts:** registration and login for alumni, students and academic staff with role-based access; e-mail verification and password reset through Mailtrap (when no mail service is configured, as on the live site today, a new account is verified at once and password reset by e-mail is turned off).
- **Google & GitHub sign-in:** a returning user signs straight in. On the first sign-in no account is created yet: the person lands on **"Profilini tamamla"** (`/auth/tamamla`), picks a role (nothing is preselected) and fills in that role's required fields; only then is the account created, already verified. Names given in capitals ("HAKAN TOSUN") are saved as "Hakan Tosun" (Turkish casing rules).
- **Profiles (`/users/:id`):** identity header, about, education/career facts, contact and CV; the owner edits the profile, photo and PDF CV on the same page.
- **Community (`/users`):** alumni by graduation year, students by entry year, and key academic staff of each department; search, department and mentor filters.
- **Jobs & internships (`/job-postings`):** postings per department; alumni and academic staff publish them with their own screening questions.
- **Applications:** students and alumni apply only from a posting (`/job-postings/:id/apply`), in four steps (contact, CV, the posting's questions, cover letter). "Başvurularım" (`/users/:id/applications`) tracks the status of each application; it has no application form of its own.
- **Connections & messages (`/mesajlar`):** LinkedIn-style. A user sends a connection request from a profile, with an optional note; once the other side accepts, the two can message each other. New messages, requests and read receipts arrive live over Server-Sent Events, carried between processes by Redis pub/sub. A bell in the header shows pending requests and unread messages; requests can be accepted there. Users can remove a connection or block someone.
- **Mentorship:** alumni can mark themselves as offering mentoring, and the community page filters for them. The request and answer forms live on `/dashboard`, which is now admin-only, so students and alumni cannot send or answer requests at the moment.
- **Announcements (`/announcements`):** pinned items, category filter, search, grouped by month; academic staff and admins publish them. An announcement can carry up to 6 pictures or files (JPG, PNG, WEBP, GIF, PDF, Word, Excel, PowerPoint; 10 MB each): pictures appear in the announcement, other files in an "Ekler" download list. The author adds or removes them on the edit page.
- **Dashboard & admin panel (React):** admins only. `/dashboard` is the admin workspace (other users are sent to `/home`); on `/admin`, admins manage users (role, active, verified), departments, announcements, job postings and application statuses.
- **Privacy policy (`/gizlilik`):** KVKK notice, linked from the footer; also the privacy URL of the Google sign-in consent screen.

### 🗺️ Planned
- Department or topic discussion boards
- Event pages with RSVP (the `events` and `event_rsvps` tables and seed data already exist)
- Alumni statistics for academic staff (employment rate, popular industries)

---

## ⚙️ The One-Command Rule

This project follows one non-negotiable rule that applies from week one until the final submission:

> **The entire system must be able to start with a single command.**

```bash
docker compose up
```

- This command does **not** need to work perfectly in the early weeks — it is the target the project is built toward.
- Every service (backend, frontend, and database) must ultimately be containerized and orchestrated through Docker Compose.
- The final evaluation of the project will be performed by running this exact command.

Because of this rule, Docker-compatibility is considered from the very beginning of development, not added at the end.

---

## 🚀 Production Deployment & CI/CD

The live site, **[https://ybsalumni.com.tr](https://ybsalumni.com.tr)**, runs on a DigitalOcean droplet (Ubuntu 24.04, 1 GB RAM) managed by a self-hosted **Coolify**:

- Coolify builds and runs [`docker-compose.coolify.yml`](docker-compose.coolify.yml): backend, PostgreSQL 16 and Redis 7, with data, uploads and logs in named volumes. Its proxy serves HTTPS with Let's Encrypt certificates.
- Only ports 22, 80 and 443 are open (DigitalOcean Cloud Firewall and `ufw`).
- Migrations run on every start (`backend/docker-entrypoint.sh`); `npm run admin:create` creates an admin. Demo seed data is refused in production unless `ALLOW_DEMO_SEED=true`.

### Continuous deployment

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request:

```
push ──▶ backend tests + panel tests/build ──▶ Coolify rebuilds ──▶ https://ybsalumni.com.tr
```

Only a push to `main` whose tests all pass is deployed. The deploy job starts a Coolify deployment through its API, waits for the build, then checks `/api/health` on the live site. It needs the GitHub secrets `COOLIFY_URL`, `COOLIFY_TOKEN` and `COOLIFY_APP_UUID`.

### On your own server, without Coolify

Production also starts with one command, using its own compose file with Caddy for automatic HTTPS:

```bash
cp .env.production.example .env.production   # fill in the domain and secrets
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

See [`DEPLOY.md`](DEPLOY.md) for the full guide: server and DNS requirements, configuration, backups, updates and the CI setup.

### What production mode changes

- `SESSION_SECRET` (32+ characters) is required; session cookies carry the `Secure` flag.
- Security headers on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS over HTTPS); `X-Powered-By` is off.
- Swagger UI (`/api/swagger`) is open to admins only.
- `/api/health` returns `503` when PostgreSQL is unreachable; on `SIGTERM` the server stops cleanly.

---

## 📚 API Documentation & Swagger UI

Interactive OpenAPI (Swagger UI) documentation is available at:

👉 **`http://localhost:3000/api/swagger`** (on the live site, admins only)

### 🚀 Available REST Endpoints:

| Method | Endpoint | Description |
|---|---|---|
| **GET** | `/` | Browsers are redirected to `/home`; other clients get `ok` |
| **GET** | `/api/health` | Health check returning JSON status |
| **GET** | `/api/swagger` | Interactive Swagger API Documentation |
| **GET** | `/api/users` | List all users (supports `sortBy` and `order` query params) |
| **POST** | `/api/users` | Create/Save new user data |
| **GET** | `/api/users/:id` | Get specific user details by ID |
| **PUT** | `/api/users/:id` | Full update user data by ID |
| **PATCH** | `/api/users/:id` | Partial update user data by ID |
| **DELETE** | `/api/users/:id` | Delete specific user by ID |
| **GET** | `/api/departments` | List all departments (Direct REST Route) |
| **POST** | `/api/departments` | Create new department (Direct REST Route) |
| **GET** | `/api/departments/:id` | Get department details by ID (Direct REST Route) |
| **GET** | `/api/departments/:departmentId/job-postings` | List jobs belonging to a department (**Nested REST Route**) |
| **POST** | `/api/departments/:departmentId/job-postings` | Create job under a department (**Nested REST Route**) |
| **GET** | `/api/users/:userId/job-postings` | List jobs posted by a specific user (**Nested REST Route**) |
| **POST** | `/api/users/:userId/job-postings` | Create job authored by a user (**Nested REST Route**) |
| **GET** | `/api/job-postings` | List all job & internship postings (Direct REST Route) |
| **POST** | `/api/job-postings` | Create job posting (Direct REST Route) |
| **GET** | `/api/job-postings/:id` | Get job posting by ID (Direct REST Route) |
| **PUT** | `/api/job-postings/:id` | Full update job posting (Direct REST Route) |
| **DELETE** | `/api/job-postings/:id` | Delete job posting (Direct REST Route) |
| **GET** | `/api/applications` | List all applications (Direct REST Route) |
| **POST** | `/api/applications` | Submit new application (Direct REST Route) |
| **GET** | `/api/applications/:id` | Get application details (Direct REST Route) |
| **PUT** | `/api/applications/:id` | Update application status/details (Direct REST Route) |
| **DELETE** | `/api/applications/:id` | Delete application (Direct REST Route) |
| **GET** | `/api/job-postings/:jobPostingId/applications` | List applications for a job (**Nested REST Route**) |
| **POST** | `/api/job-postings/:jobPostingId/applications` | Submit application for a job (**Nested REST Route**) |
| **GET** | `/api/users/:userId/applications` | List applications submitted by a user (**Nested REST Route**) |
| **POST** | `/api/users/:userId/applications` | Submit application on behalf of a user (**Nested REST Route**) |
| **GET** | `/api/announcements` | List announcements (Direct REST Route) |
| **GET / POST** | `/register` | User registration form & transactional user + role-profile creation |
| **GET / POST** | `/verify-email`, **POST** `/resend-verification` | E-mail verification by link or 6-digit code |
| **GET / POST** | `/login` | Login interface & HMAC-SHA256 `HttpOnly` session cookie issuance |
| **GET / POST** | `/forgot-password`, `/reset-password` | Password reset by e-mail (`503` while no mail service is configured) |
| **GET** | `/auth/github`, `/auth/google` (+ `/callback`) | GitHub / Google OAuth 2.0 sign-in |
| **GET / POST** | `/auth/tamamla` | First Google/GitHub sign-in: choose a role and fill in the profile before the account is created |
| **GET / POST** | `/logout` | Session termination & cookie clearing |
| **GET** | `/me` | Authenticated redirect to current user's profile |
| **GET** | `/api/panel/dashboard` | JSON data for the React dashboard (`admin` role required, otherwise `403`) |
| **GET** | `/api/panel/admin` | JSON data for the React admin panel (`admin` role required, otherwise `403`) |
| **GET** | `/api/connections` | The signed-in user's connections, incoming and sent requests |
| **POST** | `/api/connections` | Send a connection request `{ user_id, note }` (20 per user per day); if they already asked you, this accepts |
| **GET** | `/api/connections/status/:userId` | How the signed-in user stands with another user (`none`, `outgoing`, `incoming`, `connected`, `blocked`) |
| **POST** | `/api/connections/:id/accept`, `/api/connections/:id/decline` | Answer an incoming request (addressee only) |
| **DELETE** | `/api/connections/:id` | Withdraw your request or remove a connection (its messages are deleted) |
| **POST / DELETE** | `/api/connections/block`, `/api/connections/block/:userId` | Block a user (ends the connection) or lift the block |
| **GET** | `/api/messages/summary` | Unread messages and pending requests for the header bell |
| **GET** | `/api/messages/stream` | Server-Sent Events stream: `request`, `accepted`, `removed`, `message`, `read` |
| **GET** | `/api/messages/:connectionId` | Message history (40 per page, `?before=<messageId>`); marks the other side's messages read |
| **POST** | `/api/messages/:connectionId` | Send a message `{ body }` (plain text, up to 2000 characters, 30 per minute) |
| **GET** | `/mesajlar` | Messages page: conversations, the open conversation (`?c=<connectionId>`) and the requests tab |
| **GET** | `/dashboard` | Admin workspace — **React panel**; other users are redirected to `/home` |
| **GET** | `/admin` | Protected Admin Panel (`admin` role required) — **React panel** |
| **GET** | `/departments` | Departments web listing (Direct Web Page) |
| **GET** | `/departments/:departmentId/job-postings` | Jobs for department (**Nested Web Page**) |
| **GET** | `/job-postings` | Job postings web listing (Direct Web Page) |
| **GET / POST** | `/job-postings/:id/apply` | Step-by-step application form: contact, CV (profile CV or PDF upload), the posting's screening questions, cover letter (`student` / `alumni` only) |
| **GET** | `/users/:userId/job-postings` | Jobs by user (**Nested Web Page**) |
| **GET** | `/applications` | Applications web listing (Direct Web Page); new applications are made only at `/job-postings/:id/apply` |
| **GET** | `/applications/:id` | Application detail: phone, CV link and the answers to the screening questions |
| **GET** | `/announcements` | Announcements: pinned items first, category filter, search, grouped by month |
| **POST** | `/announcements` | Publish an announcement (`multipart/form-data`, up to 6 `attachments`); academic staff and admins |
| **GET** | `/announcements/:id` | Announcement detail: text, picture gallery, file downloads, other recent announcements |
| **GET / POST** | `/announcements/:id/edit`, `/announcements/:id/update` | Edit an announcement; add files or remove them (`remove_attachment`); author or admin |
| **POST** | `/announcements/:id/delete` | Delete an announcement and its files; author or admin |
| **GET** | `/gizlilik` | Privacy policy (KVKK); `/privacy` redirects here |
| **GET** | `/users` | Community directory: alumni, students and key academic staff per department |
| **GET** | `/users/:id` | Profile page; the owner (or an admin) edits it in the same page |
| **POST** | `/profile/settings`, `/profile/avatar`, `/profile/resume` | Save profile fields, upload a profile photo, upload a PDF CV |
| **GET** | `/job-postings/:jobPostingId/applications` | Applications for job (**Nested Web Page**) |
| **GET** | `/users/:userId/applications` | Applications by user (**Nested Web Page**) |
| **GET** | `/Hello` | Hello World greeting |
| **GET** | `/Hello/:name` | Personalized greeting |
| **GET** | `/sum/:number1/:number2` | Sum two numbers |

---


## 🛠 Tech Stack

### Backend
- **Language:** JavaScript (Node.js)
- **Framework:** Express.js
- Handles REST API endpoints, business logic, and communication with the database

### Database
- **PostgreSQL 16 (Dockerized)**
- Containerized relational database (`alumni_db` running on port `5433:5432` in Docker Compose)
- Full relational persistence active via `pg` connection pool; CRUD interfaces query PostgreSQL tables directly as specified in `ddd.md`

### Frontend
- **React + Vite panel** in `frontend/` serves `/dashboard` and `/admin`, with Tailwind CSS and [ShitUI](https://shitui.in) components; it reads data from `/api/panel/*`
- **Server-rendered views** (`backend/src/views/`, styled by `mintlifyTheme.js`) serve every other page
- The panel follows the colours in [`brand.md`](./brand.md)
- After pulling these changes, the first run needs `docker compose up --build` so the image builds the panel

### DevOps & Tooling
- **Docker & Docker Compose** — containerization of services, required for the one-command startup rule
- **Git & GitHub** — version control and collaboration
- **GitHub Actions** — tests every push and deploys `main` (see [Production Deployment & CI/CD](#-production-deployment--cicd))
- **Coolify on DigitalOcean** — hosts the live site, with Let's Encrypt HTTPS
- **Antigravity** — development environment used to build the project
- **.env files** — used for environment variables (e.g., PORT, DATABASE_URL), excluded from version control via `.gitignore`; samples in `.env.example` (local) and `.env.production.example` (production)

---

## 🗄️ Database Design Documentation (`ddd.md`)

Comprehensive database schema and relational entity specifications are documented in **[`ddd.md`](./ddd.md)**:

- 📊 **Entity Relationship (ER) Diagram:** Complete Mermaid diagram illustrating all entities, cardinality, and relationships.
- 📋 **Relational Tables & Attributes:**
  - `departments` (Academic departments and faculties)
  - `users` (Core authentication and user identity)
  - `alumni_profiles`, `student_profiles`, `academic_profiles` (Role-specific 1:1 profile extensions)
  - `job_experiences` & `job_postings` (Careers, past roles, and job/internship opportunities with explicit business rules: `title` required & max 120 chars, `company` required, `city` required & explicit, `short_description` required, `wage` required & explicit)
  - `mentorship_requests` (Mentorship connections and statuses)
  - `events` & `event_rsvps` (Alumni/student events and attendance tracking)
  - `announcements` (Departmental and general announcements) and `announcement_attachments` (their pictures and files)
  - `applications` (Job & internship applications with screening answers)
  - `connections`, `messages`, `user_blocks` (Connections and messaging)
  - `oauth_accounts`, `email_verification_tokens`, `password_reset_tokens` (Sign-in support)
- 🔒 **Integrity & Optimization:** Foreign key cascades, check constraints, 3NF normalization, and recommended database indexes.

> *Note:* The application's CRUD models (`userModel.js`, `announcementModel.js`) are fully connected to PostgreSQL (`users` and `announcements` tables) matching the `ddd.md` specification.

---

## 🎨 Brand & Design Guidelines (`brand.md`)

Visual identity and layout rules are documented in **[`brand.md`](./brand.md)**, the single source of truth:

- **Colors:** ivory page (`#f7f2e8`), sand sections (`#efe7d8`), night-navy bands (`#0d1b2e`), navy for actions (`#1b3a5c`) and sparing gold (`#c9a24b`).
- **Typography:** `Cinzel` for the logo only, `Source Serif 4` for all headings and large numbers, `Inter` for everything else.
- **Style:** thin rules instead of cards and shadows, large serif headings, no emoji or decorative icons.
- **Home page:** silent campus video (`videos/kampus.mp4`, tracked in git so the live site has it: `main(1).mov` from 10.1 s on; the clip's own title shot is skipped), counters, sliding filter, the latest announcements and a wide Beyazıt Tower photo. The closing panel band is shown to admins only; visitors get a sign-up band. The closing band draws a gold member network on a canvas that gathers into the letters "YBS" (a new node flies in every few seconds; static under reduced motion), and the panel page headers carry a gold dot grid.
- **Page layouts** (announcements, job postings, application form, community, profile) are described in section 5 of `brand.md`; photo credits are listed there too.

---

## 🌿 UI Design System (`DESIGN.md`)

**[`DESIGN.md`](./DESIGN.md)** maps the brand rules to the code that applies them (`mintlifyTheme.js`, `utilityStyles.js`, and the React panel).

---

## 🔄 Database Migrations, Factories & Seeds

The project includes an enterprise-grade database migration and seeding workflow configured for PostgreSQL 16:

### 1. ⚡ Migrations (`backend/src/db/migrations/`)
Twelve versioned migrations manage schema evolution idempotently with transactional `up` and `down` rollback capabilities:
- `001_create_departments.js`: Academic departments table
- `002_create_users.js`: Core users authentication & roles table
- `003_create_profile_extensions.js`: 1:1 profile extensions (`alumni_profiles`, `student_profiles`, `academic_profiles`)
- `004_create_careers.js`: `job_experiences` and `job_postings`
- `005_create_mentorship_requests.js`: Student-alumni mentorship connections
- `006_create_events_and_announcements.js`: Events, RSVPs, and system announcements
- `007_create_indexes.js`: Performance optimization indexes
- `008_create_applications.js`: Job & internship applications
- `009_add_application_questions.js`: `job_postings.questions` (screening questions, JSONB), `applications.answers` (JSONB) and `applications.contact_phone`
- `010_create_messaging.js`: `connections` (one row per pair; a pending request or an accepted conversation), `messages` and `user_blocks`
- `011_auth_tables_and_departments.js`: `users.resume_url`, `email_verification_tokens`, `password_reset_tokens`, `oauth_accounts` and the five departments, so a database built from migrations alone matches `schema.sql`
- `012_announcement_attachments.js`: `announcement_attachments` (pictures and files of an announcement; removed with it)

### 2. 🏭 Factories (`backend/src/db/factories/index.js`)
Programmatic model factories generate realistic, domain-specific mock entities (Turkish names, university departments, tech companies, job titles, dates).

### 3. 🌱 Seeders (`backend/src/db/seed.js`)
Populates the database with consistent test data (5 departments, 21 users across all 4 roles, profiles, work histories, job postings, mentorship requests, events with RSVPs, announcements).
- Job postings come from `backend/src/data/jobPostings.js`: 15 postings, three per department (YBS, İktisat, Ekonometri, Maliye, İşletme), each with its own screening questions. `backend/src/db/jobPostingSeed.js` inserts them; run on its own it replaces all postings.
- Seeding is refused when `NODE_ENV=production`, unless `ALLOW_DEMO_SEED=true`.
- Announcements come from `backend/src/data/announcements.js`; key academic staff shown on `/users` come from `backend/src/data/academicStaff.js` (profile links and photos from İstanbul Üniversitesi's public profile pages).

### 🛠️ Migration & Seeding CLI Commands:
```bash
# Apply all pending database migrations
docker exec -it alumni_backend npm run migrate

# Rollback the most recently applied migration
docker exec -it alumni_backend npm run migrate:rollback

# Populate database with factory seed data
docker exec -it alumni_backend npm run db:seed

# Wipe existing records and cleanly seed all tables
docker exec -it alumni_backend npm run db:seed:clean

# Run complete database setup (migrate + clean seed)
docker exec -it alumni_backend npm run db:setup

# Replace only the job postings with the department postings in src/data/jobPostings.js
docker exec -it alumni_backend npm run db:seed:jobs

# Create or update an admin (ADMIN_EMAIL, ADMIN_PASSWORD of 12+ characters)
docker exec -it -e ADMIN_EMAIL=you@example.com -e ADMIN_PASSWORD='...' alumni_backend npm run admin:create

# Backend unit tests (permissions, OAuth, attachments, panel, ...)
cd backend && npm test

# React panel tests
cd frontend && npm test
```

---

## 🏛 MVC & Application Layers Architecture

The **Alumni Tracking System** follows a layered **Model-View-Controller (MVC)** architecture that separates transport, security, orchestration, outbound integrations, data access, and presentation into distinct responsibilities:

```
       +---------------------------------------------------------------+
       |                       CLIENT / BROWSER                        |
       +---------------------------------------------------------------+
                                      |
                             HTTP Request / Response
                                      v
       +---------------------------------------------------------------+
       |  1. ROUTING & MIDDLEWARE LAYER (routes/ + middlewares/)       |
       |     Logger -> Session Attach -> RBAC Auth -> Ownership Guard  |
       +---------------------------------------------------------------+
                                      |
                                      v
       +---------------------------------------------------------------+
       |  2. CONTROLLER LAYER (controllers/)                           |
       |     Input Validation, Web & REST API Orchestration            |
       +---------------------------------------------------------------+
               |                      |                       |
               v                      v                       v
+------------------------+ +----------------------+ +-------------------------+
|  3. MODEL LAYER        | |  4. VIEW LAYER       | |  5. OUTBOUND SERVICES   |
|  (models/ + db/)       | |  (views/)            | |  (services/ + utils/)   |
|  PostgreSQL 16 Pool    | |  HTML Views (brand)   | |  Mailtrap, Cloudinary,  |
|  Transactional CRUD    | |  JSON API & Swagger  | |  OAuth, Redis, Logs     |
+------------------------+ +----------------------+ +-------------------------+
```

### Layered Responsibilities Summary

| Layer | Directory / Files | Core Responsibility |
|---|---|---|
| **1. Presentation / View Layer** | `backend/src/views/` (`mintlifyTheme.js`, `homeView.js`, `authViews.js`, `dashboardViews.js`, `adminViews.js`, `*Views.js`) | Renders HTML templates, dynamic role-based navigation, JSON payloads, and Swagger UI (`/api/swagger`). |
| **2. Routing Layer** | `backend/src/routes/` (`authRoutes.js`, `dashboardRoutes.js`, `adminRoutes.js`, `api*Routes.js`, `*Routes.js`) | Maps direct and nested (`mergeParams: true`) HTTP paths to middlewares and controllers. |
| **3. Middleware & Guardian Layer** | `backend/src/middlewares/` (`loggerMiddleware.js`, `authMiddleware.js`, `accessMiddleware.js`, `rateLimitMiddleware.js`, `notFoundGuardian.js`, `serverErrorGuardian.js`) | Handles traffic logging, cookie/Bearer authentication, RBAC & ownership guards, rate limiting, 404 redirection, and global 5xx error recovery. |
| **4. Controller Layer** | `backend/src/controllers/` (`authController.js`, `dashboardController.js`, `adminController.js`, `api*Controller.js`, `*Controller.js`) | Validates incoming payloads, enforces domain rules, coordinates models and outbound services, and selects HTML vs JSON responses. |
| **5. Outbound Services & Utilities** | `backend/src/services/` (`mailService.js`, `cloudinaryService.js`, `oauthService.js`, `redisService.js`) & `backend/src/utils/` (`sessionAuth.js`, `permissions.js`, `fileLogger.js`, ...) | Encapsulates outbound integrations (Mailtrap e-mail, Cloudinary uploads, GitHub/Google OAuth, Redis cache), permission rules, HMAC/scrypt session crypto, and disk logging. |
| **6. Model / Data Access Layer** | `backend/src/models/` (`userModel.js`, `departmentModel.js`, `jobPostingModel.js`, `applicationModel.js`, `announcementModel.js`) | Executes parameterized PostgreSQL queries and multi-table transactions via `pg` connection pool. |
| **7. Persistence & Infrastructure** | `backend/src/db/`, `docker-compose.yml`, `logs/` | PostgreSQL 16 schema, versioned migrations, factories, seeders, and host-mounted log volumes. |

---

### 📁 Directory, Folder & File Structure (MVC Mapping)

The project tree structure and the mapping of each directory/file to its corresponding MVC layer is detailed below:

```
Alumni/
├── ddd.md                       # Database Design Documentation (ER diagram & schemas)
├── docker-compose.yml           # [DevOps] Local development: backend, PostgreSQL, Redis
├── docker-compose.coolify.yml   # [DevOps] Live site stack built by Coolify
├── docker-compose.prod.yml      # [DevOps] Production on your own server, with Caddy (deploy/Caddyfile)
├── .github/workflows/ci.yml     # [CI/CD] Tests on every push; deploys main through Coolify
├── .env.example                 # [Config Template] Local environment configuration
├── .env.production.example      # [Config Template] Production settings
├── DEPLOY.md                    # Production deployment guide
├── brand.md, DESIGN.md          # Brand rules and how the code applies them
├── frontend/                    # React + Vite panel for /dashboard and /admin
├── README.md                    # Project documentation & MVC architecture
├── implementation_plan.md       # Development roadmap & feature specifications
├── LICENSE                      # Open-source license file
├── logs/                        # [Logging] Persistent log directory mounted from Docker
│   ├── error.logs               # Formatted error logs (4xx, 5xx, database and syntax errors)
│   └── combined.logs            # Complete request access logs with timestamps and response times
└── backend/                     # Backend application directory
    ├── Dockerfile               # [DevOps] Builds the React panel and the Express service (non-root)
    ├── docker-entrypoint.sh     # [DevOps] Applies pending migrations, then starts the app
    ├── package.json             # Node.js dependencies & scripts (express, swagger-ui-express, cors)
    └── src/                     # Application source code
        ├── index.js             # [Application Entry Point] Configures Express app, Swagger UI, routes & guardians
        ├── db/                  # Database infrastructure (Migrations, Factories, Seeds)
        │   ├── db.js            # PostgreSQL pool client module
        │   ├── migrate.js       # Transactional migration runner with rollback capability
        │   ├── schema.sql       # Pure PostgreSQL DDL generated from ddd.md
        │   ├── seed.js          # Factory-driven database seeder
        │   ├── jobPostingSeed.js # Inserts the department job postings (npm run db:seed:jobs)
        │   ├── createAdmin.js   # Creates or updates an admin account (npm run admin:create)
        │   ├── factories/       # Entity factories (User, Department, Profiles, Events, etc.)
        │   │   └── index.js
        │   └── migrations/      # Versioned migration steps (001 to 012 with up/down)
        ├── data/                # Seed content: jobPostings.js, announcements.js, academicStaff.js
        ├── middlewares/         # Express custom middleware layer
        │   ├── authMiddleware.js      # [Middleware] authenticate, checkAccountStatus, authorize, requireOwnership
        │   ├── accessMiddleware.js    # [Middleware] Route guards (signedIn, canApply, canCreateJob, jobOwner, ...)
        │   ├── loggerMiddleware.js    # [Middleware] Terminal request logger with ANSI colored status codes
        │   ├── notFoundGuardian.js    # [Middleware] 404 Guardian catching invalid routes and redirecting to /404
        │   └── serverErrorGuardian.js # [Middleware] 5xx Guardian global error handler with explicit reasons
        ├── services/            # Outbound / external service adapters
        │   ├── mailService.js         # [Out Service] Transactional e-mail through the Mailtrap API
        │   ├── cloudinaryService.js   # [Out Service] Avatar, PDF CV and announcement attachment uploads (Cloudinary, local fallback)
        │   ├── messageBus.js          # [Out Service] Live messaging events over Redis pub/sub
        │   ├── oauthService.js        # [Out Service] GitHub & Google OAuth 2.0 sign-in
        │   └── redisService.js        # [Out Service] Redis cache & rate limiting
        ├── utils/               # Utility helper modules
        │   ├── sessionAuth.js         # [Utility] HMAC-SHA256 cookie signing & AsyncLocalStorage user context
        │   ├── permissions.js         # [Utility] Who may do what; shared by routes, controllers and views
        │   ├── applicationForm.js     # [Utility] Reads screening questions and validates applications
        │   ├── returnTo.js            # [Utility] Returns a visitor to the page they wanted after signing in
        │   ├── multipartParser.js     # [Utility] Reads file uploads (several files per field)
        │   ├── nameCase.js            # [Utility] "HAKAN TOSUN" -> "Hakan Tosun" (Turkish rules)
        │   └── fileLogger.js          # [Utility] Asynchronous file logger persisting to logs/error.logs
        ├── models/              # Data model abstractions (PostgreSQL connected)
        │   ├── userModel.js         # [Model] PostgreSQL User Model querying users table via db pool
        │   ├── announcementModel.js # [Model] PostgreSQL Announcement Model querying announcements table via db pool
        │   ├── announcementAttachmentModel.js # [Model] Pictures and files of announcements
        │   ├── messagingModel.js    # [Model] Connections, messages and blocks
        │   ├── departmentModel.js   # [Model] PostgreSQL Department Model
        │   ├── jobPostingModel.js   # [Model] PostgreSQL Job Posting Model (direct + nested relationship queries)
        │   └── applicationModel.js  # [Model] PostgreSQL Application Model (direct + nested relationship queries)
        ├── views/               # Presentation and HTML rendering templates
        │   ├── mintlifyTheme.js     # [View] Shared design tokens, dynamic role-based header & footer
        │   ├── homeView.js          # [View] Istanbul University YBS home and about page view
        │   ├── authViews.js         # [View] Registration & Login HTML views
        │   ├── dashboardViews.js    # [View] Role-specific user workspace (/dashboard)
        │   ├── adminViews.js        # [View] Protected Admin Control Panel (/admin)
        │   ├── notFoundView.js      # [View] Generic 404 Error Page view with reasons and navigation
        │   ├── userViews.js         # [View] User Views module (renderUserListPage, etc.)
        │   ├── announcementViews.js # [View] Announcement Views module (renderAnnouncementListPage, etc.)
        │   ├── announcementShared.js # [View] Announcement row shared by /announcements and the home page
        │   ├── announcementAttachmentViews.js # [View] Upload field, picture gallery and download list
        │   ├── messagingViews.js    # [View] /mesajlar messages page
        │   ├── legalViews.js        # [View] /gizlilik privacy policy (KVKK)
        │   ├── applyViews.js        # [View] Step-by-step job application form
        │   ├── departmentViews.js   # [View] Department Views module (renderDepartmentListPage, etc.)
        │   ├── jobPostingViews.js   # [View] Job Posting Views module (direct & nested views)
        │   └── applicationViews.js  # [View] Application Views module (direct & nested views)
        ├── controllers/         # Request handling and controller logic
        │   ├── authController.js             # [Controller] Register, login, logout, e-mail verification, password reset, OAuth
        │   ├── dashboardController.js        # [Controller] /dashboard actions (admin only)
        │   ├── panelController.js            # [Controller] JSON data for the React panel (/api/panel)
        │   ├── apiMessagingController.js     # [Controller] Connections, messages and the live event stream
        │   ├── adminController.js            # [Controller] Protected /admin data & role management
        │   ├── apiUserController.js          # [Controller] REST API Controller for /api/users
        │   ├── userController.js             # [Controller] Web Controller for /users HTML pages
        │   ├── apiAnnouncementController.js  # [Controller] REST API Controller for /api/announcements
        │   ├── announcementController.js     # [Controller] Web Controller for /announcements HTML pages
        │   ├── apiDepartmentController.js    # [Controller] REST API Controller for /api/departments (direct & nested)
        │   ├── departmentController.js       # [Controller] Web Controller for /departments HTML pages (direct & nested)
        │   ├── apiJobPostingController.js    # [Controller] REST API Controller for /api/job-postings (direct & nested)
        │   ├── jobPostingController.js       # [Controller] Web Controller for /job-postings HTML pages (direct & nested)
        │   ├── apiApplicationController.js   # [Controller] REST API Controller for /api/applications (direct & nested)
        │   ├── applicationController.js      # [Controller] Web Controller for /applications HTML pages (direct & nested)
        │   ├── applyController.js            # [Controller] /job-postings/:id/apply form and submission
        │   └── profileController.js          # [Controller] /profile settings, avatar & CV uploads
        └── routes/              # Express Router definitions
            ├── authRoutes.js            # [Router] /register, /login, /logout, /me, /auth/* (OAuth)
            ├── messagingRoutes.js       # [Router] /api/connections, /api/messages, /mesajlar
            ├── profileRoutes.js         # [Router] /profile settings and uploads
            ├── panelApiRoutes.js        # [Router] /api/panel (admin only)
            ├── dashboardRoutes.js       # [Router] Authenticated /dashboard workspace routes
            ├── adminRoutes.js           # [Router] Admin-only /admin management routes
            ├── apiUserRoutes.js         # [Router] Express Router for /api/users endpoints
            ├── userRoutes.js            # [Router] Express Router for /users, /home, /about web routes
            ├── apiAnnouncementRoutes.js # [Router] Express Router for /api/announcements endpoints
            ├── announcementRoutes.js    # [Router] Express Router for /announcements web routes
            ├── apiDepartmentRoutes.js   # [Router] Express Router for /api/departments endpoints
            ├── departmentRoutes.js      # [Router] Express Router for /departments web routes
            ├── apiJobPostingRoutes.js   # [Router] Express Router for /api/job-postings (mergeParams: true)
            ├── jobPostingRoutes.js      # [Router] Express Router for /job-postings (mergeParams: true)
            ├── apiApplicationRoutes.js  # [Router] Express Router for /api/applications (mergeParams: true)
            └── applicationRoutes.js     # [Router] Express Router for /applications (mergeParams: true)
```

#### 📌 File-to-Layer Mapping Table:

| Path / File | MVC Component | Description & Responsibilities |
|---|---|---|
| **`backend/src/middlewares/loggerMiddleware.js`** | **Middleware** | Intercepts HTTP traffic and prints method, path, color-coded status codes, and execution duration to terminal and access log. |
| **`backend/src/middlewares/notFoundGuardian.js`** | **Middleware (Guardian)** | Intercepts unmatched requests, records failure to `logs/error.logs`, redirects web clients to `/404`, and returns JSON for API clients. |
| **`backend/src/middlewares/serverErrorGuardian.js`** | **Middleware (Guardian)** | Global Express 4-argument error handler intercepting 5xx/database/syntax errors, formatting explicit reasons, and persisting to `logs/error.logs`. |
| **`backend/src/utils/fileLogger.js`** | **Utility** | Asynchronous disk logging service managing `logs/error.logs` and `logs/combined.logs`. |
| **`backend/src/views/notFoundView.js`** | **View** | Generates the Generic 404 HTML Error Page with error code, explicit reason box, requested URL pill, and quick navigation. |
| **`backend/src/views/homeView.js`** | **View** | Generates the Istanbul University YBS Home and About pages with metrics, navigation tabs, and historical visuals. |
| **`logs/error.logs`** | **Log Store** | Persistent host-mounted log file storing all 4xx, 5xx, database constraint, and application error traces. |
| **`backend/src/models/userModel.js`** | **Model** | Connects to PostgreSQL `users` table via `db.query` pool client and provides asynchronous CRUD functions (`getAll`, `getById`, `create`, `update`, `patch`, `delete`, `count`). |
| **`backend/src/models/announcementModel.js`** | **Model** | Connects to PostgreSQL `announcements` table via `db.query` pool client and provides asynchronous CRUD functions (`getAll`, `getById`, `create`, `update`, `patch`, `delete`, `count`). |
| **`backend/src/views/userViews.js`** | **View** | Generates HTML page templates for User Listing (`GET /users`), Details, Edit Form, and CRUD response pages. |
| **`backend/src/views/announcementViews.js`** | **View** | Generates HTML page templates for Announcement Listing (`GET /announcements`), Details, Edit Form, and CRUD response pages. |
| **`backend/src/controllers/apiUserController.js`** | **Controller (API)** | REST API Controller handling JSON API requests, status codes, payload validation, and API CRUD operations for Users. |
| **`backend/src/controllers/userController.js`** | **Controller (Web)** | Web Controller handling HTML page rendering for Users (`GET /users`, `POST /users`, `/users/:id`, `/home`, `/about`). |
| **`backend/src/controllers/apiAnnouncementController.js`** | **Controller (API)** | REST API Controller handling JSON API requests, status codes, payload validation, and API CRUD operations for Announcements. |
| **`backend/src/controllers/announcementController.js`** | **Controller (Web)** | Web Controller handling HTML page rendering for Announcements (`GET /announcements`, `POST /announcements`, `/announcements/:id`). |
| **`backend/src/routes/apiUserRoutes.js`** | **Router** | Express Router mapping `/api/users` REST endpoints directly to `ApiUserController`. |
| **`backend/src/routes/userRoutes.js`** | **Router** | Express Router mapping `/users`, `/home`, `/about` page routes directly to `UserController`. |
| **`backend/src/routes/apiAnnouncementRoutes.js`** | **Router** | Express Router mapping `/api/announcements` REST endpoints directly to `ApiAnnouncementController`. |
| **`backend/src/routes/announcementRoutes.js`** | **Router** | Express Router mapping `/announcements` page routes directly to `AnnouncementController`. |
| **`backend/src/routes/apiDepartmentRoutes.js`** | **Router** | Express Router mapping direct `/api/departments` and nested `/api/departments/:departmentId/job-postings` endpoints. |
| **`backend/src/routes/departmentRoutes.js`** | **Router** | Express Router mapping direct `/departments` and nested `/departments/:departmentId/job-postings` web routes. |
| **`backend/src/routes/apiJobPostingRoutes.js`** | **Router** | Express Router (`mergeParams: true`) mapping direct `/api/job-postings` and nested `/api/departments/:departmentId/job-postings`, `/api/users/:userId/job-postings`. |
| **`backend/src/routes/jobPostingRoutes.js`** | **Router** | Express Router (`mergeParams: true`) mapping direct `/job-postings` and nested web routes. |
| **`backend/src/routes/apiApplicationRoutes.js`** | **Router** | Express Router (`mergeParams: true`) mapping direct `/api/applications` and nested `/api/job-postings/:jobPostingId/applications`, `/api/users/:userId/applications`. |
| **`backend/src/routes/applicationRoutes.js`** | **Router** | Express Router (`mergeParams: true`) mapping direct `/applications` and nested web routes. |
| **`backend/src/index.js`** | **Entry Point** | Initializes Express server, configures Swagger UI OpenAPI specs, and mounts router modules. |
| **`docker-compose.yml`** | **Infrastructure & Database** | Manages the backend (`alumni_backend`), PostgreSQL (`alumni_db`) and Redis (`alumni_redis`) containers. |
| **`backend/package.json`** | **Infrastructure & Dependencies** | Configures dependencies for Express routing, PostgreSQL client (`pg`), and Swagger UI. |
| **`backend/Dockerfile`** | **Infrastructure** | Containerizes the Express controller and API server environment. |
| **`backend/src/db/migrate.js`** | **Database Migration Runner** | Executes and rolls back versioned SQL migrations (`001` to `012`). |
| **`backend/src/db/factories/`** | **Test Data Factories** | Entity mock factories producing consistent domain data for all models. |
| **`backend/src/db/seed.js`** | **Database Seeder** | Populates database with structured test records (departments, users, profiles, jobs, events). |
| **`.env`** | **Configuration** | Local environment file (git-ignored) containing database credentials and ports. |
| **`.env.example`** | **Configuration Template** | Template environment variables file to guide setting up `.env`. |
| **`ddd.md`** | **Model & Architecture** | Comprehensive Database Design Documentation containing Mermaid ER diagram, table schemas, and data dictionary. |

---

## 📨 External / Outbound Services (Mailing)

Outbound integrations are isolated in a dedicated **Service Layer** (`backend/src/services/`) so controllers remain decoupled from third-party transport libraries and external network failures never break core database transactions.

### 1. 📧 Mailing Service (`mailService.js`)
- E-mails are sent through the **Mailtrap HTTP API**: the Sandbox API (`MAILTRAP_MODE=sandbox`, messages land in a test inbox) or the live Sending API (`MAILTRAP_MODE=live`).
- In live mode, `MAILTRAP_DEMO_REDIRECT_TO` sends every message to one address, for demos without a verified sending domain.
- Delivery errors are written to `logs/error.logs` via `fileLogger.js` and do not undo the user's action.
- Without `MAILTRAP_API_TOKEN` (the live site today), registration verifies the account at once and `/forgot-password` answers that e-mail reset is unavailable.

### 2. 🔔 E-mails the portal sends

| Event | Route | Recipient | Content |
|---|---|---|---|
| **Registration** | `POST /register` | New user | Verification link and 6-digit code (`users.is_verified`) |
| **Verification resent** | `POST /resend-verification` | User | New verification link and code |
| **Password reset** | `POST /forgot-password` | User | Password reset link |

### 3. ⚙️ Configuration (`.env`)
```env
MAILTRAP_MODE=sandbox              # sandbox | live
MAILTRAP_API_TOKEN=your_mailtrap_api_token
MAILTRAP_INBOX_ID=your_sandbox_inbox_id
MAILTRAP_DEMO_REDIRECT_TO=
MAIL_FROM_EMAIL=hello@demomailtrap.co
MAIL_FROM_NAME=IU YBS Mezun Portali
```

---

## 🔌 Other External Services (Redis, Cloudinary, OAuth)

| Service | File | What it does | `.env` |
|---|---|---|---|
| **Redis 7** (`alumni_redis`) | `redisService.js`, `rateLimitMiddleware.js`, `messageBus.js` | Caches the home page data (`cache:home:data`), limits login, registration and password-reset attempts and connection requests and messages per user, and carries live messaging events between backend processes (pub/sub channel `alumni:messaging`) | `REDIS_HOST`, `REDIS_PORT` (set in `docker-compose.yml`) |
| **Cloudinary** | `cloudinaryService.js` | Stores profile photos, PDF CVs and announcement attachments; without keys, files are saved under `public/uploads/` (on the live site, a persistent volume) | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| **GitHub & Google OAuth 2.0** | `oauthService.js` | "GitHub / Google ile giriş yap" on the login page, protected by a `state` cookie. Only verified e-mail addresses are accepted; an existing account with the same e-mail is linked, a new person completes their profile first (`/auth/tamamla`) | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |

The OAuth callback URLs are `https://<domain>/auth/github/callback` and `https://<domain>/auth/google/callback`.

> ⚠️ Files saved under `public/uploads/` (when Cloudinary is not configured) can be opened by anyone who knows the URL. That is intended for announcement attachments; configure Cloudinary before storing real CVs.
>
> Announcement attachments are checked by their content, not their name: only pictures, PDF and Office files are accepted, and the stored file gets the extension of its real type.

---

## 🔐 Authentication & Authorization (RBAC)

The platform implements full-stack authentication, session management, and Role-Based Access Control (RBAC) aligned with the specification in [`ddd.md`](./ddd.md#6-yetkilendirme-ve-rol-tabanlı-erişim-kontrolü-authorization--rbac):

### 1. 📝 Registration, Login & Logout (`authController.js`, `authViews.js`, `authRoutes.js`)
- **`GET / POST /register`:** Multi-role registration supporting `alumni`, `student`, and `academic_staff` (self-registration for `admin` is blocked). Passwords are hashed using Node.js `crypto.scryptSync` with a 16-byte random salt (`scrypt:<salt>:<hash>`), and both `users` and the role-specific profile table (`alumni_profiles`, `student_profiles`, `academic_profiles`) are created atomically inside a PostgreSQL transaction.
- **`GET / POST /login`:** Validates credentials via `crypto.timingSafeEqual`, verifies `users.is_active`, and issues an HMAC-SHA256 signed `HttpOnly; SameSite=Lax` cookie (`alumni_session`, also `Secure` in production) valid for 24 hours (or 7 days with *"Oturumu açık tut"*).
- **Google / GitHub:** `/auth/github` and `/auth/google` start the OAuth flow; a first sign-in waits in a signed 30-minute cookie until the profile is completed on `/auth/tamamla` (the e-mail always comes from the provider, never from the form).
- **`GET / POST /logout`:** Clears the `alumni_session` cookie and redirects to `/login?loggedOut=1`.

### 2. 🛡️ Auth & RBAC Middleware (`backend/src/middlewares/authMiddleware.js`)
- **`authenticate`:** Verifies `alumni_session` cookie or `Authorization: Bearer <token>` header; returns `401 Unauthorized` JSON for API clients or redirects browsers to `/login`.
- **`checkAccountStatus({ requireVerified })`:** Verifies live `is_active` (and optional `is_verified`) flags from PostgreSQL.
- **`authorize(...allowedRoles)`:** Enforces role-based permissions (`403 Forbidden` on mismatch).
- **`requireOwnership(getOwnerIdFn)`:** Enforces resource ownership with `admin` bypass.
- All `401`/`403` denials are audited in `logs/error.logs` via `fileLogger.js`.

### 3. 🧭 Role-Based Navigation, User Pages & Admin Panel
- **Dynamic Role Navigation (`mintlifyTheme.js`):** Header links adapt automatically to the signed-in user's role (`guest`, `student`, `alumni`, `academic_staff`, `admin`) using `AsyncLocalStorage` (`sessionAuth.js`).
- **Admin Workspace (`GET /dashboard`):** admins only; other users are redirected to `/home`, and `/api/panel/dashboard` answers them with `403`.
- **Admin Control Panel (`GET /admin`, React):** Protected by `authenticate`, `checkAccountStatus()`, and `authorize('admin')`; data comes from `/api/panel/admin`. Admins manage user roles, active/verified status, departments, announcements (including pinning), job postings, and application statuses.
- **Permission rules (`utils/permissions.js`):** One set of pure functions decides who may apply, publish a posting, see an application or edit a profile; routes (`accessMiddleware.js`), controllers and views all use it, so a button is shown only when the server will accept the request.

---

## 🛡️ Middleware & Guardian Architecture

The backend pipeline includes a multi-layered middleware and error-handling system designed to ensure robustness, observability, and graceful failure handling across all client types:

```
[Incoming Request]
        |
        v
+-------------------------------------------------------+
| 1. Logger Middleware (loggerMiddleware.js)            |
|    - Computes high-resolution request duration        |
|    - Prints ANSI color-coded log lines to terminal   |
|    - Appends access log entries to logs/combined.logs |
+-------------------------------------------------------+
        |
        v
+-------------------------------------------------------+
| 2. Core Middlewares (security headers, cors, json,    |
|    urlencoded, session user, static files)            |
+-------------------------------------------------------+
        |
        v
+-------------------------------------------------------+
| 3. Application Controllers & Nested Routers           |
|    - REST API Endpoints (/api/*)                      |
|    - HTML Web Views & Actions (Users, Jobs, etc.)     |
|    - /404 Dedicated Generic Error Route               |
+-------------------------------------------------------+
        |
        |---> (Unmatched Route / Invalid Path)
        |           |
        |           v
        |     +-------------------------------------------------------+
        |     | 4. 404 Guardian Middleware (notFoundGuardian.js)      |
        |     |    - Computes explicit reason for failure             |
        |     |    - Logs error event to logs/error.logs              |
        |     |    - Returns JSON for REST API requests               |
        |     |    - Redirects (302) web requests to /404             |
        |     +-------------------------------------------------------+
        |
        |---> (Unhandled Exception / next(err))
                    |
                    v
              +-------------------------------------------------------+
              | 5. 5xx Guardian Middleware (serverErrorGuardian.js)   |
              |    - Express 4-argument error handler (err,req,res,nxt)|
              |    - Detects PostgreSQL errors (23505, 23503, etc.)   |
              |    - Formats explicit reason & persists to error.logs |
              |    - Returns 500 JSON (API) or styled HTML (Web)      |
              +-------------------------------------------------------+
```

### 1. 🔍 Terminal Request Logger (`backend/src/middlewares/loggerMiddleware.js`)
- Intercepts every incoming HTTP request and records execution duration using `process.hrtime()`.
- Prints colored terminal lines:
  - `2xx`: Green (Success)
  - `3xx`: Cyan (Redirects)
  - `4xx`: Yellow (Client Errors)
  - `5xx`: Red (Server Failures)
- Example Terminal Output:
  ```text
  [2026-11-11 07:38:21] GET /api/health 200 - 2.10ms
  [2026-11-11 07:38:21] GET /api/unknown-test-404 404 - 3.12ms
  [2026-11-11 07:38:21] GET /api/test-500 500 - 4.92ms
  ```

### 2. 🛡️ 404 Guardian Middleware & Generic 404 Page
- **`notFoundGuardian.js`:** Intercepts invalid routes and missing resources.
  - Automatically identifies whether an API endpoint or a web page was requested.
  - Generates an explicit **Reason** for the failure.
  - **Redirects** web/browser requests with HTTP 302 to the generic `/404?requestedUrl=...&reason=...` page.
  - Returns structured JSON for API clients (`/api/*`).
  - Writes the error to `logs/error.logs`.
- **Generic 404 View (`backend/src/views/notFoundView.js` & `GET /404`):**
  - Styled with Istanbul University YBS theme, displaying the requested invalid URL, failure reason, and quick navigation links.

### 3. 🚨 5xx Guardian Middleware (`backend/src/middlewares/serverErrorGuardian.js`)
- Standard Express 4-argument global error handler `(err, req, res, next)`.
- Categorizes runtime and database errors into human-readable reasons:
  - `23505`: Database Unique Constraint Violation (duplicate entry)
  - `23503`: Database Foreign Key Violation (missing referenced entity)
  - `23502`: Database Not-Null Violation (required column missing)
  - `ECONNREFUSED` / `08*`: PostgreSQL Connection Failure
  - `SyntaxError` / `entity.parse.failed`: Invalid JSON body syntax
- Persists error traces and reasons to `logs/error.logs`.
- Renders an interactive `🛡️ 5xx Guardian` HTML error card for browsers and structured JSON for APIs.

---

## 🪵 Logging System & Error Tracking

The application features a disk-persisted logging subsystem managed via `backend/src/utils/fileLogger.js`:

### 📂 Log Directory & Files (`logs/`)
- **`logs/error.logs`:** Dedicated error audit log. Every 4xx not-found, 5xx internal exception, database constraint failure, and syntax error is formatted and written here with timestamp, method, path, status, failure reason, and stack trace:
  ```text
  [2026-11-11 07:38:21] [STATUS 404] GET /api/unknown-test-404
    Reason : The requested API endpoint 'GET /api/unknown-test-404' does not exist on this server. Please verify the URL path, HTTP method, and query parameters.
  --------------------------------------------------------------------------------
  [2026-11-11 07:38:21] [STATUS 500] GET /api/test-500
    Reason : Simulated internal server exception to verify 5xx Guardian Middleware response.
    Details: Simulated database or server failure
    Stack  : Error: Simulated database or server failure
             at /app/src/index.js:634:15
  --------------------------------------------------------------------------------
  ```
- **`logs/combined.logs`:** Combined request log tracking timestamp, method, URL, status, and duration for all traffic.

### 🐳 Docker Volume Mount
The host's `./logs` directory is mapped to the container's `/app/logs` in `docker-compose.yml`:
```yaml
services:
  backend:
    volumes:
      - ./backend/src:/app/src
      - ./logs:/app/logs
```
This guarantees that all logs written by the container are persisted on the host machine and can be observed in real time:
```bash
# Live stream container terminal logs
docker compose logs -f backend

# Live stream error logs from host
tail -f logs/error.logs
```

---

## 🧭 Project Philosophy

This project is not about being told exactly what to build — it's about being told **what the system must accomplish**, and then defending **how** it was built. Every week, the working code itself is the argument for the technical decisions made:

- The **core features** are fixed by the instructor.
- The **data model, language, database, interface, naming, and structure** are entirely up to the developer.
- Progress is demonstrated through **working code**, not documentation alone.

---

## 📝 Developer Notes

This project is developed incrementally throughout the semester, with weekly milestones that must run as working code. The `docker compose up` command is expected to remain functional and up to date as the project evolves, since it will be used as the primary method of running and grading the final submission.

Every push to `main` is tested and, when the tests pass, deployed to [https://ybsalumni.com.tr](https://ybsalumni.com.tr) automatically.
