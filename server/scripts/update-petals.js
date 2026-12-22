// Оновлює пелюстки в уже наповненій БД (повторний запуск безпечний):
//   1) назву й опис пелюстки з рядка робить { uk, en }: англійський лишається як був, український підставляється зі словника
//      (опису, якого немає у словнику, українська копія збігається з англійським, потім правиться в адмінці);
//   2) бере зображення для мобільних карток з папки і записує їх у cardImage.
//
//   node scripts/update-petals.js                       картки з PETAL_CARDS_DIR (за замовчуванням /seed-assets/petals/cards)
//   node scripts/update-petals.js --cards ./cards-dir   інша папка
//   node scripts/update-petals.js --force               перезаписати вже задані cardImage
//
// Файл картки називається так само, як файл фону пелюстки (craft.png -> craft.png або craft.jpg, tour.webp тощо),
// див. frontend/src/assets/petals/bg. Якщо файлу для пелюстки немає, її картка лишається зі старим фоном.
import { PrismaClient } from '@prisma/client';
import { resolve } from 'node:path';
import { cardStem, listCardFiles, storeCard, upgradeDescription, upgradeTitle } from '../src/petals-update.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const cardsArg = args.indexOf('--cards');
const CARDS_DIR = resolve(cardsArg >= 0 ? args[cardsArg + 1] : process.env.PETAL_CARDS_DIR || '/seed-assets/petals/cards');
const UPLOADS_DIR = process.env.UPLOADS_DIR || resolve('uploads');

const prisma = new PrismaClient();

const main = async () => {
  const row = await prisma.content.findUnique({ where: { key: 'petals' } });
  if (!row) throw new Error('У БД немає пелюсток. Спочатку наповни її: node prisma/seed.js');
  const petals = row.data;
  const files = listCardFiles(CARDS_DIR);
  console.log(`Папка карток: ${CARDS_DIR} (${files.size} файлів)`);

  for (const petal of petals) {
    if (upgradeTitle(petal)) console.log(`${petal.text.title.uk}: назва -> { uk, en: ${petal.text.title.en} }`);
    const label = petal.text?.title?.uk ?? petal.text?.title ?? `#${petal.id}`;
    if (upgradeDescription(petal)) console.log(`${label}: опис -> ${petal.text.description.uk}`);

    const stem = cardStem(petal);
    const source = files.get(stem);
    if (!source) {
      if (files.size) console.log(`${label}: немає файлу картки "${stem}", лишається фон пелюстки`);
      continue;
    }
    if (petal.cardImage?.src && !force) {
      console.log(`${label}: cardImage вже задано, пропущено (--force, щоб замінити)`);
      continue;
    }
    const { path, ...data } = await storeCard(source, stem, UPLOADS_DIR);
    await prisma.media.upsert({ where: { path }, create: { path, ...data }, update: data });
    petal.cardImage = { src: path };
    console.log(`${label}: картка -> ${path}`);
  }

  await prisma.content.update({ where: { key: 'petals' }, data: { data: petals } });
  console.log('Збережено.');
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
