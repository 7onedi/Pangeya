import { fireEvent, render, screen, within } from '@testing-library/react';
import ContactsEditor from './ContactsEditor';

const CONTENT = {
  contact: { email: 'info@example.org', phone: '+38 000', whatsappUrl: 'https://wa.me/38000', telegramUrl: 'https://t.me/x' },
  social: [
    { name: 'Facebook', url: 'https://facebook.com/x' },
    { name: 'Instagram', url: 'https://instagram.com/x' },
    { name: 'YouTube', url: 'https://youtube.com/x' }, // немає в списку редактора: має зберегтись
  ],
};

const mockApi = ({ putStatus = 200, contentOk = true } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (ok, status, body = {}) => ({ ok, status, json: async () => body });
    if (url.endsWith('/api/content')) return contentOk ? res(true, 200, CONTENT) : res(false, 500);
    if (options.method === 'PUT') return res(putStatus === 200, putStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
};

const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');
const group = (name) => within(screen.getByRole('group', { name }));
const [CONTACT, SOCIAL] = [0, 1]; // порядок кнопок «Зберегти»
const saveButton = (index) => screen.getAllByRole('button', { name: 'Зберегти' })[index];

const renderLoaded = async () => {
  mockApi();
  render(<ContactsEditor />);
  await screen.findByDisplayValue('info@example.org');
};

test('loads current contacts and social links', async () => {
  await renderLoaded();
  expect(screen.getByDisplayValue('+38 000')).toBeInTheDocument();
  expect(group('Соцмережі').getByLabelText('Facebook')).toHaveValue('https://facebook.com/x');
  expect(group('Соцмережі').getByLabelText('Telegram')).toHaveValue('');
});

test('saves edited contacts trimmed; social block stays untouched', async () => {
  await renderLoaded();
  expect(saveButton(CONTACT)).toBeDisabled();
  fireEvent.change(group('Контакти').getByLabelText('Email'), { target: { value: '  new@example.org ' } });
  expect(saveButton(CONTACT)).toBeEnabled();
  expect(saveButton(SOCIAL)).toBeDisabled();
  fireEvent.click(saveButton(CONTACT));

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(putCalls()).toHaveLength(1);
  const [url, options] = putCalls()[0];
  expect(url).toMatch(/\/api\/admin\/content\/contact$/);
  expect(JSON.parse(options.body)).toEqual({ ...CONTENT.contact, email: 'new@example.org' });
  expect(saveButton(CONTACT)).toBeDisabled();
});

test('rejects an invalid email without calling the server', async () => {
  await renderLoaded();
  fireEvent.change(group('Контакти').getByLabelText('Email'), { target: { value: 'oops' } });
  fireEvent.click(saveButton(CONTACT));
  expect(await screen.findByText('Некоректна адреса')).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});

test('rejects a messenger link that is not http(s)', async () => {
  await renderLoaded();
  fireEvent.change(group('Контакти').getByLabelText('Посилання на WhatsApp'), { target: { value: 'javascript:alert(1)' } });
  fireEvent.click(saveButton(CONTACT));
  expect(await screen.findByText(/Некоректне посилання/)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});

test('clearing a social link removes it; unknown networks are kept', async () => {
  await renderLoaded();
  fireEvent.change(group('Соцмережі').getByLabelText('Instagram'), { target: { value: '' } });
  fireEvent.click(saveButton(SOCIAL));

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(JSON.parse(putCalls()[0][1].body)).toEqual([
    { name: 'Facebook', url: 'https://facebook.com/x' },
    { name: 'YouTube', url: 'https://youtube.com/x' },
  ]);
});

test('adding a network keeps the canonical order', async () => {
  await renderLoaded();
  fireEvent.change(group('Соцмережі').getByLabelText('Telegram'), { target: { value: ' https://t.me/pangeya ' } });
  fireEvent.click(saveButton(SOCIAL));

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(JSON.parse(putCalls()[0][1].body).map((s) => s.name)).toEqual(['Facebook', 'Telegram', 'Instagram', 'YouTube']);
  expect(JSON.parse(putCalls()[0][1].body)[1].url).toBe('https://t.me/pangeya');
});

test('rejects a social link without https', async () => {
  await renderLoaded();
  fireEvent.change(group('Соцмережі').getByLabelText('Facebook'), { target: { value: 'facebook.com/x' } });
  fireEvent.click(saveButton(SOCIAL));
  expect(await screen.findByText(/Некоректне посилання/)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});

test('shows the session-expired message on 401', async () => {
  mockApi({ putStatus: 401 });
  render(<ContactsEditor />);
  await screen.findByDisplayValue('info@example.org');
  fireEvent.change(group('Контакти').getByLabelText('Телефон (як на сайті)'), { target: { value: '+38 111' } });
  fireEvent.click(saveButton(CONTACT));
  expect(await screen.findByRole('alert')).toHaveTextContent('Сесія завершилась');
});

test('shows an error with a retry button when loading fails', async () => {
  mockApi({ contentOk: false });
  render(<ContactsEditor />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити');
  mockApi();
  fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
  expect(await screen.findByDisplayValue('info@example.org')).toBeInTheDocument();
});

test('saves the footer address in both languages; contacts without address still load', async () => {
  await renderLoaded();
  const contacts = group('Контакти');
  expect(contacts.getAllByLabelText(/Українська/)[0]).toHaveValue('');
  fireEvent.change(contacts.getByLabelText('Українська (UK)'), { target: { value: '  вул. Хрещатик, 1\nКиїв ' } });
  fireEvent.change(contacts.getByLabelText('English (EN)'), { target: { value: '1 Khreshchatyk St' } });
  fireEvent.click(saveButton(CONTACT));

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(JSON.parse(putCalls()[0][1].body).address).toEqual({ uk: 'вул. Хрещатик, 1\nКиїв', en: '1 Khreshchatyk St' });
});

test('rejects an address over 500 characters', async () => {
  await renderLoaded();
  fireEvent.change(group('Контакти').getByLabelText('English (EN)'), { target: { value: 'x'.repeat(501) } });
  fireEvent.click(saveButton(CONTACT));
  expect(await screen.findByText(/Максимум 500 символів/)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});
