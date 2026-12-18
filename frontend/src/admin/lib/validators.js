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

// Відносний шлях на цьому ж сайті (наприклад, старе /downloads/x.pdf). Нові значення краще давати як https-посилання.
export const isSitePath = (value) => typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && value.length <= MAX_LINK;

// Номер для WhatsApp: цифри, пробіли, дужки, дефіс, + на початку; від 7 до 15 цифр (як на сервері)
export const isPhone = (value) =>
  typeof value === 'string' && value.length <= 30 && /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
