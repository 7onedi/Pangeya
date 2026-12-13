# Налаштування, секрети і деплой

## Змінні сервера

Файл `server/.env` (з шаблону `server/.env.example`, у git не потрапляє).

| Змінна | Обов'язкова | Опис |
|---|---|---|
| `COOKIE_SECRET` | так | Підпис cookie сесії, мінімум 32 символи (у production менше не запуститься) |
| `ADMIN_PASSWORD_HASH` | так | bcrypt-хеш пароля адміна. **У одинарних лапках**, інакше `$` розкриється і хеш зламається |
| `DATABASE_URL` | так | SQLite, наприклад `file:/var/lib/pangeya/pangeya.db` (у Docker dev задано в `docker-compose.yml`) |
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
```

Після зміни залежностей у `server/package.json` ще й `--renew-anon-volumes`, інакше контейнер бачить старий `node_modules`.

## Зміна пароля адміна

Запусти `npm run hash-password` ще раз, заміни обидва рядки в `.env` (новий `COOKIE_SECRET` розлогінить усі активні сесії) і перезапусти сервер.

## Продакшн (VPS)

Рекомендовані місця (поза папкою з кодом, щоб деплой нічого не затирав):

- файл змінних: `/etc/pangeya/server.env`, власник `deploy`, права `600`
- база: `/var/lib/pangeya/pangeya.db`
- фото: `/var/lib/pangeya/uploads` (Nginx віддає як `/uploads/`)

Запуск через pm2/systemd і Nginx описані в картках DEPLOY-2 і DEPLOY-3.

## Секрети GitHub Actions

| Секрет | Для чого |
|---|---|
| `DEPLOY_SSH_KEY` | Приватний ключ користувача `deploy` на VPS (rsync фронтенду) |

## Правила

- `.env` ніколи не комітимо. Якщо секрет потрапив у git або в чат, вважай його скомпрометованим: згенеруй новий і замін.
- Хеш пароля і `COOKIE_SECRET` не пересилаємо в месенджерах. Пароль адміна передаємо замовнику окремо від посилання на адмінку.
