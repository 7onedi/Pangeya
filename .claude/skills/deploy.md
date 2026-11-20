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
- **URL:** `pangeya.org.ua/v2/` (subpath of existing site)
- **FTP user:** `pangeya-v2-deploy` (used by GitHub Actions for deployment)
- **FTP method:** LFTP over SSH/SFTP (uses same SSH key, no separate FTP daemon needed)

## CI/CD

- **Workflow:** `.github/workflows/deploy.yml`
- **Trigger:** Push to `main`
- **Steps:** Build CRA app, SFTP upload `frontend/build/` contents to `/var/www/pangeya-v2/`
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
