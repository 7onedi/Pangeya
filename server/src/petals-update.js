// Логіка scripts/update-petals.js без доступу до БД, щоб її можна було перевірити тестами.
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

export const FOLDER = 'petals-cards';
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

// Старі англійські описи пелюсток і їх український переклад
export const UK = {
  'Web-store of craft': 'Інтернет-магазин крафтових виробів',
  'Travel agency': 'Туристична агенція',
  'School of English language': 'Школа англійської мови',
  'Charitable fund for war victims': 'Благодійний фонд для постраждалих від війни',
  'International rural areas project': 'Міжнародний проєкт для сільських територій',
  'Sustainable development platform': 'Платформа сталого розвитку',
  'Youth-oriented organization': 'Молодіжна організація',
  'Media production studio': 'Медіастудія',
  'Social art cafe': 'Соціальне арт-кафе',
};

// Назви, які мають іншу англійську форму (решта латиниці лишається однаковою)
export const TITLE_EN = { 'ЕКО-ЦЕНТР СТІНА': 'ECO CENTER STINA' };

// Назва-рядок стає { uk, en }: українська = стара назва, англійська зі словника або така сама
export const upgradeTitle = (petal) => {
  const title = petal.text?.title;
  if (typeof title !== 'string') return false;
  petal.text.title = { uk: title, en: TITLE_EN[title] ?? title };
  return true;
};

// Опис-рядок стає { uk, en }: англійський лишається, український береться зі словника (або копія англійського)
export const upgradeDescription = (petal) => {
  const desc = petal.text?.description;
  if (typeof desc !== 'string') return false;
  petal.text.description = { uk: UK[desc] ?? desc, en: desc };
  return true;
};

// Файли карток: назва без розширення (нижній регістр) -> шлях
export const listCardFiles = (dir) => {
  if (!existsSync(dir)) return new Map();
  const files = readdirSync(dir).filter((f) => IMAGE_EXT.has(extname(f).toLowerCase()));
  return new Map(files.map((f) => [basename(f, extname(f)).toLowerCase(), join(dir, f)]));
};

// Назва файлу картки = назва файлу фону пелюстки (craft.png -> craft.jpg, craft.webp ...)
export const cardStem = (petal) => {
  const src = petal.backgroundImage?.src ?? '';
  return basename(src, extname(src)).toLowerCase();
};

// Кладе картку в uploads як WebP (так само, як при завантаженні в адмінці) і повертає { path, w, h, size }
export const storeCard = async (source, stem, uploadsDir) => {
  const rel = `${FOLDER}/${stem}.webp`;
  const dest = join(uploadsDir, rel);
  mkdirSync(join(uploadsDir, FOLDER), { recursive: true });
  const info = await sharp(source).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toFile(dest);
  return { path: `/uploads/${rel}`, w: info.width, h: info.height, size: statSync(dest).size };
};
