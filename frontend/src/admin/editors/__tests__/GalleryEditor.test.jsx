import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import GalleryEditor from '../GalleryEditor';

const GALLERY = [
  [
    { id: 1, type: 'image', src: '/uploads/gallery/a.webp', alt: 'Concert', gridArea: '1 / 1 / 2 / 2' },
    { id: 2, type: 'image', src: '/uploads/gallery/b.webp', alt: { uk: 'Б', en: 'B' }, gridArea: '1 / 2 / 2 / 3' },
  ],
];
const NEW_PATH = '/uploads/gallery/new.webp';

const mockApi = ({ putStatus = 200 } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(200, { gallery: GALLERY });
    if (options.method === 'PUT') return res(putStatus);
    if (options.method === 'POST' && url.includes('/api/admin/media')) return res(200, { path: NEW_PATH, w: 10, h: 10, size: 5 });
    if (options.method === 'DELETE') return res(200);
    throw new Error(`unexpected fetch ${options.method || 'GET'} ${url}`);
  });
};

const calls = (method) => global.fetch.mock.calls.filter(([, o]) => o?.method === method);
const putBody = () => JSON.parse(calls('PUT').at(-1)[1].body);
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
const slot = (i) => screen.getByTestId(`slot-${i}`);

const open = async () => {
  mockApi();
  render(<GalleryEditor />);
  await screen.findByTestId('slot-0');
};

test('показує слоти шаблону, зберегти неактивне до змін', async () => {
  await open();
  expect(screen.getAllByTestId(/^slot-/)).toHaveLength(8);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('перетягування міняє слоти місцями, збереження шле PUT /content/gallery', async () => {
  await open();
  fireEvent.dragStart(slot(0));
  fireEvent.drop(slot(1));
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(calls('PUT')[0][0]).toMatch(/\/api\/admin\/content\/gallery$/);
  expect(putBody()[0].map((i) => [i.id, i.gridArea])).toEqual([
    [2, '1 / 1 / 2 / 2'],
    [1, '1 / 2 / 2 / 3'],
  ]);
});

test('заміна фото: новий файл у слоті, після збереження старий видаляється', async () => {
  await open();
  fireEvent.click(slot(0));
  fireEvent.change(screen.getByLabelText('Фото'), { target: { files: [new File(['x'], 'n.png', { type: 'image/png' })] } });
  await waitFor(() => expect(calls('POST')).toHaveLength(1));
  expect(calls('POST')[0][0]).toContain('folder=gallery');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled());
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(putBody()[0][0].src).toBe(NEW_PATH);
  await waitFor(() => expect(calls('DELETE')).toHaveLength(1));
  expect(decodeURIComponent(calls('DELETE')[0][0])).toContain('/uploads/gallery/a.webp');
});

test('без alt жодною мовою не зберігає', async () => {
  await open();
  fireEvent.click(slot(0));
  fireEvent.change(screen.getByLabelText('English (EN)'), { target: { value: '' } });
  save();
  expect(await screen.findByText(/заповніть опис \(alt\)/)).toBeInTheDocument();
  expect(calls('PUT')).toHaveLength(0);
});

test('нове відео: YouTube-посилання стає embed, обкладинка з YouTube', async () => {
  await open();
  fireEvent.click(slot(2));
  fireEvent.change(screen.getByLabelText('Тип слота'), { target: { value: 'video' } });
  fireEvent.change(screen.getByLabelText('YouTube-посилання'), { target: { value: 'https://youtu.be/dQw4w9WgXcQ' } });
  fireEvent.change(screen.getByLabelText('Українська (UK)'), { target: { value: 'Відео' } });
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  const v = putBody()[0].find((i) => i.type === 'video');
  expect(v).toMatchObject({
    id: 3,
    gridArea: '1 / 3 / 2 / 4',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    src: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    alt: { uk: 'Відео', en: '' },
  });
});

test('нова сторінка з шаблоном: порожню сторінку не зберігаємо', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: '+ Широкі блоки (5 слотів)' }));
  expect(screen.getAllByTestId(/^slot-/)).toHaveLength(5);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('поміняти місцями і повернути назад: змін немає, зберегти неактивне', async () => {
  await open();
  fireEvent.dragStart(slot(0));
  fireEvent.drop(slot(1));
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled();
  fireEvent.dragStart(slot(0));
  fireEvent.drop(slot(1));
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});
