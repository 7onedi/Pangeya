# Налаштування, секрети і деплой

## Змінні сервера

Файл `server/.env` (з шаблону `server/.env.example`, у git не потрапляє).

| Змінна | Обов'язкова | Опис |
|---|---|---|
| `COOKIE_SECRET` | так | Підпис cookie сесії, мінімум 32 символи (у production менше не запуститься) |
| `ADMIN_PASSWORD_HASH` | так | bcrypt-хеш пароля адміна. **У одинарних лапках**, інакше `$` розкриється і хеш зламається |
| `DATABASE_URL` | так | SQLite, наприклад `file:/var/www/pangeya-data/pangeya.db` (у Docker dev задано в `docker-compose.yml`). У production шлях лише абсолютний, інакше сервер не стартує |
| `NODE_ENV` | у production | `production` вмикає `secure` для cookie і суворіші перевірки |
| `UPLOADS_DIR` | у production | Папка із завантаженими фото **поза папкою коду**, інакше деплой її видалить |
| `PORT` | ні | Порт API, за замовчуванням 4000 |

Сервер перевіряє це при старті й, якщо щось не так, виходить із зрозумілим повідомленням.

## Перший запуск (Docker, локально)

```bash
cp server/.env.example server/.env
docker compose run --rm server npm run hash-password   # попросить пароль (мінімум 8 символів)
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

**Звичайний спосіб:** в адмінці розділ «Пароль» (поточний пароль, новий, повтор; мінімум 8 символів, максимум 72 байти). Новий хеш зберігається в БД (таблиця `Setting`) і з того моменту **перекриває** `ADMIN_PASSWORD_HASH` з `.env`; усі інші відкриті сесії завершуються. Після оновлення коду треба застосувати міграцію (`prisma migrate deploy`, деплой робить це сам).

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
| Фронтенд (статика, перезаписується кожним деплоєм) | `/var/www/pangeya-site` |
| Код API (перезаписується кожним деплоєм) | `/var/www/pangeya-api` |
| База SQLite | `/var/www/pangeya-data/pangeya.db` |
| Завантажені фото | `/var/www/pangeya-data/uploads` |
| Копії БД перед міграціями (останні 5) | `/var/www/pangeya-data/backups` |
| Файл змінних | `/home/deploy/pangeya/server.env` (права `600`) |

### Що вже є на сервері (його не чіпаємо)

- `/var/www/pangeya.org.ua`: живий WordPress (PHP 8.3-fpm), конфіг `/etc/nginx/sites-enabled/pangeya.org.ua.conf`.
- `/var/www/pangeya-v2`: **стара збірка**, яку цей конфіг віддає на `pangeya.org.ua/v2/` (блок `Pangeya v2 React SPA`). Вона зібрана для шляху `/v2/`, нова збірка для кореня, тому **CI в цю папку не пише** (це перевіряє крок «Check deploy paths»).
- `/var/www/pangeya.org.ua.tar.bz2`: архів старого сайту, не видаляти.
- `studio` (Next.js, порт 3000), `stina` (порт 3001), `ngo`, `imagemapping` лежать у `/usr/share/nginx/*`. Порти 3000 і 3001 зайняті, API живе на 4000.

Нове розгортається в окремі папки `pangeya-site`, `pangeya-api`, `pangeya-data`.

### Підготовка VPS (один раз)

Команди з `sudo` виконує адміністративний користувач (`ub-user`), не `deploy`.

**0. Розвідка (лише читання).** Перевір, чи Node/pm2 уже десь стоять і як працюють studio та stina, щоб не дублювати:

```bash
node -v; command -v pm2
ps -eo user,args | grep -E "node|next|npm|pm2" | grep -v grep
systemctl list-units --type=service --no-pager | grep -iE "node|next|pm2|studio|stina"
docker ps 2>/dev/null | head
sudo -u deploy bash -lc 'command -v node pm2' ; lsb_release -ds; openssl version; swapon --show; ss -ltn | grep -E ':(3000|3001|4000|8081)\b'
```

**1. Node 22 LTS і pm2** (потрібен Node 20.6 або новіший; на сервері Node для ub-user не було). Якщо крок 0 показав, що Node уже працює під іншим користувачем чи в Docker, це не заважає: нижче системна установка окремо:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2
node -v && pm2 -v
```

**2. Папки:**

```bash
sudo mkdir -p /var/www/pangeya-site /var/www/pangeya-api /var/www/pangeya-data/uploads /var/www/pangeya-data/backups
sudo chown -R deploy:www-data /var/www/pangeya-site /var/www/pangeya-api /var/www/pangeya-data
sudo chmod -R g+rwX,o+rX /var/www/pangeya-site /var/www/pangeya-api /var/www/pangeya-data
```

**3. Файл змінних від імені `deploy`.** `COOKIE_SECRET` і `ADMIN_PASSWORD_HASH` згенеруй локально (`docker compose run --rm server npm run hash-password`), потім на сервері:

```bash
sudo -u deploy mkdir -p /home/deploy/pangeya
sudo -u deploy nano /home/deploy/pangeya/server.env
sudo chmod 600 /home/deploy/pangeya/server.env
```

Вміст (хеш в одинарних лапках):

```
NODE_ENV=production
PORT=4000
DATABASE_URL=file:/var/www/pangeya-data/pangeya.db
UPLOADS_DIR=/var/www/pangeya-data/uploads
COOKIE_SECRET=...
ADMIN_PASSWORD_HASH='...'
```

**4. Ключ для GitHub Actions** (в репозиторії-копії секрет `DEPLOY_SSH_KEY` не створюється сам). На своєму комп'ютері:

```bash
ssh-keygen -t ed25519 -N "" -C "github-actions pangeya" -f ~/.ssh/pangeya_ci
cat ~/.ssh/pangeya_ci.pub | ssh ub-user@<сервер> 'sudo tee -a /home/deploy/.ssh/authorized_keys >/dev/null'
gh secret set DEPLOY_SSH_KEY --repo 7onedi/Pangeya < ~/.ssh/pangeya_ci
```

Існуючі ключі в `authorized_keys` не видаляються. Робити це **лише після** злиття цього патча в `main`, коли `FRONTEND_DIR` уже вказує на `pangeya-site`.

**5. Автозапуск pm2 після перезавантаження сервера** (один раз; pm2 надрукує або виконає команду для systemd):

```bash
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u deploy --hp /home/deploy
```

**6. Увімкнути деплой API:**

```bash
gh variable set DEPLOY_API --body true --repo 7onedi/Pangeya
```

Потім GitHub → Actions → останній запуск «Deploy to VPS» → Re-run (або новий пуш у `main`). Перевірка на сервері:

```bash
curl -s http://127.0.0.1:4000/health      # {"status":"ok"}
sudo -u deploy pm2 status                 # pangeya-api: online
ls /var/www/pangeya-site | head           # index.html і static/
```

**7. Наповнення БД поточним контентом (один раз).** Seed копіює картинки з коду сайту, тому клонуємо репозиторій у тимчасову папку:

```bash
sudo -u deploy bash -c '
  cd /var/www/pangeya-api
  set -a; . /home/deploy/pangeya/server.env; set +a
  git clone --depth 1 https://github.com/7onedi/Pangeya.git /tmp/pangeya-seed
  SEED_IMAGES_DIR=/tmp/pangeya-seed/frontend/src/assets/images \
  SEED_ASSETS_DIR=/tmp/pangeya-seed/frontend/src/assets \
  node prisma/seed.js
  rm -rf /tmp/pangeya-seed'
```

Без `--force` seed нічого не перезаписує, тому повторний запуск безпечний.

**7а. Опис пелюсток двома мовами і окремі зображення мобільних карток.** Для БД, наповненої раніше, один раз виконай `update-petals`: він перетворює назву й опис пелюстки з рядка на `{ uk, en }` (англійський опис лишається, український береться зі словника; назва лишається однаковою, окрім «ЕКО-ЦЕНТР СТІНА»: ECO CENTER STINA, потім правиться в адмінці) і, якщо є файли, додає зображення мобільних карток. Нові БД, засіяні з `seed-data.json`, уже мають обидві мови.

Зображення карток кладуть у `frontend/src/assets/petals/cards/`, назва файлу така сама, як у фону пелюстки з `assets/petals/bg` (`craft`, `tour`, `maryland`, `yf`, `iamgemapping`, `stina`, `ngo`, `studio`, `sesu`), розширення png, jpg або webp. Скрипт стискає їх у WebP, копіює в `uploads/petals-cards`, записує в БД і ставить `cardImage` пелюстці. Без файлу картка лишається зі старим фоном; вже задані `cardImage` не чіпає (`--force` замінює). Те саме можна зробити в адмінці: поле «Зображення мобільної картки».

```bash
# локально (Docker): папка frontend/src/assets підключена в контейнер як /seed-assets
docker compose run --rm server node scripts/update-petals.js

# VPS: файли карток уже в репозиторії
cd /var/www/pangeya-api
set -a; . ~/pangeya/server.env; set +a
git clone --depth 1 https://github.com/7onedi/Pangeya.git /tmp/pangeya-seed
PETAL_CARDS_DIR=/tmp/pangeya-seed/frontend/src/assets/petals/cards node scripts/update-petals.js
rm -rf /tmp/pangeya-seed
```

Повторний запуск безпечний.

### Nginx

Нова збірка зібрана для кореня сайту (`homepage` у `frontend/package.json`), тому звертається до `/api/...` і `/uploads/...` від кореня домену. Правила лежать у `server/deploy/nginx/pangeya-api.conf` (на сервері після деплою: `/var/www/pangeya-api/deploy/nginx/`):

- `/api/` проксіюється на `127.0.0.1:4000`, ліміт тіла 12 МБ (стандартний 1 МБ відсікає фото);
- `/uploads/` віддається nginx напряму з `/var/www/pangeya-data/uploads/`.

Обидва з `^~`, щоб загальні правила сайту (кеш статики, PHP) їх не перехоплювали.

**Правила безпеки:** чужі конфіги (`pangeya.org.ua.conf`, studio, stina, ngo, imagemapping) не редагуємо. Усе нове в окремих файлах. Спершу `sudo nginx -t`, і лише якщо тест успішний, `sudo systemctl reload nginx`.

**Крок A. Закрите прев'ю через SSH-тунель** (безпечно, нічого не видно ззовні):

```bash
ss -ltn | grep 8081 || echo "порт 8081 вільний"
sudo ln -s /var/www/pangeya-api/deploy/nginx/pangeya-api.conf /etc/nginx/snippets/pangeya-api.conf
sudo ln -s /var/www/pangeya-api/deploy/nginx/pangeya-preview.conf /etc/nginx/sites-enabled/pangeya-preview.conf
sudo nginx -t && sudo systemctl reload nginx
```

З комп'ютера: `ssh -L 8081:127.0.0.1:8081 ub-user@<сервер>`, і в браузері `http://localhost:8081` (сайт) та `http://localhost:8081/admin`. Cookie входу має прапорець Secure, але Chrome і Firefox приймають його на `localhost`. Перевір: контент, вхід в адмінку, заміна фото, UK/EN, мобільний вигляд.

```bash
curl -s http://127.0.0.1:8081/api/content | head -c 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/api/admin/me     # 401 без входу
```

**Крок Б. Окрема адреса для замовника** (за потреби): шаблон `server/deploy/nginx/pangeya-site.conf.example` для піддомену на кшталт `new.pangeya.org.ua` (потрібні DNS-запис і `certbot`, як на інших сайтах). Інструкція в коментарях файлу.

**Крок В. Перемикання основного домену (пізніше, окремо).** Зараз `pangeya.org.ua` віддає WordPress, і заміна кореня на нову збірку прибирає його сторінки. До цього потрібно вирішити: що робити з вмістом WordPress (`/wp-content`, окремі записи, посилання з пошуку, редіректи) і чи лишати `/v2/`. Перемикання це зміна `root` і додавання `include snippets/pangeya-api.conf;` у `pangeya.org.ua.conf` з обов'язковою копією `.bak` перед правкою. Робити лише після кроку А.

**Відкат прев'ю:** `sudo rm /etc/nginx/sites-enabled/pangeya-preview.conf && sudo nginx -t && sudo systemctl reload nginx`.

Якщо перед nginx стоїть Cloudflare або інший проксі, справжній IP відвідувача прийде в іншому заголовку, і конфіг доведеться доповнити.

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
sudo -u deploy bash -c 'cd /var/www/pangeya-api && set -a && . /home/deploy/pangeya/server.env && set +a && npm run clean-placeholders'
```

Справжні відео й презентації додаються в адмінці (галерея, проєкти). Без посилання на презентацію кнопки «Завантажити» на сайті немає.

## Секрети GitHub Actions

| Секрет | Для чого |
|---|---|
| `DEPLOY_SSH_KEY` | Приватний ключ для користувача `deploy` на VPS (rsync і запуск скрипта деплою); створюється на кроці 4 підготовки VPS |

Змінна (вкладка Variables, не Secrets): `DEPLOY_API` = `true` вмикає деплой API.

## Правила

- `.env` ніколи не комітимо. Якщо секрет потрапив у git або в чат, вважай його скомпрометованим: згенеруй новий і замін.
- Хеш пароля і `COOKIE_SECRET` не пересилаємо в месенджерах. Пароль адміна передаємо замовнику окремо від посилання на адмінку.
