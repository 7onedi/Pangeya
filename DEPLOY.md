# Налаштування, секрети і деплой

## Змінні сервера

Файл `server/.env` (з шаблону `server/.env.example`, у git не потрапляє).

| Змінна | Обов'язкова | Опис |
|---|---|---|
| `COOKIE_SECRET` | так | Підпис cookie сесії, мінімум 32 символи (у production менше не запуститься) |
| `ADMIN_PASSWORD_HASH` | так | bcrypt-хеш пароля адміна. **У одинарних лапках**, інакше `$` розкриється і хеш зламається |
| `DATABASE_URL` | так | SQLite, наприклад `file:/var/www/pangeya-data/pangeya.db` (у Docker dev задано в `docker-compose.yml`) |
| `NODE_ENV` | у production | `production` вмикає `secure` для cookie і суворіші перевірки |
| `UPLOADS_DIR` | у production | Папка із завантаженими фото **поза папкою коду**, інакше деплой її видалить |
| `PORT` | ні | Порт API, за замовчуванням 4000 |

Сервер перевіряє це при старті й, якщо щось не так, виходить із зрозумілим повідомленням.

## Перший запуск (Docker, локально)

```bash
cp server/.env.example server/.env
docker compose run --rm server npm run hash-password   # попросить пароль (мінімум 12 символів)
```

Скопіюй два виведені рядки (`COOKIE_SECRET=…` і `ADMIN_PASSWORD_HASH='…'`) у `server/.env`, потім:

```bash
docker compose up -d --build server
docker compose run --rm server npx prisma migrate deploy   # створити таблиці
docker compose run --rm server node prisma/seed.js          # наповнити поточним контентом
```

Seed нічого не перезаписує; `--force` перезаписує, тож не вживай його на БД з реальними правками.

Після зміни залежностей у `server/package.json` ще й `--renew-anon-volumes`, інакше контейнер бачить старий `node_modules`.

## Зміна пароля адміна

**Звичайний спосіб:** в адмінці розділ «Пароль» (поточний пароль, новий, повтор; мінімум 12 символів, максимум 72 байти). Новий хеш зберігається в БД (таблиця `Setting`) і з того моменту **перекриває** `ADMIN_PASSWORD_HASH` з `.env`; усі інші відкриті сесії завершуються. Після оновлення коду треба застосувати міграцію (`prisma migrate deploy`, деплой робить це сам).

**Якщо пароль забули:** `ADMIN_PASSWORD_HASH` у `.env` працює лише доти, доки пароль не змінювали в адмінці. Скинь збережений пароль і поверни той, що в `.env`:

```bash
sqlite3 /var/www/pangeya-data/pangeya.db "DELETE FROM Setting WHERE key='adminPasswordHash';"
pm2 restart pangeya-api
```

Або заміни пароль в `.env`: `npm run hash-password`, обидва рядки в `.env` (новий `COOKIE_SECRET` розлогінить усі сесії), прибери запис із `Setting` як вище і перезапусти сервер.

## Продакшн (VPS)

Як це працює: після пушу в `main` GitHub Actions проганяє тести сервера, збирає фронтенд, заливає код API на VPS (rsync) і запускає на сервері `server/deploy/remote-deploy.sh`. Скрипт ставить залежності (лише якщо змінився `package-lock.json`), робить копію БД, застосовує міграції, перезапускає процес у pm2 і чекає відповіді `/health`. Якщо API не піднявся, деплой падає з червоним статусом і хвостом логу, а сайт тим часом працює зі вбудованого контенту.

Де що лежить на сервері (користувач `deploy` не має загального sudo, тому все в `/var/www` і в його домашній папці):

| Що | Шлях |
|---|---|
| Код API (перезаписується кожним деплоєм) | `/var/www/pangeya-api` |
| База SQLite | `/var/www/pangeya-data/pangeya.db` |
| Завантажені фото | `/var/www/pangeya-data/uploads` |
| Копії БД перед міграціями (останні 5) | `/var/www/pangeya-data/backups` |
| Файл змінних | `/home/deploy/pangeya/server.env` (права `600`) |

### Підготовка VPS (один раз)

**1. Від користувача з sudo (не `deploy`):**

