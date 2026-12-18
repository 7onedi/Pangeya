import { fireEvent, render, screen } from '@testing-library/react';
import SideLinksEditor from '../SideLinksEditor';

const mockApi = ({ content = {}, putStatus = 200 } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (ok, status, body = {}) => ({ ok, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(true, 200, content);
    if (options.method === 'PUT') return res(putStatus === 200, putStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
};
const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
const open = async (content) => {
  mockApi({ content });
  render(<SideLinksEditor />);
  await screen.findByLabelText(/^Email/);
};

test('без збережених даних показує значення за замовчуванням', async () => {
  await open({});
  expect(screen.getByLabelText(/^Email/)).toHaveValue('administrator@pangeya.org.ua');
  expect(screen.getByLabelText(/^Телефон WhatsApp/)).toHaveValue('+380976402756');
  expect(screen.getByLabelText(/^Google Photos/)).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('зберігає нове посилання, пошту й телефон (обрізані)', async () => {
  await open({});
  fireEvent.change(screen.getByLabelText(/^Google Photos/), { target: { value: ' https://photos.app.goo.gl/xyz ' } });
  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: 'new@pangeya.org.ua' } });
  fireEvent.change(screen.getByLabelText(/^Телефон WhatsApp/), { target: { value: '+380 50 111 22 33' } });
  save();
  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  const [url, options] = putCalls()[0];
  expect(url).toMatch(/\/api\/admin\/content\/sideLinks$/);
  expect(JSON.parse(options.body)).toEqual({
    googlePhotosUrl: 'https://photos.app.goo.gl/xyz',
    email: 'new@pangeya.org.ua',
    phone: '+380 50 111 22 33',
  });
});

test('порожнє посилання Google Photos дозволене', async () => {
  await open({ sideLinks: { googlePhotosUrl: 'https://photos.app.goo.gl/abc', email: 'a@b.co', phone: '+380976402756' } });
  fireEvent.change(screen.getByLabelText(/^Google Photos/), { target: { value: '' } });
  save();
  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(JSON.parse(putCalls()[0][1].body).googlePhotosUrl).toBe('');
});

test.each([
  ['Google Photos', /^Google Photos/, 'photos.app/abc', /Некоректне посилання/],
  ['Email', /^Email/, 'oops', 'Некоректна адреса'],
  ['телефон', /^Телефон WhatsApp/, 'abc', /Некоректний номер/],
  ['короткий телефон', /^Телефон WhatsApp/, '+12', /Некоректний номер/],
])('не відправляє некоректне значення: %s', async (_, label, value, message) => {
  await open({});
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
  save();
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});
