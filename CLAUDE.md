# Claude AI Agent Instructions

## Project Overview
Pangeya v2 is a React SPA rebuild of [pangeya.org.ua](https://pangeya.org.ua) - Ukrainian youth organization website.

**Key Architecture:**
- React 19 with SVG-based Flower Menu navigation
- Content comes from the API: Fastify + Prisma + SQLite (`server/`), loaded once by `ContentProvider` and read with `useContent()`; `frontend/src/config/` is only the fallback when the API is unavailable
- Admin panel at `/admin` (`frontend/src/admin/`): cookie-session login, one editor per content section
- UK/EN internationalization via LanguageContext (UI strings only in translations.js)
- Docker Compose for development environment

## Content Architecture

Source of truth is the `Content` table (SQLite): one JSON document per key (`contact`, `social`, `joinUs`, `mission`, `vision`, `team`, `projects`, `gallery`, `partners`, `tags`, `petals`). The site reads them through `GET /api/content`; the admin saves with `PUT /api/admin/content/:key`, validated by zod schemas in `server/src/content-admin.js`. Uploaded images live in `UPLOADS_DIR`, served at `/uploads/`. Presentations are Google Drive links, not uploads.

The files below in `frontend/src/config/` are the **fallback and the seed source** (`server/prisma/seed-data.json` was created from them and is what `seed.js` loads). Editing them does not change a database that already has content; use the admin.

| File | Contents |
|------|----------|
| `index.js` | Barrel — single import point for all config |
| `content.js` | Contact info, social links, join URLs, mission/vision text |
| `team.js` | 8 team members with photos and social links |
| `projects.js` | 8 projects with images and download URLs |
| `gallery.js` | Gallery pages with masonry grid layout data |
| `partners.js` | 6 partner organizations with logos |
| `tags.js` | 5 social media hashtags |

`translations.js` contains **UI strings only** (section titles, button labels, menu items).

`Flower/config.js` is separate — visual navigation constants and the default `menuItems`; the petals shown on the site come from the `petals` key.

## Server and Admin

- `server/src/`: `app.js` (routes, static), `auth.js` (login, signed httpOnly cookie, `/me`), `content-admin.js` (schemas + PUT), `media-admin.js` (image upload), `env.js` (startup validation).
- Admin editors share `useContentEditor` (load, dirty tracking, trimmed save, field errors) and `ListSection` (lists with add/reorder/delete confirmation). Validators return `{ field: message }`; keys match the zod paths, so server 400s mark the same fields.
- Unsaved-changes guard: `admin/lib/unsaved.jsx` (`beforeunload` and menu navigation).
- Commands (Docker): `docker compose run --rm server npm run hash-password`, `npx prisma migrate deploy`, `node prisma/seed.js`, `npm run clean-placeholders`; tests: `server` → `npm test`, `frontend` → `npm test`.
- Deploy: push to `main` builds the frontend and rsyncs it; the API deploys only when the repo variable `DEPLOY_API` is `true`. Details in `DEPLOY.md`.

## Frontend Structure

Tests live in a `__tests__/` folder next to the code they cover (never mixed with components); styles sit next to their component.

```
frontend/src/
  admin/
    AdminApp.jsx, admin.css   entry and styles of the panel
    auth/                     AuthContext, LoginPage, RequireAuth
    layout/                   AdminLayout, SectionPage, sections.js (menu and routes)
    editors/                  one editor per content section (+ gallery/ for the layout editor), __tests__/
    components/               shared form pieces: forms.jsx, FileField, ListSection
    lib/                      adminApi, useContentEditor, validators, unsaved
    __tests__/                cross-cutting admin tests
  components/
    Flower/ Home/ Layout/ shared/   public site components, each with __tests__/
  config/                     fallback content and seed source
  hooks/                      shared hooks
  utils/content, utils/i18n   content context, contact/locale helpers, translations
```

## Key Components

### Layout
- `Header.jsx` - Site header with responsive design and language switcher
- `Menu.jsx` - Navigation menu with slide animation
- `Footer.jsx` - 3-column footer (emails, phones, addresses; lists from the admin)

### Flower Menu
- `FlowerMenu.jsx` - SVG flower-shaped menu with 9 petals
- `FlowerSection.jsx` - Container with desktop flower / mobile card grid
- `Petal.jsx` - Individual petal with hover effects
- `Cards/CardGrid.jsx` - Mobile-friendly card layout alternative

### Home Sections
- `HomePage.jsx` - Assembles all sections vertically with id anchors
- `HomeMission.jsx` / `HomeVision.jsx` - Mission and vision statements
- `HomeGallery.jsx` - Masonry grid gallery with lightbox
- `HomeProjects.jsx` - Projects grid; the download button appears only for projects with an https link
- `HomeTeam.jsx` - Team members in 4x2 grid with pagination
- `HomePartners.jsx` - Horizontal scrollable partner carousel
- `HomeTagsCloud.jsx` - Social media hashtag pills
- `HomeJoinUs.jsx` - CTA with 4 join type buttons

### Shared
- `Section.jsx` - Reusable section wrapper with titleKey translation support
- `LanguageSwitcher.jsx` - UK/EN language toggle
- `HamburgerIcon.jsx` - Animated mobile menu icon
- `ImageFallback.jsx` - Image with fallback handling