```bash
sudo mkdir -p /var/www/pangeya-api /var/www/pangeya-data/uploads /var/www/pangeya-data/backups
sudo chown -R deploy:www-data /var/www/pangeya-api /var/www/pangeya-data
sudo chmod -R g+rwX,o+rX /var/www/pangeya-api /var/www/pangeya-data
ss -ltn | grep ':4000' || echo "порт 4000 вільний"   # якщо зайнятий, візьми інший і вкажи PORT
```

**2. Node і pm2 мають бути видимі неінтерактивному ssh.** З власного комп'ютера:

```bash
ssh deploy@pangeya.org.ua 'node -v && pm2 -v'
```

Потрібен Node 20.6 або новіший. Якщо pm2 немає: `sudo npm install -g pm2`. Якщо Node стоїть через nvm, неінтерактивний ssh його не бачить, тоді потрібна системна установка (наприклад, NodeSource).

**3. Файл змінних від користувача `deploy`.** Пароль і секрет генеруються локально (`docker compose run --rm server npm run hash-password`), потім:

```bash
mkdir -p ~/pangeya
nano ~/pangeya/server.env
chmod 600 ~/pangeya/server.env
```

Вміст (значення `COOKIE_SECRET` і `ADMIN_PASSWORD_HASH` з виводу скрипта, хеш в одинарних лапках):

```
NODE_ENV=production
PORT=4000
DATABASE_URL=file:/var/www/pangeya-data/pangeya.db
UPLOADS_DIR=/var/www/pangeya-data/uploads
COOKIE_SECRET=...
ADMIN_PASSWORD_HASH='...'
```

**4. Автозапуск pm2 після перезавантаження сервера** (від користувача з sudo, команду, яку надрукує pm2, виконати як є):

```bash
pm2 startup systemd -u deploy --hp /home/deploy
```

**5. Увімкнути деплой API:** GitHub → репозиторій → Settings → Secrets and variables → Actions → вкладка **Variables** → New repository variable: `DEPLOY_API` = `true`. До цього CI, як і раніше, лише збирає й викладає статику.

**6. Перший деплой** запускається пушем у `main` (або Re-run останнього workflow). Перевірка на сервері:

```bash
curl -s http://127.0.0.1:4000/health      # {"status":"ok"}
pm2 status                                # pangeya-api: online
```

**7. Наповнення БД поточним контентом (один раз).** Скрипт seed копіює картинки з коду сайту, тому клонуємо репозиторій у тимчасову папку:

```bash
cd /var/www/pangeya-api
set -a; . ~/pangeya/server.env; set +a
git clone --depth 1 https://github.com/7onedi/Pangeya.git /tmp/pangeya-seed
SEED_IMAGES_DIR=/tmp/pangeya-seed/frontend/src/assets/images \
SEED_ASSETS_DIR=/tmp/pangeya-seed/frontend/src/assets \
node prisma/seed.js
rm -rf /tmp/pangeya-seed
```

Без `--force` seed нічого не перезаписує, тому повторний запуск безпечний.

### Nginx

Фронтенд зібраний для кореня сайту (`homepage` у `frontend/package.json`, коміт «serve site from root»), тому він звертається до `/api/...` і `/uploads/...` від кореня домену. Конфіг лежить у репозиторії: `server/deploy/nginx/pangeya-api.conf` (після деплою API він є на сервері в `/var/www/pangeya-api/deploy/nginx/`). Він додає два правила:

- `/api/` проксіюється на `127.0.0.1:4000`, ліміт тіла запиту 12 МБ (потрібен для завантаження фото; стандартний 1 МБ їх відсікає);
- `/uploads/` віддається nginx напряму з `/var/www/pangeya-data/uploads/`.

Обидва правила з `^~`, щоб загальні правила сайту (кеш статики, PHP/WordPress) їх не перехоплювали.

**Підключення (від користувача з sudo, після першого успішного деплою API):**

