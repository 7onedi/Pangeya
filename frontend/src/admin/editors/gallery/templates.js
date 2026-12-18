// Шаблони розкладок взято зі сторінок config/gallery.js.
// Сітка 4×3, gridArea = "рядок / колонка / рядок / колонка".
export const galleryTemplates = [
  {
    id: 'mosaic-8',
    name: 'Мозаїка (8 слотів)',
    slots: [
      '1 / 1 / 2 / 2', '1 / 2 / 2 / 3', '1 / 3 / 2 / 4', '1 / 4 / 2 / 5',
      '2 / 1 / 4 / 2', '2 / 2 / 3 / 3', '3 / 2 / 4 / 3', '2 / 3 / 4 / 5',
    ],
  },
  {
    id: 'wide-5',
    name: 'Широкі блоки (5 слотів)',
    slots: ['1 / 1 / 2 / 3', '1 / 3 / 3 / 5', '2 / 1 / 4 / 2', '2 / 2 / 3 / 3', '3 / 2 / 4 / 5'],
  },
];

// Шаблон, у слоти якого вкладаються всі gridArea сторінки (null — нестандартна розкладка)
export function detectTemplate(items) {
  return (
    galleryTemplates.find((t) => items.every((i) => t.slots.includes(i.gridArea))) || null
  );
}

// Для сторінок з власною розкладкою: слоти беруться з самих елементів
export function customTemplate(items) {
  return { id: 'custom', name: 'Власна розкладка', slots: items.map((i) => i.gridArea) };
}
