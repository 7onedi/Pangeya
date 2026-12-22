import { cardItems, localizePetals } from '../petalsView';

const petal = (extra = {}) => ({
  id: 1,
  text: { title: 'CRAFT', description: { uk: 'Крафт', en: 'Craft' }, offset: { x: 0, y: 0 } },
  backgroundImage: { src: '/uploads/petals-bg/craft.png', offsetX: 20, offsetY: -10 },
  ...extra,
});

test('назва береться мовою відвідувача, а порожня англійська замінюється українською', () => {
  const p = petal({ text: { title: { uk: 'КРАФТ', en: 'CRAFT' }, description: 'd', offset: { x: 0, y: 0 } } });
  expect(localizePetals([p], 'uk')[0].text.title).toBe('КРАФТ');
  expect(localizePetals([p], 'en')[0].text.title).toBe('CRAFT');
  const empty = petal({ text: { title: { uk: 'КРАФТ', en: '' }, description: 'd', offset: { x: 0, y: 0 } } });
  expect(localizePetals([empty], 'en')[0].text.title).toBe('КРАФТ');
  const legacy = petal({ text: { title: 'CRAFT', description: 'd', offset: { x: 0, y: 0 } } });
  expect(localizePetals([legacy], 'en')[0].text.title).toBe('CRAFT');
});

test('опис береться мовою відвідувача', () => {
  expect(localizePetals([petal()], 'uk')[0].text.description).toBe('Крафт');
  expect(localizePetals([petal()], 'en')[0].text.description).toBe('Craft');
});

test('порожній англійський переклад: показується український', () => {
  const p = petal({ text: { title: 'CRAFT', description: { uk: 'Крафт', en: '' }, offset: { x: 0, y: 0 } } });
  expect(localizePetals([p], 'en')[0].text.description).toBe('Крафт');
});

test('старий опис-рядок лишається як є', () => {
  const p = petal({ text: { title: 'CRAFT', description: 'Web-store', offset: { x: 0, y: 0 } } });
  expect(localizePetals([p], 'uk')[0].text.description).toBe('Web-store');
});

test('вихідні дані не змінюються', () => {
  const p = petal();
  localizePetals([p], 'en');
  expect(p.text.description).toEqual({ uk: 'Крафт', en: 'Craft' });
});

test('картка бере cardImage, зсуви фону скидаються; без cardImage лишається фон пелюстки', () => {
  const withCard = petal({ cardImage: { src: '/uploads/petals-cards/craft.webp' } });
  const [a, b] = cardItems([withCard, petal({ id: 2 })]);
  expect(a.backgroundImage).toEqual({ src: '/uploads/petals-cards/craft.webp', offsetX: 0, offsetY: 0 });
  expect(b.backgroundImage).toEqual({ src: '/uploads/petals-bg/craft.png', offsetX: 20, offsetY: -10 });
});
