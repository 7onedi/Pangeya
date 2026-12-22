import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminApp from '../AdminApp';
import { LangField } from '../components/forms';

// Мок сервера: loggedIn керує відповіддю /me, password — чи приймається /login
const mockApi = ({ loggedIn = false, password = 'secret' } = {}) => {
  let session = loggedIn;
  global.fetch = jest.fn(async (url, options = {}) => {
    const ok = (body = { ok: true }) => ({ ok: true, status: 200, json: async () => body });
    const fail = (status) => ({ ok: false, status, json: async () => ({}) });
    if (url.endsWith('/api/content')) return ok({ mission: { uk: 'м', en: 'm' }, vision: { uk: 'в', en: 'v' } });
    if (url.endsWith('/me')) return session ? ok() : fail(401);
    if (url.endsWith('/login')) {
      if (JSON.parse(options.body).password === password) {
        session = true;
        return ok();
      }
      return fail(401);
    }
    if (url.endsWith('/logout')) {
      session = false;
      return ok();
    }
    throw new Error(`unexpected fetch ${url}`);
  });
};

const renderAdmin = (path = '/gazda') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/gazda/*" element={<AdminApp />} />
        <Route path="/" element={<p>Публічний сайт</p>} />
      </Routes>
    </MemoryRouter>
  );

test('redirects an unauthenticated visitor to the login page', async () => {
  mockApi({ loggedIn: false });
  renderAdmin('/gazda/team');
  expect(await screen.findByRole('heading', { name: 'Вхід в адмінку' })).toBeInTheDocument();
});

test('shows the layout with the sections menu when logged in', async () => {
  mockApi({ loggedIn: true });
  renderAdmin('/gazda');
  expect(await screen.findByRole('heading', { name: 'Flower-пелюстки' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Команда' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Теги' })).toBeInTheDocument();
});

test('logs in and returns to the page that was requested', async () => {
  mockApi({ loggedIn: false });
  renderAdmin('/gazda/team');
  fireEvent.change(await screen.findByLabelText('Пароль'), { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));
  expect(await screen.findByRole('heading', { name: 'Команда' })).toBeInTheDocument();
});

test('shows an error for a wrong password', async () => {
  mockApi({ loggedIn: false });
  renderAdmin('/gazda/login');
  fireEvent.change(await screen.findByLabelText('Пароль'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Невірний пароль');
});

test('logout returns to the login page and sends no JSON content type', async () => {
  mockApi({ loggedIn: true });
  renderAdmin('/gazda/team');
  fireEvent.click(await screen.findByRole('button', { name: 'Вийти' }));
  expect(await screen.findByRole('heading', { name: 'Вхід в адмінку' })).toBeInTheDocument();
  const logoutCall = global.fetch.mock.calls.find(([url]) => url.endsWith('/logout'));
  expect(logoutCall[1].headers?.['Content-Type']).toBeUndefined();
});

test('unknown section falls back to the first one', async () => {
  mockApi({ loggedIn: true });
  renderAdmin('/gazda/nonsense');
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Flower-пелюстки' })).toBeInTheDocument());
});

test('LangField reports uk and en changes separately', () => {
  const onChange = jest.fn();
  render(<LangField label="Місія" value={{ uk: 'а', en: 'b' }} onChange={onChange} multiline />);
  fireEvent.change(screen.getByLabelText('Українська (UK)'), { target: { value: 'нове' } });
  expect(onChange).toHaveBeenLastCalledWith({ uk: 'нове', en: 'b' });
  fireEvent.change(screen.getByLabelText('English (EN)'), { target: { value: 'new' } });
  expect(onChange).toHaveBeenLastCalledWith({ uk: 'а', en: 'new' });
});