```bash
# 1. копія поточного конфігу сайту
sudo cp /etc/nginx/sites-available/pangeya-v2.conf /etc/nginx/sites-available/pangeya-v2.conf.bak-$(date +%F)

# 2. посилання на конфіг із репозиторію (оновлюватиметься разом із деплоєм)
sudo ln -s /var/www/pangeya-api/deploy/nginx/pangeya-api.conf /etc/nginx/snippets/pangeya-api.conf

# 3. додай рядок у server { }, який віддає фронтенд (де root /var/www/pangeya-v2)
sudo nano /etc/nginx/sites-available/pangeya-v2.conf
#      include snippets/pangeya-api.conf;

# 4. перевірка синтаксису; перезавантажуй лише якщо тест успішний
sudo nginx -t && sudo systemctl reload nginx
```

Правила безпеки: редагується лише конфіг цього сайту (`pangeya-v2.conf`), чужі конфіги не чіпаємо. Якщо `nginx -t` скаржиться, `reload` не виконуємо.

Якщо сторінка `/admin` після F5 дає 404, у цьому ж `server { }` для `location /` має бути `try_files $uri $uri/ /index.html;` (SPA-перенаправлення).

**Перевірка з комп'ютера:**

```bash
curl -s https://pangeya.org.ua/api/content | head -c 200     # JSON з контентом
curl -sI https://pangeya.org.ua/uploads/team/team1.png       # 200 і Cache-Control (після seed)
curl -s -o /dev/null -w '%{http_code}\n' https://pangeya.org.ua/api/admin/me   # 401 без входу
```

Потім відкрий `https://pangeya.org.ua/admin`, увійди, заміни фото учаснику і перевір, що воно з'явилося на сайті.

**Відкат:** прибрати рядок `include snippets/pangeya-api.conf;`, `sudo nginx -t && sudo systemctl reload nginx` (або повернути `.bak-…`). Сайт повернеться на вбудований контент.

Якщо перед nginx стоїть Cloudflare або інший проксі, справжній IP відвідувача прийде в іншому заголовку, і конфіг доведеться доповнити (скажи, зробимо).

### Якщо щось пішло не так

- Деплой червоний: відкрий крок «Deploy API» у GitHub Actions, там текст помилки і хвіст логу.
- Логи процесу: `pm2 logs pangeya-api --lines 100`.
- Відкотити БД: `pm2 stop pangeya-api`, скопіювати потрібний файл `pre-deploy-*.db` з `/var/www/pangeya-data/backups` на `pangeya.db`, `pm2 start pangeya-api`.
- Вимкнути деплой API, не чіпаючи сайт: змінна `DEPLOY_API` = `false` (або видалити її).
- Якщо змінюєш `ecosystem.config.cjs` (параметри запуску), виконай на сервері `pm2 delete pangeya-api` перед наступним деплоєм, інакше pm2 лишить старі параметри.

## Очищення заглушок у вже наповненій БД (одноразово)

Початковий контент мав заглушки: відео «рікрол» у галереї та посилання `/downloads/*.pdf` у проєктах (файлів немає). Нові БД, засіяні з `seed-data.json`, вже чисті. Для БД, наповненої раніше (локально чи на VPS), один раз виконай скрипт. Він замінює відео-заглушки на фото в тих самих слотах і очищає биті посилання; решту контенту не чіпає, повторний запуск безпечний.

```bash
# локально (Docker)
docker compose run --rm server npm run clean-placeholders -- --dry-run   # лише показати, що зміниться
docker compose run --rm server npm run clean-placeholders

# на VPS (змінні з server.env, зроби бекап БД перед запуском)
cd /var/www/pangeya-api && set -a && . ~/pangeya/server.env && set +a && npm run clean-placeholders
```

Справжні відео й презентації додаються в адмінці (галерея, проєкти). Без посилання на презентацію кнопки «Завантажити» на сайті немає.

## Секрети GitHub Actions

| Секрет | Для чого |
|---|---|
| `DEPLOY_SSH_KEY` | Приватний ключ користувача `deploy` на VPS (rsync і запуск скрипта деплою) |

Змінна (вкладка Variables, не Secrets): `DEPLOY_API` = `true` вмикає деплой API.

## Правила

- `.env` ніколи не комітимо. Якщо секрет потрапив у git або в чат, вважай його скомпрометованим: згенеруй новий і замін.
- Хеш пароля і `COOKIE_SECRET` не пересилаємо в месенджерах. Пароль адміна передаємо замовнику окремо від посилання на адмінку.
