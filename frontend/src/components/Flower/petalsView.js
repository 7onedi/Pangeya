import { localized } from '../../utils/i18n/localized';

// Опис пелюстки в БД: рядок (старі записи) або { uk, en }. Колесо і картки отримують готовий рядок поточною мовою.
export const localizePetals = (items, language) =>
  items.map((p) => ({ ...p, text: { ...p.text, description: localized(p.text?.description, language) } }));

// Мобільні картки: окреме зображення cardImage, а якщо його немає, той самий фон, що й у пелюстки
export const cardItems = (items) =>
  items.map((p) =>
    p.cardImage?.src ? { ...p, backgroundImage: { ...p.backgroundImage, src: p.cardImage.src, offsetX: 0, offsetY: 0 } } : p
  );
