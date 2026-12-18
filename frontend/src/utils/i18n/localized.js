// Текст з адмінки може бути рядком (старі записи) або { uk, en }. Повертає текст поточної мовою,
// а якщо переклад порожній, українською (потім англійською).
export const localized = (value, language) =>
  typeof value === 'string' ? value : value?.[language] || value?.uk || value?.en || '';

// Приводить до { uk, en } для форм: рядок стає українським текстом
export const toBilingual = (value) =>
  typeof value === 'string' ? { uk: value, en: '' } : { uk: value?.uk ?? '', en: value?.en ?? '' };
