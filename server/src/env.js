// Перевірка налаштувань при старті: краще впасти одразу з зрозумілим текстом,
// ніж отримати 500 на логіні або втратити завантажені файли після деплою.
const BCRYPT = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export function validateEnv(env = process.env) {
  const errors = [];
  const warnings = [];
  const production = env.NODE_ENV === 'production';

  const secret = env.COOKIE_SECRET || '';
  if (!secret) {
    errors.push('COOKIE_SECRET is not set (generate: npm run hash-password)');
  } else if (secret.length < 32) {
    (production ? errors : warnings).push('COOKIE_SECRET should be at least 32 characters');
  }

  if (!env.ADMIN_PASSWORD_HASH) {
    errors.push("ADMIN_PASSWORD_HASH is not set (generate: npm run hash-password -- 'your password')");
  } else if (!BCRYPT.test(env.ADMIN_PASSWORD_HASH)) {
    errors.push(
      "ADMIN_PASSWORD_HASH is not a valid bcrypt hash. In .env wrap it in single quotes: ADMIN_PASSWORD_HASH='$2b$12$…' (unquoted $ is expanded and breaks the hash)"
    );
  }

  if (!env.DATABASE_URL) {
    errors.push('DATABASE_URL is not set (e.g. file:/var/www/pangeya-data/pangeya.db)');
  } else if (production && /^file:(?!\/)/.test(env.DATABASE_URL)) {
    // Відносний шлях Prisma рахує від папки schema.prisma: після деплою це нова порожня БД всередині коду, яку rsync --delete стирає
    errors.push('DATABASE_URL must be an absolute path in production (file:/var/www/pangeya-data/pangeya.db), a relative one creates a new empty database inside the deployed code');
  }

  if (production && !env.UPLOADS_DIR) {
    errors.push('UPLOADS_DIR must be set in production, outside the deployed code directory (a deploy would delete uploaded photos)');
  }

  if (/^\d+$/.test(env.TRUST_PROXY || '')) {
    errors.push('TRUST_PROXY must not be a number (Fastify 5 ignores hop counts and would keep every visitor at 127.0.0.1). Use "loopback" for nginx on the same host');
  } else if (production && !env.TRUST_PROXY) {
    warnings.push('TRUST_PROXY is not set: behind nginx every visitor looks like 127.0.0.1, so the login rate limit is shared by everyone (set TRUST_PROXY=loopback)');
  }

  return { errors, warnings };
}
