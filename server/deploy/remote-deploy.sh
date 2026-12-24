#!/usr/bin/env bash
# Виконується на VPS користувачем deploy після того, як CI залив код API (rsync).
# Кроки: перевірки -> залежності (лише якщо змінився package-lock) -> бекап БД -> міграції -> pm2 -> перевірка /health.
# Змінні: APP_DIR, ENV_FILE, BACKUP_DIR, HEALTH_URL (є значення за замовчуванням).
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/pangeya-api}"
ENV_FILE="${ENV_FILE:-$HOME/pangeya/server.env}"
BACKUP_DIR="${BACKUP_DIR:-/var/www/pangeya-data/backups}"
KEEP_BACKUPS=5
export ENV_FILE # ecosystem.config.cjs бере шлях звідси

log() { echo "==> $*"; }
fail() { echo "ПОМИЛКА: $*" >&2; exit 1; }

command -v node >/dev/null 2>&1 || fail "node не знайдено в PATH для неінтерактивного ssh"
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 20 || (a === 20 && b >= 6) ? 0 : 1)' \
  || fail "потрібен Node 20.6 або новіший, зараз $(node -v)"
command -v pm2 >/dev/null 2>&1 || fail "pm2 не знайдено в PATH для неінтерактивного ssh (встановлення і PATH описані в DEPLOY.md)"
[ -f "$ENV_FILE" ] || fail "немає файлу змінних $ENV_FILE (див. DEPLOY.md, підготовка VPS)"
[ -d "$APP_DIR" ] || fail "немає папки $APP_DIR"

cd "$APP_DIR"

# Змінні потрібні prisma CLI (DATABASE_URL). Значення в одинарних лапках оболонка читає буквально.
set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a
: "${DATABASE_URL:?DATABASE_URL не задано в $ENV_FILE}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:${PORT:-4000}/health}"

if ! cmp -s package-lock.json .installed-lock 2>/dev/null; then
  log "Залежності змінились: npm ci"
  nice -n 10 npm ci --omit=dev --no-audit --no-fund
  cp package-lock.json .installed-lock
else
  log "Залежності без змін, npm ci пропущено"
fi

log "prisma generate"
./node_modules/.bin/prisma generate

# Копія БД перед міграціями (лише для SQLite з абсолютним шляхом)
if [[ "$DATABASE_URL" == file:/* ]]; then
  DB_FILE="${DATABASE_URL#file:}"
  DB_FILE="${DB_FILE%%\?*}"
  if [ -f "$DB_FILE" ]; then
    mkdir -p "$BACKUP_DIR"
    dest="$BACKUP_DIR/pre-deploy-$(date +%Y%m%d-%H%M%S).db"
    log "Бекап БД: $dest"
    if command -v sqlite3 >/dev/null 2>&1; then
      sqlite3 "$DB_FILE" ".backup '$dest'"
    else
      cp -p "$DB_FILE" "$dest"
    fi
    find "$BACKUP_DIR" -maxdepth 1 -name 'pre-deploy-*.db' -printf '%T@ %p\n' \
      | sort -rn | tail -n +$((KEEP_BACKUPS + 1)) | cut -d' ' -f2- | xargs -r rm -f --
  fi
fi

log "prisma migrate deploy"
./node_modules/.bin/prisma migrate deploy

log "pm2: запуск/перезапуск"
pm2 startOrReload "$APP_DIR/ecosystem.config.cjs"
pm2 save >/dev/null

log "Очікування $HEALTH_URL"
for _ in $(seq 1 30); do
  if node -e 'fetch(process.argv[1]).then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))' "$HEALTH_URL"; then
    log "API працює"
    keys=$(node -e 'fetch(process.argv[1]).then((r) => r.json()).then((j) => console.log(j.contentKeys ?? "?")).catch(() => console.log("?"))' "$HEALTH_URL")
    if [ "$keys" = "0" ]; then
      echo "УВАГА: база порожня (0 розділів контенту), сайт показує вбудований контент. Запусти сід: DEPLOY.md, розділ про сід." >&2
    else
      log "Розділів контенту в БД: $keys"
    fi
    exit 0
  fi
  sleep 1
done

pm2 logs pangeya-api --lines 40 --nostream || true
fail "API не відповів на $HEALTH_URL за 30 секунд"
