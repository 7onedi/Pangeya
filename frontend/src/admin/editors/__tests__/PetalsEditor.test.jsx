import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import PetalsEditor from '../PetalsEditor';

const petal = (id, title, extra = {}) => ({
  id,
  text: { title, description: `${title} desc`, offset: { x: 0, y: -15 } },
  color: '#8B5328',
  icon: { path: `/uploads/petals-icons/${id}.svg`, scale: 1.2 },
  backgroundImage: { src: `/uploads/petals-bg/${id}.png`, offsetX: 5, offsetY: -20 },
  route: `/${title.toLowerCase()}`,
  ...extra,
});
const PETALS = [petal(1, 'CRAFT'), petal(2, 'STUDIO')];
const NEW_PATH = '/uploads/petals-icons/new.webp';

const mockApi = ({ putStatus = 200 } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(200, { petals: PETALS });
    if (options.method === 'PUT') return res(putStatus);
    if (options.method === 'POST' && url.includes('/api/admin/media')) return res(200, { path: NEW_PATH, w: 10, h: 10, size: 5 });
    if (options.method === 'DELETE') return res(200);
    throw new Error(`unexpected fetch ${options.method || 'GET'} ${url}`);
  });
};

const calls = (method) => global.fetch.mock.calls.filter(([, o]) => o?.method === method);
const putBody = () => JSON.parse(calls('PUT').at(-1)[1].body);
const item = (i) => within(screen.getAllByRole('listitem')[i]);
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
const type = (scope, label, value) => fireEvent.change(scope.getByLabelText(label), { target: { value } });

const open = async () => {
  mockApi();
  render(<PetalsEditor />);
  await screen.findAllByRole('listitem');
};

test('показує пелюстки по порядку без додавання і видалення', async () => {
  await open();
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(item(0).getByLabelText('Назва')).toHaveValue('CRAFT');
  expect(item(1).getByLabelText('Посилання')).toHaveValue('/studio');
  expect(screen.queryByRole('button', { name: /Видалити|Додати/ })).toBeNull();
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('прев’ю показує поточні значення ще до збереження', async () => {
  await open();
  const preview = screen.getByLabelText('Прев’ю квітки');
  expect(within(preview).getAllByText('CRAFT').length).toBeGreaterThan(0);
  type(item(0), 'Назва', 'КРАФТ');
  expect(within(preview).getAllByText('КРАФТ').length).toBeGreaterThan(0);
  expect(calls('PUT')).toHaveLength(0);
});

test('порядок: «Опустити» міняє пелюстки місцями і зберігається', async () => {
  await open();
  fireEvent.click(item(0).getByRole('button', { name: 'Опустити нижче' }));
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(calls('PUT')[0][0]).toMatch(/\/api\/admin\/content\/petals$/);
  expect(putBody().map((p) => p.id)).toEqual([2, 1]);
});

test('колір, масштаб і зсуви зберігаються числами та HEX', async () => {
  await open();
  type(item(0), 'Колір пелюстки (HEX)', '#112233');
  type(item(0), 'Масштаб іконки', '1.5');
  type(item(0), 'Зсув тексту X', '-30');
  type(item(0), 'Зсув тексту Y', '7');
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  const p = putBody()[0];
  expect(p.color).toBe('#112233');
  expect(p.icon.scale).toBe(1.5);
  expect(p.text.offset.x).toBe(-30);
  expect(p.text.offset.y).toBe(7);
});

test('палітра Pangeya: 9 поточних кольорів, клік ставить колір', async () => {
  await open();
  const palette = within(item(0).getByRole('group', { name: /палітра Pangeya/ }));
  expect(palette.getAllByRole('button')).toHaveLength(9);
  expect(palette.getByRole('button', { name: '#8B5328' })).toHaveAttribute('aria-pressed', 'true'); // поточний колір пелюстки
  fireEvent.click(palette.getByRole('button', { name: '#96D019' }));
  expect(item(0).getByLabelText('Колір пелюстки (HEX)')).toHaveValue('#96D019');
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(putBody()[0].color).toBe('#96D019');
});

test('порожній або некоректний колір і масштаб не зберігаються', async () => {
  await open();
  type(item(0), 'Колір пелюстки (HEX)', 'red');
  save();
  expect(await screen.findByText(/Колір має бути/)).toBeInTheDocument();
  type(item(0), 'Колір пелюстки (HEX)', '#112233');
  type(item(0), 'Масштаб іконки', '');
  save();
  expect(await screen.findByText(/Масштаб іконки від 0.5 до 3/)).toBeInTheDocument();
  type(item(0), 'Масштаб іконки', '9');
  save();
  expect(await screen.findByText(/Масштаб іконки від 0.5 до 3/)).toBeInTheDocument();
  expect(calls('PUT')).toHaveLength(0);
});

test('посилання: порожнє прибирає route, javascript: блокується', async () => {
  await open();
  type(item(0), 'Посилання', 'javascript:alert(1)');
  save();
  expect(await screen.findByText(/Посилання має бути шляхом/)).toBeInTheDocument();
  expect(calls('PUT')).toHaveLength(0);
  type(item(0), 'Посилання', '');
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(putBody()[0]).not.toHaveProperty('route');
  expect(putBody()[1].route).toBe('/studio');
});

test('іконка: файл іде в petals-icons, після збереження старий видаляється', async () => {
  await open();
  fireEvent.change(item(0).getByLabelText('Іконка'), { target: { files: [new File(['x'], 'n.png', { type: 'image/png' })] } });
  await waitFor(() => expect(calls('POST')).toHaveLength(1));
  expect(calls('POST')[0][0]).toContain('folder=petals-icons');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled());
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(putBody()[0].icon.path).toBe(NEW_PATH);
  await waitFor(() => expect(calls('DELETE')).toHaveLength(1));
  expect(decodeURIComponent(calls('DELETE')[0][0])).toContain('/uploads/petals-icons/1.svg');
});

test('фон: лише завантаження картинки, без полів зсуву', async () => {
  await open();
  expect(screen.queryByLabelText(/Зсув фону/)).toBeNull();
  expect(item(0).getByLabelText('Фон пелюстки')).toBeInTheDocument();
});

test('фон: файл іде в petals-bg, зсуви скидаються, щоб центр картинки був у центрі', async () => {
  await open();
  fireEvent.change(item(0).getByLabelText('Фон пелюстки'), { target: { files: [new File(['x'], 'bg.png', { type: 'image/png' })] } });
  await waitFor(() => expect(calls('POST')).toHaveLength(1));
  expect(calls('POST')[0][0]).toContain('folder=petals-bg');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled());
  save();
  await waitFor(() => expect(calls('PUT')).toHaveLength(1));
  expect(putBody()[0].backgroundImage).toEqual({ src: NEW_PATH, offsetX: 0, offsetY: 0 });
  expect(putBody()[1].backgroundImage.offsetY).toBe(-20); // інші пелюстки не змінились
});

test('прев’ю має вкладки «Колесо» і «Мобільні картки»', async () => {
  await open();
  const preview = screen.getByLabelText('Прев’ю квітки');
  expect(preview.querySelector('svg.flower-menu')).not.toBeNull();
  fireEvent.click(screen.getByRole('tab', { name: 'Мобільні картки' }));
  expect(preview.querySelector('svg.flower-menu')).toBeNull();
  expect(preview.querySelectorAll('.flower-card')).toHaveLength(2);
  expect(within(preview).getByText('CRAFT')).toBeInTheDocument();
});
