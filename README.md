# Pangeya v2

A complete rebuild of [pangeya.org.ua](https://pangeya.org.ua) - Ukrainian youth organization website.

**Architecture**: React SPA with SVG-based Flower Menu navigation. Content lives in SQLite and is served by a small Fastify API (`GET /api/content`); an admin panel at `/admin` edits it. `frontend/src/config/` is the built-in fallback, so the site still renders if the API is down.

**Tech Stack**: React 19, Fastify, Prisma + SQLite, Docker Compose; production: pm2 + Nginx on a VPS

## Project Structure

```
pangeya-v2/
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── config/         # Built-in fallback content (used when the API is unavailable)
│   │   ├── components/     # React components
│   │   │   ├── Flower/     # Flower menu (SVG + mobile cards)
│   │   │   ├── Home/       # Home page sections
│   │   │   ├── Layout/     # Header, Menu, Footer
│   │   │   └── shared/     # Reusable components
│   │   ├── admin/          # Admin panel (/admin): login, section editors
│   │   ├── utils/
│   │   │   ├── content/    # ContentProvider / useContent (API with config fallback)
│   │   │   └── i18n/       # Translations (UI strings only)
│   │   ├── hooks/          # Custom hooks
│   │   └── assets/         # Images and static assets
│   ├── public/
│   └── Dockerfile
├── server/                 # Fastify API + Prisma (SQLite)
│   ├── src/                # app, auth, content and media admin routes
│   ├── prisma/             # schema, migrations, seed
│   ├── scripts/            # hash-password, clean-placeholders
│   └── deploy/             # remote-deploy.sh, Nginx snippet (pm2 config: ecosystem.config.cjs)
├── .github/workflows/      # CI: server tests, frontend build, deploy on push to main
├── docker-compose.yml
├── DEPLOY.md               # Env vars, secrets, first run, VPS setup (Ukrainian)
└── CLAUDE.md               # AI agent instructions
```

## Development

### Prerequisites

- Docker and Docker Compose

### Getting Started

Create `server/.env` first (admin password hash and secrets, see [DEPLOY.md](DEPLOY.md), «Перший запуск»), then:

```bash
docker compose up -d --build
docker compose run --rm server npx prisma migrate deploy   # create tables (first run)
docker compose run --rm server node prisma/seed.js          # fill with the current content (first run)
```

- Site: http://localhost:3000, admin: http://localhost:3000/admin, API: http://localhost:4000
- The frontend dev server proxies `/api` and `/uploads` to the `server` container.
- `seed.js` never overwrites existing content; `--force` does, so do not use it on a database with real edits.
- Environment variables, secrets and production deploy: [DEPLOY.md](DEPLOY.md).

### Development Flow

1. Make changes (frontend and server both hot reload in Docker)
2. Run tests: `docker compose exec frontend npm test -- --watchAll=false` and `docker compose exec server npm test`
3. Work on feature branches, merge PRs into `dev`. **A push to `main` deploys the frontend**, so merge `dev` into `main` only when ready to release.
