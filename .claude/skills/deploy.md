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
  - `pangeya.org.ua` — WordPress (PHP 8.0-fpm) at `/var/www/pangeya.org.ua`
  - `imagemapping.conf`, `ngo.conf`, `stina.pangeya.conf`, `studio.pangeya.conf`
- **SSL:** Let's Encrypt, certs at `/etc/letsencrypt/live/pangeya.org.ua/`

## V2 Deployment

- **Web root:** `/var/www/pangeya-v2`
- **Nginx config:** `/etc/nginx/sites-available/pangeya-v2.conf`
- **URL:** frontend is built for the site root (`homepage` = `https://pangeya.org.ua`, commit "serve site from root"); API at `/api/`, uploads at `/uploads/`. Verify against the actual nginx config before changing it.
- **FTP user:** `pangeya-v2-deploy` (used by GitHub Actions for deployment)
- **FTP method:** LFTP over SSH/SFTP (uses same SSH key, no separate FTP daemon needed)

## API (Fastify + SQLite) — DEPLOY-2

- **Code:** `/var/www/pangeya-api` (rsync from `server/`, runs under pm2 as `pangeya-api`, port 4000)
- **Data (never deleted by deploys):** `/var/www/pangeya-data/{pangeya.db,uploads,backups}`
- **Env file:** `/home/deploy/pangeya/server.env` (chmod 600)
- **Deploy script:** `server/deploy/remote-deploy.sh` (npm ci only when the lockfile changes, DB backup, `prisma migrate deploy`, pm2 reload, /health check)
- API deploy runs only when the GitHub Actions variable `DEPLOY_API` is `true`
- **Nginx:** `server/deploy/nginx/pangeya-api.conf` (`^~ /api/` proxy to 127.0.0.1:4000 with 12m body limit, `^~ /uploads/` alias to data dir), included from `pangeya-v2.conf`
- Full setup steps: `DEPLOY.md`

## CI/CD

- **Workflow:** `.github/workflows/deploy.yml`
- **Trigger:** Push to `main`
- **Steps:** server tests, build CRA app, (if `DEPLOY_API`) rsync API + run `remote-deploy.sh`, rsync `frontend/build/` to `/var/www/pangeya-v2/`
- **Secret needed:** `DEPLOY_SSH_KEY` — contents of `~/.ssh/pangeya_deploy` (private key)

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
cd frontend && npm run build && rsync -avz --delete build/ pangeya:/var/www/pangeya-v2/
```

## Safety Rules

1. NEVER modify existing nginx configs or web roots for other sites
2. ALWAYS run `nginx -t` before reloading
3. ALWAYS ask user permission before reloading nginx
4. Keep the WordPress site at `/var/www/pangeya.org.ua` untouched
