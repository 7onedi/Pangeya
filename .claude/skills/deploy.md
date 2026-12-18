---
name: deploy
description: Deploy Pangeya v2 to production VPS or manage deployment infrastructure
---

# Deployment Skill — Pangeya v2

## Server Access

- **SSH alias:** `ssh pangeya` (configured in `~/.ssh/config`)
- **Host:** `pangeya.org.ua`
- **User:** `deploy`
- **Key:** `~/.ssh/pangeya_deploy`
- **OS:** Debian/Ubuntu with systemd

## Permissions

The `deploy` user has:
- Passwordless sudo for: `nginx`, `systemctl reload/restart/status nginx`, symlink management in `/etc/nginx/`
- Member of `www-data` group (write access to web roots)

## Web Server

- **Nginx** serving multiple sites from `/var/www/`
- **Existing sites (DO NOT TOUCH):**
  - `pangeya.org.ua` — WordPress (PHP 8.3-fpm) at `/var/www/pangeya.org.ua`, config `/etc/nginx/sites-enabled/pangeya.org.ua.conf`
  - `imagemapping.conf`, `ngo.conf`, `stina.pangeya.conf` (:3001), `studio.pangeya.conf` (:3000); their files live in `/usr/share/nginx/*`
  - `/var/www/pangeya-v2` — OLD build (made for `/v2/`), served at `pangeya.org.ua/v2/` by an `alias` in `pangeya.org.ua.conf`. **CI must never write there.**
  - `/var/www/pangeya.org.ua.tar.bz2` — backup of the old site, keep
- **SSL:** Let's Encrypt, certs at `/etc/letsencrypt/live/pangeya.org.ua/`

## V2 Deployment

- **Web root (new build):** `/var/www/pangeya-site` (owner `deploy:www-data`)
- **Nginx:** a NEW file per purpose (`pangeya-preview.conf` on 127.0.0.1:8081, optional subdomain from `pangeya-site.conf.example`); never edit other sites' configs
- **URL layout:** frontend is built for the site root (`homepage` = `https://pangeya.org.ua`); API at `/api/`, uploads at `/uploads/`. Switching the main domain from WordPress is a separate, deliberate step (see `DEPLOY.md`).

## API (Fastify + SQLite) — DEPLOY-2

- **Code:** `/var/www/pangeya-api` (rsync from `server/`, runs under pm2 as `pangeya-api`, port 4000)
- **Data (never deleted by deploys):** `/var/www/pangeya-data/{pangeya.db,uploads,backups}`
- **Env file:** `/home/deploy/pangeya/server.env` (chmod 600)
- **Deploy script:** `server/deploy/remote-deploy.sh` (npm ci only when the lockfile changes, DB backup, `prisma migrate deploy`, pm2 reload, /health check)
- API deploy runs only when the GitHub Actions variable `DEPLOY_API` is `true`
- **Nginx:** `server/deploy/nginx/pangeya-api.conf` (`^~ /api/` proxy to 127.0.0.1:4000 with 12m body limit, `^~ /uploads/` alias to data dir), symlinked into `/etc/nginx/snippets/` and included by the new site's server block
- Full setup steps: `DEPLOY.md`

## CI/CD

- **Workflow:** `.github/workflows/deploy.yml`
- **Trigger:** Push to `main`
- **Steps:** server tests, build CRA app, (if `DEPLOY_API`) rsync API + run `remote-deploy.sh`, rsync `frontend/build/` to `/var/www/pangeya-site/`; the `Check deploy paths` step refuses any other target
- **Secret needed:** `DEPLOY_SSH_KEY` — private key whose public part is in `/home/deploy/.ssh/authorized_keys` (see `DEPLOY.md`)

## Common Commands

```bash
# SSH into server
ssh pangeya

# Check nginx status
ssh pangeya 'sudo /bin/systemctl status nginx'

# Test nginx config
ssh pangeya 'sudo /usr/sbin/nginx -t'

# Reload nginx after config changes
ssh pangeya 'sudo /bin/systemctl reload nginx'

# Manual deploy (from project root)
cd frontend && npm run build && rsync -avz --delete build/ pangeya:/var/www/pangeya-site/
```

## Safety Rules

1. NEVER modify existing nginx configs or web roots for other sites
2. ALWAYS run `nginx -t` before reloading
3. ALWAYS ask user permission before reloading nginx
4. Keep the WordPress site at `/var/www/pangeya.org.ua` untouched
