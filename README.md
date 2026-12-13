# Pangeya v2

A complete rebuild of [pangeya.org.ua](https://pangeya.org.ua) - Ukrainian youth organization website.

**Architecture**: React SPA with SVG-based Flower Menu navigation, config-driven content.

**Tech Stack**: React 19, Docker Compose

## Project Structure

```
pangeya-v2/
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── config/         # Content data (single source of truth)
│   │   ├── components/     # React components
│   │   │   ├── Flower/     # Flower menu (SVG + mobile cards)
│   │   │   ├── Home/       # Home page sections
│   │   │   ├── Layout/     # Header, Menu, Footer
│   │   │   └── shared/     # Reusable components
│   │   ├── utils/i18n/     # Translations (UI strings only)
│   │   ├── hooks/          # Custom hooks
│   │   └── assets/         # Images and static assets
│   ├── public/
│   └── Dockerfile
├── docker-compose.yml
└── CLAUDE.md               # AI agent instructions
```

## Development

### Prerequisites

- Docker and Docker Compose

### Getting Started

```bash
docker compose up frontend
```

Access the application at http://localhost:3000.

Сервер, адмінка, змінні середовища і секрети: див. [DEPLOY.md](DEPLOY.md).

### Development Flow

1. Make changes to the frontend code
2. Docker applies changes via hot reload
3. Commit changes when satisfied
