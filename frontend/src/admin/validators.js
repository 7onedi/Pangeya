// Дзеркалять правила сервера (server/src/content-admin.js), але суворіше для посилань:
// в адмінці приймаємо лише http(s), без mailto і відносних шляхів.
const MAX_LINK = 2000;
const MAX_EMAIL = 200;

export const isWebUrl = (value) => {
  if (typeof value !== 'string' || !value || value.length > MAX_LINK) return false;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export const isEmail = (value) =>
  typeof value === 'string' && value.length <= MAX_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
