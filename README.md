# 🎓 Alumni Tracking System

> A full-stack web application developed for a Web Programming course, designed to connect and manage alumni, current students, and academic staff within a single unified platform.
---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Who Uses This System](#-who-uses-this-system)
- [The One-Command Rule](#-the-one-command-rule)
- [API Documentation & Swagger UI](#-api-documentation--swagger-ui)
- [Tech Stack](#-tech-stack)
- [Database Design Documentation (ddd.md)](#-database-design-documentation-dddmd)
- [Brand & Design Guidelines (brand.md)](#-brand--design-guidelines-brandmd)
- [UI Design System (DESIGN.md)](#-ui-design-system-designmd)
- [Database Migrations, Factories & Seeds](#-database-migrations-factories--seeds)
- [MVC & Application Layers Architecture](#-mvc--application-layers-architecture)
- [External / Outbound Services (Mailing)](#-external--outbound-services-mailing)
- [Authentication & Authorization (RBAC)](#-authentication--authorization-rbac)
- [Middleware & Guardian Architecture](#-middleware--guardian-architecture)
- [Logging System & Error Tracking](#-logging-system--error-tracking)
- [Core Requirements](#-core-requirements-defined-by-the-instructor)
- [Additional Features](#-additional-features-developer-choice)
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
🌟 Key Features

The platform is designed to go beyond simple record-keeping and act as a communication bridge between alumni, current students, and academic staff.

👤 Profile & Records
User registration and login for alumni, students, and academic staff (with role-based access)
Editable personal profiles (contact info, department, graduation year/expected graduation year, job/position)
Search and filter users by department, graduation year, role, or job title

💬 Communication & Networking
Direct messaging between alumni and current students (e.g. for mentorship or advice)
Ability for students to reach out to alumni working in a specific company or field
Discussion boards / comment sections for department- or topic-based conversations
Notification system for new messages or connection requests

🤝 Mentorship & Career Support
Alumni can offer mentorship to current students
Alumni can share job openings, internships, or career opportunities
Students can browse alumni by industry/company for networking purposes

📅 Events & Announcements
Academic staff or admins can post events (career days, alumni meetups, seminars)
Alumni and students can view and RSVP to upcoming events

📊 Admin / Academic Staff Panel
Academic staff can view statistics about alumni (e.g. employment rate, popular industries)
Manage/approve new user registrations
Manage department and event data

The exact scope of these features can be adjusted based on the instructor's core requirements and available development time — the list above represents the intended full feature set of the platform.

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

## 📚 API Documentation & Swagger UI

Interactive OpenAPI (Swagger UI) documentation is available at:

👉 **`http://localhost:3000/api/swagger`**

### 🚀 Available REST Endpoints:

| Method | Endpoint | Description |
|---|---|---|
| **GET** | `/` | System root health check |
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
| **GET / POST** | `/login` | Login interface & HMAC-SHA256 `HttpOnly` session cookie issuance |
| **GET / POST** | `/logout` | Session termination & cookie clearing |
| **GET** | `/me` | Authenticated redirect to current user's profile |
| **GET** | `/api/panel/dashboard` | JSON data for the React dashboard (authenticated; role-specific) |
| **GET** | `/api/panel/admin` | JSON data for the React admin panel (`admin` role required, otherwise `403`) |
| **GET** | `/dashboard` | Role-specific user workspace (`student`, `alumni`, `academic_staff`, `admin`) — **React panel** |
| **GET** | `/admin` | Protected Admin Panel (`admin` role required) — **React panel** |
| **GET** | `/departments` | Departments web listing (Direct Web Page) |
| **GET** | `/departments/:departmentId/job-postings` | Jobs for department (**Nested Web Page**) |
| **GET** | `/job-postings` | Job postings web listing (Direct Web Page) |
| **GET / POST** | `/job-postings/:id/apply` | Step-by-step application form: contact, CV (profile CV or PDF upload), the posting's screening questions, cover letter (`student` / `alumni` only) |
| **GET** | `/users/:userId/job-postings` | Jobs by user (**Nested Web Page**) |
| **GET** | `/applications` | Applications web listing (Direct Web Page) |
| **GET** | `/applications/:id` | Application detail: phone, CV link and the answers to the screening questions |
| **GET** | `/announcements` | Announcements: pinned items first, category filter, search, grouped by month |
| **GET** | `/announcements/:id` | Announcement detail with other recent announcements |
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
- **Antigravity** — development environment used to build the project
- **.env files** — used for environment variables (e.g., PORT, DATABASE_URL), excluded from version control via `.gitignore`; sample provided in `.example.env`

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
  - `announcements` (Departmental and general announcements)
- 🔒 **Integrity & Optimization:** Foreign key cascades, check constraints, 3NF normalization, and recommended database indexes.

> *Note:* The application's CRUD models (`userModel.js`, `announcementModel.js`) are fully connected to PostgreSQL (`users` and `announcements` tables) matching the `ddd.md` specification.

---

## 🎨 Brand & Design Guidelines (`brand.md`)

Visual identity and layout rules are documented in **[`brand.md`](./brand.md)**, the single source of truth:

- **Colors:** white canvas, navy (`#1b3a5c`), sparing gold (`#c9a24b`).
- **Typography:** `Cinzel` for the logo only, `Source Serif 4` for all headings, `Inter` for everything else.
- **Home page:** silent campus video (`videos/kampus.mp4`, git-ignored: `main(1).mov` from 10.1 s on), counters, sliding filter and a wide Beyazıt Tower photo. The scroll-driven gate scene stays in `homeView.js` (`HERO_MODE = 'gate'`); its frames are rendered from the 3D model in `docs/gate-model/`.

---

## 🌿 UI Design System (`DESIGN.md`)

**[`DESIGN.md`](./DESIGN.md)** maps the brand rules to the code that applies them (`mintlifyTheme.js`, `utilityStyles.js`, and the React panel).

---

## 🔄 Database Migrations, Factories & Seeds

The project includes an enterprise-grade database migration and seeding workflow configured for PostgreSQL 16:

### 1. ⚡ Migrations (`backend/src/db/migrations/`)
Nine versioned migrations manage schema evolution idempotently with transactional `up` and `down` rollback capabilities:
- `001_create_departments.js`: Academic departments table
- `002_create_users.js`: Core users authentication & roles table
- `003_create_profile_extensions.js`: 1:1 profile extensions (`alumni_profiles`, `student_profiles`, `academic_profiles`)
- `004_create_careers.js`: `job_experiences` and `job_postings`
- `005_create_mentorship_requests.js`: Student-alumni mentorship connections
- `006_create_events_and_announcements.js`: Events, RSVPs, and system announcements
- `007_create_indexes.js`: Performance optimization indexes
- `008_create_applications.js`: Job & internship applications
- `009_add_application_questions.js`: `job_postings.questions` (screening questions, JSONB), `applications.answers` (JSONB) and `applications.contact_phone`

### 2. 🏭 Factories (`backend/src/db/factories/index.js`)
Programmatic model factories generate realistic, domain-specific mock entities (Turkish names, university departments, tech companies, job titles, dates).

### 3. 🌱 Seeders (`backend/src/db/seed.js`)
Populates the database with consistent test data (5 departments, 21 users across all 4 roles, profiles, work histories, job postings, mentorship requests, events with RSVPs, announcements).
- Job postings come from `backend/src/data/jobPostings.js`: 15 postings, three per department (YBS, İktisat, Ekonometri, Maliye, İşletme), each with its own screening questions. `backend/src/db/jobPostingSeed.js` inserts them; run on its own it replaces all postings.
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

# Run the unit tests (permissions, application form, panel)
cd backend && npm test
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
|  PostgreSQL 16 Pool    | |  HTML Views (brand)   | |  Mailing (SMTP / API)   |
|  Transactional CRUD    | |  JSON API & Swagger  | |  Session Crypto & Logs  |
+------------------------+ +----------------------+ +-------------------------+
```

### Layered Responsibilities Summary

| Layer | Directory / Files | Core Responsibility |
|---|---|---|
| **1. Presentation / View Layer** | `backend/src/views/` (`mintlifyTheme.js`, `homeView.js`, `authViews.js`, `dashboardViews.js`, `adminViews.js`, `*Views.js`) | Renders HTML templates, dynamic role-based navigation, JSON payloads, and Swagger UI (`/api/swagger`). |
| **2. Routing Layer** | `backend/src/routes/` (`authRoutes.js`, `dashboardRoutes.js`, `adminRoutes.js`, `api*Routes.js`, `*Routes.js`) | Maps direct and nested (`mergeParams: true`) HTTP paths to middlewares and controllers. |
| **3. Middleware & Guardian Layer** | `backend/src/middlewares/` (`loggerMiddleware.js`, `authMiddleware.js`, `notFoundGuardian.js`, `serverErrorGuardian.js`) | Handles traffic logging, cookie/Bearer authentication, RBAC & ownership guards, 404 redirection, and global 5xx error recovery. |
| **4. Controller Layer** | `backend/src/controllers/` (`authController.js`, `dashboardController.js`, `adminController.js`, `api*Controller.js`, `*Controller.js`) | Validates incoming payloads, enforces domain rules, coordinates models and outbound services, and selects HTML vs JSON responses. |
| **5. Outbound Services & Utilities** | `backend/src/services/` *(mailing)* & `backend/src/utils/` (`sessionAuth.js`, `fileLogger.js`) | Encapsulates third-party / outbound integrations (transactional email delivery), HMAC/scrypt session crypto, and disk logging. |
| **6. Model / Data Access Layer** | `backend/src/models/` (`userModel.js`, `departmentModel.js`, `jobPostingModel.js`, `applicationModel.js`, `announcementModel.js`) | Executes parameterized PostgreSQL queries and multi-table transactions via `pg` connection pool. |
| **7. Persistence & Infrastructure** | `backend/src/db/`, `docker-compose.yml`, `logs/` | PostgreSQL 16 schema, versioned migrations, factories, seeders, and host-mounted log volumes. |

---

### 📁 Directory, Folder & File Structure (MVC Mapping)

The project tree structure and the mapping of each directory/file to its corresponding MVC layer is detailed below:

```
Alumni/
├── ddd.md                       # Database Design Documentation (ER diagram & schemas)
├── docker-compose.yml           # [DevOps] Container orchestration for Express API
├── .example.env                 # [Config Template] Example environment configuration
├── README.md                    # Project documentation & MVC architecture
├── implementation_plan.md       # Development roadmap & feature specifications
├── LICENSE                      # Open-source license file
├── logs/                        # [Logging] Persistent log directory mounted from Docker
│   ├── error.logs               # Formatted error logs (4xx, 5xx, database and syntax errors)
│   └── combined.logs            # Complete request access logs with timestamps and response times
└── backend/                     # Backend application directory
    ├── Dockerfile               # [DevOps] Container build configuration for Express service
    ├── package.json             # Node.js dependencies & scripts (express, swagger-ui-express, cors)
    └── src/                     # Application source code
        ├── index.js             # [Application Entry Point] Configures Express app, Swagger UI, routes & guardians
        ├── db/                  # Database infrastructure (Migrations, Factories, Seeds)
        │   ├── db.js            # PostgreSQL pool client module
        │   ├── migrate.js       # Transactional migration runner with rollback capability
        │   ├── schema.sql       # Pure PostgreSQL DDL generated from ddd.md
        │   ├── seed.js          # Factory-driven database seeder
        │   ├── jobPostingSeed.js # Inserts the department job postings (npm run db:seed:jobs)
        │   ├── factories/       # Entity factories (User, Department, Profiles, Events, etc.)
        │   │   └── index.js
        │   └── migrations/      # Versioned migration steps (001 to 009 with up/down)
        ├── data/                # Seed content: jobPostings.js, announcements.js, academicStaff.js
        ├── middlewares/         # Express custom middleware layer
        │   ├── authMiddleware.js      # [Middleware] authenticate, checkAccountStatus, authorize, requireOwnership
        │   ├── accessMiddleware.js    # [Middleware] Route guards (signedIn, canApply, canCreateJob, jobOwner, ...)
        │   ├── loggerMiddleware.js    # [Middleware] Terminal request logger with ANSI colored status codes
        │   ├── notFoundGuardian.js    # [Middleware] 404 Guardian catching invalid routes and redirecting to /404
        │   └── serverErrorGuardian.js # [Middleware] 5xx Guardian global error handler with explicit reasons
        ├── services/            # Outbound / external service adapters
        │   ├── mailService.js         # [Out Service] Transactional email adapter (SMTP / Resend / SendGrid)
        │   ├── cloudinaryService.js   # [Out Service] Avatar & PDF CV uploads (Cloudinary, local fallback)
        │   ├── oauthService.js        # [Out Service] GitHub & Google OAuth 2.0 sign-in
        │   └── redisService.js        # [Out Service] Redis cache & rate limiting
        ├── utils/               # Utility helper modules
        │   ├── sessionAuth.js         # [Utility] HMAC-SHA256 cookie signing & AsyncLocalStorage user context
        │   ├── permissions.js         # [Utility] Who may do what; shared by routes, controllers and views
        │   ├── applicationForm.js     # [Utility] Reads screening questions and validates applications
        │   ├── returnTo.js            # [Utility] Returns a visitor to the page they wanted after signing in
        │   └── fileLogger.js          # [Utility] Asynchronous file logger persisting to logs/error.logs
        ├── models/              # Data model abstractions (PostgreSQL connected)
        │   ├── userModel.js         # [Model] PostgreSQL User Model querying users table via db pool
        │   ├── announcementModel.js # [Model] PostgreSQL Announcement Model querying announcements table via db pool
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
        │   ├── applyViews.js        # [View] Step-by-step job application form
        │   ├── departmentViews.js   # [View] Department Views module (renderDepartmentListPage, etc.)
        │   ├── jobPostingViews.js   # [View] Job Posting Views module (direct & nested views)
        │   └── applicationViews.js  # [View] Application Views module (direct & nested views)
        ├── controllers/         # Request handling and controller logic
        │   ├── authController.js             # [Controller] Register, Login, Logout flows
        │   ├── dashboardController.js        # [Controller] Role-specific /dashboard actions (mentorship, announcements)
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
            ├── authRoutes.js            # [Router] /register, /login, /logout, /me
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
| **`docker-compose.yml`** | **Infrastructure & Database** | Manages PostgreSQL database container (`alumni_db`) and backend container (`alumni_backend`). |
| **`backend/package.json`** | **Infrastructure & Dependencies** | Configures dependencies for Express routing, PostgreSQL client (`pg`), and Swagger UI. |
| **`backend/Dockerfile`** | **Infrastructure** | Containerizes the Express controller and API server environment. |
| **`backend/src/db/migrate.js`** | **Database Migration Runner** | Executes and rolls back versioned SQL migrations (`001` to `009`). |
| **`backend/src/db/factories/`** | **Test Data Factories** | Entity mock factories producing consistent domain data for all models. |
| **`backend/src/db/seed.js`** | **Database Seeder** | Populates database with structured test records (departments, users, profiles, jobs, events). |
| **`.env`** | **Configuration** | Local environment file (git-ignored) containing database credentials and ports. |
| **`.example.env`** | **Configuration Template** | Template environment variables file to guide setting up `.env`. |
| **`ddd.md`** | **Model & Architecture** | Comprehensive Database Design Documentation containing Mermaid ER diagram, table schemas, and data dictionary. |

---

## 📨 External / Outbound Services (Mailing)

Outbound integrations are isolated in a dedicated **Service Layer** (`backend/src/services/`) so controllers remain decoupled from third-party transport libraries and external network failures never break core database transactions.

### 1. 📧 Mailing Service Architecture (`mailService.js`)
The mailing service follows a **provider-agnostic adapter pattern**:
- **Local Development / Testing:** Supports console/log preview or containerized SMTP catchers (e.g., **Mailpit** / **MailHog**) so emails can be inspected safely without sending real messages.
- **Production Providers:** Pluggable transport via **SMTP (Nodemailer)** or transactional HTTP APIs (**Resend**, **SendGrid**, **Postmark**).
- **Non-Blocking & Resilient Dispatch:** Emails are dispatched asynchronously after the PostgreSQL transaction commits. Delivery errors are caught and written to `logs/error.logs` via `fileLogger.js` without rolling back user actions.

### 2. 🔔 Transactional Email Triggers

| Domain Event | Trigger Route / Controller | Recipient(s) | Purpose |
|---|---|---|---|
| **User Registration** | `POST /register` (`authController`) | Newly registered user | Welcome email & account verification link (`users.is_verified`). |
| **Mentorship Request Created** | `POST /dashboard/mentorship-request` | Target Alumni Mentor | Notifies mentor of a new student mentorship request. |
| **Mentorship Request Responded** | `POST /dashboard/mentorship-requests/:id/respond` | Requesting Student | Sends `accepted` / `rejected` status update from mentor. |
| **Job Application Submitted** | `POST /applications` / nested route | Applicant & Job Poster | Confirms submission to applicant and alerts the job owner. |
| **Application Status Changed** | `POST /admin/applications/:id/status` | Applicant | Notifies candidate (`under_review`, `accepted`, `rejected`). |
| **Admin Account Updates** | `POST /admin/users/:id/role` / `toggle-active` | Target User | Informs user of role promotion or account activation/suspension. |

### 3. ⚙️ Configuration (`.env`)
```env
MAIL_PROVIDER=smtp                  # smtp | resend | sendgrid | console
MAIL_FROM="İÜ YBS Portal <no-reply@alumni.edu>"
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

---

## 🔐 Authentication & Authorization (RBAC)

The platform implements full-stack authentication, session management, and Role-Based Access Control (RBAC) aligned with the specification in [`ddd.md`](./ddd.md#6-yetkilendirme-ve-rol-tabanlı-erişim-kontrolü-authorization--rbac):

### 1. 📝 Registration, Login & Logout (`authController.js`, `authViews.js`, `authRoutes.js`)
- **`GET / POST /register`:** Multi-role registration supporting `alumni`, `student`, and `academic_staff` (self-registration for `admin` is blocked). Passwords are hashed using Node.js `crypto.scryptSync` with a 16-byte random salt (`scrypt:<salt>:<hash>`), and both `users` and the role-specific profile table (`alumni_profiles`, `student_profiles`, `academic_profiles`) are created atomically inside a PostgreSQL transaction.
- **`GET / POST /login`:** Validates credentials via `crypto.timingSafeEqual`, verifies `users.is_active`, and issues an HMAC-SHA256 signed `HttpOnly; SameSite=Lax` cookie (`alumni_session`) valid for 24 hours (or 7 days with *"Oturumu açık tut"*).
- **`GET / POST /logout`:** Clears the `alumni_session` cookie and redirects to `/login?loggedOut=1`.

### 2. 🛡️ Auth & RBAC Middleware (`backend/src/middlewares/authMiddleware.js`)
- **`authenticate`:** Verifies `alumni_session` cookie or `Authorization: Bearer <token>` header; returns `401 Unauthorized` JSON for API clients or redirects browsers to `/login`.
- **`checkAccountStatus({ requireVerified })`:** Verifies live `is_active` (and optional `is_verified`) flags from PostgreSQL.
- **`authorize(...allowedRoles)`:** Enforces role-based permissions (`403 Forbidden` on mismatch).
- **`requireOwnership(getOwnerIdFn)`:** Enforces resource ownership with `admin` bypass.
- All `401`/`403` denials are audited in `logs/error.logs` via `fileLogger.js`.

### 3. 🧭 Role-Based Navigation, User Pages & Admin Panel
- **Dynamic Role Navigation (`mintlifyTheme.js`):** Header links adapt automatically to the signed-in user's role (`guest`, `student`, `alumni`, `academic_staff`, `admin`) using `AsyncLocalStorage` (`sessionAuth.js`).
- **Role-Specific Workspace (`GET /dashboard`):** Tailored tools per role — Mentorship request hub & applications for `student`; incoming mentorship approval & job postings for `alumni`; quick announcement publishing for `academic_staff`; and direct admin shortcut for `admin`.
- **Admin Control Panel (`GET /admin`):** Protected by `authenticate`, `checkAccountStatus()`, and `authorize('admin')`, allowing admins to manage user roles, active/verified status, departments, announcements, job postings, and application statuses.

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
| 2. Core Middlewares (cors, express.json, urlencoded)  |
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
