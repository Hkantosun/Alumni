# 🚀 Deploying to Production

The production stack runs from one compose file on any Linux server with Docker (a VPS such as Hetzner, DigitalOcean or a university VM):

```
Internet ──▶ Caddy :80/:443 (automatic HTTPS) ──▶ backend :3000 ──▶ PostgreSQL 16
                                                               └──▶ Redis 7
```

| File | Purpose |
|---|---|
| `docker-compose.prod.yml` | Caddy, backend, PostgreSQL and Redis. Only Caddy publishes ports; data lives in named volumes. |
| `docker-compose.coolify.yml` | The same stack without Caddy, for Coolify (its proxy serves HTTPS). The live site, https://ybsalumni.com.tr, runs from this file. |
| `deploy/Caddyfile` | HTTPS with Let's Encrypt, gzip/zstd, streaming for live messages (SSE). |
| `.env.production.example` | Every setting the server needs. Copy it to `.env.production` (git-ignored). |
| `backend/Dockerfile` | Builds the React panel, installs production dependencies only, runs as the non-root `node` user. |
| `backend/docker-entrypoint.sh` | Applies pending migrations on every start, then starts the app. |

The local development setup (`docker compose up`) is unchanged.

---

## 1. Before you start

- A server with Docker Engine and the Compose plugin, at least 1 vCPU and 1 GB RAM.
- A domain. Create a DNS **A record** (and AAAA for IPv6) pointing at the server's IP.
- Ports **80** and **443** open in the server firewall. Do not open 5432 or 6379.

## 2. Configure

```bash
git clone <repo-url> Alumni && cd Alumni
cp .env.production.example .env.production
```

Fill in `.env.production`:

| Variable | Value |
|---|---|
| `DOMAIN`, `APP_BASE_URL` | `mezun.example.com` and `https://mezun.example.com` |
| `SESSION_SECRET` | `openssl rand -hex 32`. The app refuses to start without a secret of 32+ characters. |
| `POSTGRES_PASSWORD` | `openssl rand -hex 24` (letters and digits only, because it goes inside a URL) |
| `MAILTRAP_*`, `MAIL_FROM_EMAIL` | Optional for now. Without `MAILTRAP_API_TOKEN`, new accounts are verified at once (no email step) and "forgot password" tells people to contact the admin. Live sending needs a verified sending domain in Mailtrap; the sender address must be on it. |
| `GITHUB_*`, `GOOGLE_*` | Optional. Set the callback URLs to `https://<DOMAIN>/auth/github/callback` and `https://<DOMAIN>/auth/google/callback`. Empty values hide the button. |
| `CLOUDINARY_*` | Optional. Without it, avatars and CVs are stored in the `uploads` volume. |

## 3. Start

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

The first start creates every table and the five departments, then Caddy requests the certificate (this takes a few seconds). Check it:

```bash
curl https://mezun.example.com/api/health
```

## 4. Create the first admin

A production database starts empty: no demo users and no seed data.

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec \
  -e ADMIN_EMAIL=you@example.com -e ADMIN_PASSWORD='at-least-12-characters' \
  backend node src/db/createAdmin.js
```

Running it again with an existing email makes that user an admin and sets the new password.

The seed scripts refuse to run when `NODE_ENV=production`, so demo users never reach the live database (`ALLOW_DEMO_SEED=true` overrides this for a demo instance).

---

## Day-to-day operations

Set a shortcut first:

```bash
alias prod='docker compose --env-file .env.production -f docker-compose.prod.yml'
```

| Task | Command |
|---|---|
| Deploy a new version | `git pull && prod up -d --build` (migrations run automatically) |
| Logs | `prod logs -f backend` |
| Status | `prod ps` |
| Database backup | `prod exec -T db pg_dump -U alumni alumni \| gzip > backup-$(date +%F).sql.gz` |
| Restore a backup | `gunzip -c backup.sql.gz \| prod exec -T db psql -U alumni alumni` |
| Stop | `prod down` (keeps data). `prod down -v` **deletes all data**. |

Back up the database regularly, for example with a daily cron job running the backup command above, and copy the files off the server.

## What production mode changes

- `NODE_ENV=production`: error pages hide stack traces; static files get cache headers (panel assets one year, since their names are content-hashed).
- Session cookies carry the `Secure` flag, so they are sent over HTTPS only. For a production trial over plain `http://localhost`, set `COOKIE_SECURE=false`.
- `TRUST_PROXY=1`: `req.protocol`, client IPs and rate limits use Caddy's `X-Forwarded-*` headers.
- Security headers on every response: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` over HTTPS.
- `/api/health` returns `503` when PostgreSQL is unreachable, so Docker restarts the container.
- On `SIGTERM` the server stops taking requests and closes the database pool (at most 10 s).

## Continuous deployment (GitHub Actions + Coolify)

`.github/workflows/ci.yml` runs on every push and pull request:

```
push ──▶ backend tests + panel tests/build (the green tick) ──▶ Coolify rebuilds ──▶ https://ybsalumni.com.tr
```

Only a push to `main` whose tests all pass is deployed. The deploy job starts a Coolify deployment through its API, waits until the build finishes (up to 20 minutes), then checks `/api/health` on the live site. A failing test or build stops the pipeline before anything reaches the server.

One-time setup:

1. In Coolify: **Settings → Advanced → API Access** on; **Keys & Tokens → API Tokens** → create a token with the `deploy` permission.
2. Give the Coolify panel an HTTPS address so the token never travels over plain HTTP: a DNS A record `coolify` → server IP, then **Settings → Instance's Domain** = `https://coolify.<domain>`.
3. In GitHub: **Settings → Secrets and variables → Actions** → add `COOLIFY_URL`, `COOLIFY_TOKEN` and `COOLIFY_APP_UUID` (the application's UUID from its Coolify URL).

## Hosting on a platform instead (Render, Railway, Fly.io)

The same `backend/Dockerfile` works without Caddy: the platform provides HTTPS. Give it a managed PostgreSQL and Redis, set `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT` and the variables above, and set the health check path to `/api/health`. The Redis client has no password support, so Redis must be reachable without `AUTH` on a private network.
