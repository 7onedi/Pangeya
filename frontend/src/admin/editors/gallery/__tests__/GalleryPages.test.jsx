import { fireEvent, render, screen } from '@testing-library/react';
import GalleryPages, { serialize } from '../GalleryPages';
import { parseYouTubeId } from '../youtube';
import { detectTemplate, galleryTemplates } from '../templates';

const wide = galleryTemplates[1];
const item = (id, k, extra = {}) => ({ id, type: 'image', src: `/uploads/gallery/${id}.webp`, alt: { uk: 'а', en: 'a' }, gridArea: wide.slots[k], ...extra });

test('сторінку з 5 слотів «широкого» шаблону розпізнає як wide-5', () => {
  const items = wide.slots.map((_, k) => item(k + 1, k));
  expect(detectTemplate(items).id).toBe('wide-5');
  render(<GalleryPages value={[items]} onChange={() => {}} />);
  expect(screen.getAllByTestId(/^slot-/)).toHaveLength(5);
});

test('шаблон не змінюється, якщо заповнених слотів більше, ніж у ньому', () => {
  const onChange = jest.fn();
  const items = galleryTemplates[0].slots.map((area, k) => ({ id: k + 1, type: 'image', src: '/uploads/gallery/x.webp', alt: { uk: 'а', en: '' }, gridArea: area }));
  render(<GalleryPages value={[items]} onChange={onChange} />);
  fireEvent.change(screen.getByLabelText('Шаблон розкладки'), { target: { value: 'wide-5' } });
  expect(screen.getByRole('alert')).toHaveTextContent('не вміщується 8');
  expect(screen.getAllByTestId(/^slot-/)).toHaveLength(8);
  expect(onChange).not.toHaveBeenCalled();
});

test('зміна шаблону переносить заповнені слоти по порядку', () => {
  const onChange = jest.fn();
  render(<GalleryPages value={[[item(1, 0), item(2, 1)]]} onChange={onChange} />);
  fireEvent.change(screen.getByLabelText('Шаблон розкладки'), { target: { value: 'mosaic-8' } });
  expect(onChange.mock.calls.at(-1)[0][0].map((i) => [i.id, i.gridArea])).toEqual([
    [1, galleryTemplates[0].slots[0]],
    [2, galleryTemplates[0].slots[1]],
  ]);
});

test('serialize відкидає неповні слоти і порожні сторінки', () => {
  const pages = [
    { template: wide, slots: [item(1, 0), { ...item(2, 1), src: '' }, null, null, null] },
    { template: wide, slots: [null, null, null, null, null] },
    { template: wide, slots: [{ ...item(3, 0), type: 'video' }, null, null, null, null] },
  ];
  expect(serialize(pages)).toEqual([[item(1, 0)]]);
});

test('parseYouTubeId: формати посилань', () => {
  const id = 'dQw4w9WgXcQ';
  for (const u of [`https://www.youtube.com/watch?v=${id}`, `https://youtu.be/${id}`, `https://youtube.com/embed/${id}`, `https://m.youtube.com/shorts/${id}`]) {
    expect(parseYouTubeId(u)).toBe(id);
  }
  expect(parseYouTubeId(`https://evil.com/watch?v=${id}`)).toBeNull();
  expect(parseYouTubeId('not a url')).toBeNull();
});
