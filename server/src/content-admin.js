import { z } from 'zod';
import { requireAdmin } from './auth.js';

// http(s), mailto або відносний шлях (/uploads/..., /downloads/...). Без javascript:/data:.
const link = z
  .string()
  .max(2000)
  .refine((v) => {
    if (v.startsWith('/') && !v.startsWith('//')) return true;
    try {
      return ['http:', 'https:', 'mailto:'].includes(new URL(v).protocol);
    } catch {
      return false;
    }
  }, 'Некоректне посилання');

const text = (max = 500) => z.string().trim().min(1).max(max);
const bi = (max = 2000) => z.object({ uk: text(max), en: text(max) });
const id = z.number().int().positive();
const list = (item) => z.array(item).max(100);

const ytEmbed = z.string().regex(/^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/, 'Потрібне embed-посилання YouTube');
// gridArea: "рядок / колонка / рядок / колонка" у сітці 4×3 (лінії: рядки 1-4, колонки 1-5)
const gridArea = z.string().regex(/^[1-4] \/ [1-5] \/ [1-4] \/ [1-5]$/);
// alt: рядок (старий формат) або {uk, en}; хоча б одна мова непорожня
const alt = z
  .union([
    z.string().trim().min(1).max(200),
    z
      .object({ uk: z.string().trim().max(200), en: z.string().trim().max(200) })
      .refine((a) => a.uk || a.en, 'Потрібен alt хоча б однією мовою'),
  ]);
const galleryItem = z
  .object({
    id,
    type: z.enum(['image', 'video']),
    src: link,
    alt,
    gridArea,
    videoUrl: ytEmbed.optional(),
  })
  .superRefine((v, ctx) => {
    if (v.type === 'video' && !v.videoUrl) {
      ctx.addIssue({ code: 'custom', path: ['videoUrl'], message: 'Потрібне посилання YouTube' });
    }
    if (v.type === 'image' && v.videoUrl) {
      ctx.addIssue({ code: 'custom', path: ['videoUrl'], message: 'videoUrl лише для відео' });
    }
  });

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Потрібен колір у форматі #RRGGBB');
const shift = z.number().min(-100).max(100);

// Пелюстка Flower-меню; форма збігається з menuItems у components/Flower/config.js.
// route — внутрішній шлях або https-посилання; без нього пелюстка не клікабельна.
const petal = z.object({
  id,
  text: z.object({
    // рядок (старий формат) або { uk, en }; англійська необов'язкова (порожня = на сайті українська)
    title: z.union([text(60), z.object({ uk: text(60), en: z.string().trim().max(60) })]),
    // рядок (старий формат) або { uk, en }; англійська необов'язкова, порожній текст дозволений
    description: z.union([z.string().trim().max(120), z.object({ uk: z.string().trim().max(120), en: z.string().trim().max(120) })]),
    offset: z.object({ x: shift, y: shift }),
  }),
  color: hexColor,
  icon: z.object({ path: link, scale: z.number().min(0.5).max(3) }),
  backgroundImage: z.object({ src: link, offsetX: shift.default(0), offsetY: shift.default(0) }),
  // Окреме зображення для мобільної картки; без нього картка бере фон пелюстки
  cardImage: z.object({ src: link }).optional(),
  route: link.optional(),
});

const socialType = z.enum(['facebook', 'instagram', 'email', 'telegram', 'github', 'website']);

export const schemas = {
  mission: bi(),
  vision: bi(),
  // Контакти у футері: кілька email, телефонів і адрес. Порожній список ховає свій блок.
  // Старі записи (email/phone/address по одному) сайт і адмінка читають через normalizeContact
  contact: z.object({
    emails: z.array(z.string().trim().email().max(200)).max(10).default([]),
    phones: z.array(text(50)).max(10).default([]),
    addresses: z
      .array(
        z
          .object({ uk: z.string().trim().max(500).default(''), en: z.string().trim().max(500).default('') })
          .refine((a) => a.uk || a.en, 'Адреса не може бути порожньою')
      )
      .max(10)
      .default([]),
  }),
  // Фіксовані бокові посилання на сайті. Порожнє посилання на Google Photos ховає кнопку.
  // WhatsApp-посилання сайт будує з номера (wa.me/<цифри>), email стає mailto:
  sideLinks: z.object({
    googlePhotosUrl: z.union([z.literal(''), z.string().trim().max(2000).url().regex(/^https?:\/\//i, 'Потрібне посилання http(s)')]),
    email: z.string().trim().email().max(200),
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^\+?[\d\s().-]+$/, 'Номер: цифри, пробіли, дужки, + на початку')
      .refine((v) => /^\d{7,15}$/.test(v.replace(/\D/g, '')), 'Номер має містити від 7 до 15 цифр'),
  }),
  social: list(z.object({ name: text(50), url: link })),
  joinUs: z.object({ volunteer: link, specialist: link, partner: link, sponsor: link }),
  team: list(
    z.object({
      id,
      // uk обов'язковий, en за бажанням (порожній = на сайті показується українська). Старі записи-рядки читає сайт
      name: z.object({ uk: text(100), en: z.string().trim().max(100).default('') }),
      position: z.object({ uk: text(200), en: z.string().trim().max(200).default('') }),
      photo: link,
      socialLinks: z.array(z.object({ type: socialType, url: link })).max(10),
    })
  ),
  // downloadUrl: рядок (старий формат) або { uk, en }, окреме посилання на презентацію кожною мовою.
  // Порожнє посилання = немає презентації цією мовою (на сайті береться українська, а якщо й її немає, кнопки не буде)
  projects: list(
    z.object({
      id,
      title: bi(200),
      image: link,
      downloadUrl: z.union([link.or(z.literal('')), z.object({ uk: link.or(z.literal('')), en: link.or(z.literal('')) })]),
    })
  ),
  partners: list(z.object({ id, name: text(200), logo: link, url: link, altText: text(200) })),
  gallery: list(z.array(galleryItem).min(1).max(12)),
  petals: z.array(petal).min(1).max(12),
  tags: list(z.object({ id, text: text(100), url: link })),
};

// prisma передається з server/src/index.js: app.register(contentAdmin, { prisma })
export default async function contentAdmin(app, { prisma }) {
  app.put('/api/admin/content/:key', { preHandler: requireAdmin }, async (req, reply) => {
    const schema = schemas[req.params.key];
    if (!schema) return reply.code(404).send({ error: 'Unknown content key' });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Validation failed',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }

    const row = await prisma.content.upsert({
      where: { key: req.params.key },
      update: { data: parsed.data },
      create: { key: req.params.key, data: parsed.data },
    });
    return { key: row.key, updatedAt: row.updatedAt };
  });
}
