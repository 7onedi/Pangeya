# Claude AI Agent Instructions

## Project Overview
Pangeya v2 is a React SPA rebuild of [pangeya.org.ua](https://pangeya.org.ua) - Ukrainian youth organization website.

**Key Architecture:**
- React 19 with SVG-based Flower Menu navigation
- Config-driven content via `frontend/src/config/` barrel
- UK/EN internationalization via LanguageContext (UI strings only in translations.js)
- Docker Compose for development environment

**Design Reference:** Figma file `9TouneeIuJTNhtbtQU98Vd`

## Content Architecture

All content data lives in `frontend/src/config/`:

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

`Flower/config.js` is separate — it's visual navigation config with heavy asset imports.

## MCP Configuration
- `.mcp/config.json` - MCP client configuration for Playwright and Figma Context servers
- `.mcp/start-mcp-servers.sh` - Script to start all MCP servers
- `.mcp/README.md` - Detailed documentation for MCP setup

## Key Components

### Layout
- `Header.jsx` - Site header with responsive design and language switcher
- `Menu.jsx` - Navigation menu with slide animation
- `Footer.jsx` - 3-column footer (email, messaging, social links)

### Flower Menu
- `FlowerMenu.jsx` - SVG flower-shaped menu with 9 petals
- `FlowerSection.jsx` - Container with desktop flower / mobile card grid
- `Petal.jsx` - Individual petal with hover effects
- `Cards/CardGrid.jsx` - Mobile-friendly card layout alternative

### Home Sections
- `HomePage.jsx` - Assembles all sections vertically with id anchors
- `HomeMission.jsx` / `HomeVision.jsx` - Mission and vision statements
- `HomeGallery.jsx` - Masonry grid gallery with lightbox
- `HomeProjects.jsx` - Projects grid with download buttons
- `HomeTeam.jsx` - Team members in 4x2 grid with pagination
- `HomePartners.jsx` - Horizontal scrollable partner carousel
- `HomeTagsCloud.jsx` - Social media hashtag pills
- `HomeJoinUs.jsx` - CTA with 4 join type buttons

### Shared
- `Section.jsx` - Reusable section wrapper with titleKey translation support
- `LanguageSwitcher.jsx` - UK/EN language toggle
- `HamburgerIcon.jsx` - Animated mobile menu icon
- `ImageFallback.jsx` - Image with fallback handling
