// Одноразове очищення вже збереженого в БД контенту від заглушок (PUB-3):
//   - відео-заглушки в галереї стають фото в тому самому слоті
//   - битi посилання /downloads/*.pdf у проєктах очищаються
// Запуск: npm run clean-placeholders [-- --dry-run]. Потрібна змінна DATABASE_URL (як для сервера).
// Безпечно запускати повторно: що вже чисто, не змінюється.
import { PrismaClient } from '@prisma/client';
import { cleanGallery, cleanProjects } from '../src/placeholders.js';

const dryRun = process.argv.includes('--dry-run');
const TASKS = [
  ['gallery', cleanGallery, 'відео-заглушок замінено на фото'],
  ['projects', cleanProjects, 'битих посилань /downloads/ очищено'],
];

const prisma = new PrismaClient();
try {
  for (const [key, clean, what] of TASKS) {
    const row = await prisma.content.findUnique({ where: { key } });
    if (!row) {
      console.log(`${key}: у БД немає, пропущено`);
      continue;
    }
    const { data, changed } = clean(row.data);
    if (!changed) {
      console.log(`${key}: змін не потрібно`);
      continue;
    }
    if (!dryRun) await prisma.content.update({ where: { key }, data: { data } });
    console.log(`${key}: ${changed} ${what}${dryRun ? ' (пробний запуск, нічого не збережено)' : ''}`);
  }
} finally {
  await prisma.$disconnect();
}
