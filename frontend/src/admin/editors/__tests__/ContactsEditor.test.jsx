import { fireEvent, render, screen } from '@testing-library/react';
import ContactsEditor from '../ContactsEditor';

const NEW = { emails: ['info@example.org'], phones: ['+38 000'], addresses: [{ uk: 'вул. Хрещатик, 1', en: '' }] };
let content;

const mockApi = ({ putStatus = 200, contentOk = true } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (ok, status, body = {}) => ({ ok, status, json: async () => body });
    if (url.endsWith('/api/content')) return contentOk ? res(true, 200, content) : res(false, 500);
    if (options.method === 'PUT') return res(putStatus === 200, putStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
};

const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');
const saveButton = () => screen.getByRole('button', { name: 'Зберегти' });
const putBody = () => JSON.parse(putCalls()[0][1].body);

const renderLoaded = async () => {
  mockApi();
  render(<ContactsEditor />);
  await screen.findByDisplayValue('info@example.org');
};

beforeEach(() => {
  content = { contact: NEW };
});

test('показує списки; соцмереж, WhatsApp і Telegram у формі немає', async () => {
  await renderLoaded();
  expect(screen.getByDisplayValue('+38 000')).toBeInTheDocument();
  expect(screen.getByDisplayValue('вул. Хрещатик, 1')).toBeInTheDocument();
  expect(screen.queryByText(/WhatsApp|Telegram|Соцмережі/)).toBeNull();
});

test('старий запис відкривається як списки з одним елементом', async () => {
  content = { contact: { email: 'old@example.org', phone: '+38 111', whatsappUrl: 'https://wa.me/1', telegramUrl: 'https://t.me/x', address: { uk: 'Стара', en: '' } } };
  mockApi();
  render(<ContactsEditor />);
  expect(await screen.findByDisplayValue('old@example.org')).toBeInTheDocument();
  expect(screen.getByDisplayValue('+38 111')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Стара')).toBeInTheDocument();
  expect(saveButton()).toBeDisabled(); // перетворення формату не вважається змінами
});

test('додає і зберігає кілька email, телефонів і адрес', async () => {
  await renderLoaded();
  fireEvent.click(screen.getByRole('button', { name: 'Додати email' }));
  fireEvent.change(screen.getByLabelText('Email 2'), { target: { value: ' second@example.org ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Додати телефон' }));
  fireEvent.change(screen.getByLabelText('Телефон 2'), { target: { value: '+38 222' } });
  fireEvent.click(screen.getByRole('button', { name: 'Додати адресу' }));
  fireEvent.change(screen.getAllByLabelText('English (EN)')[1], { target: { value: '2 Main St' } });
  expect(saveButton()).toBeEnabled();
  fireEvent.click(saveButton());

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(putCalls()[0][0]).toMatch(/\/api\/admin\/content\/contact$/);
  expect(putBody()).toEqual({
    emails: ['info@example.org', 'second@example.org'],
    phones: ['+38 000', '+38 222'],
    addresses: [{ uk: 'вул. Хрещатик, 1', en: '' }, { uk: '', en: '2 Main St' }],
  });
});

test('прибирає елемент зі списку', async () => {
  await renderLoaded();
  fireEvent.click(screen.getByRole('button', { name: 'Додати email' }));
  fireEvent.change(screen.getByLabelText('Email 2'), { target: { value: 'b@example.org' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Прибрати' })[0]);
  expect(screen.queryByDisplayValue('info@example.org')).toBeNull();
  fireEvent.click(saveButton());
  await screen.findByRole('status');
  expect(putBody().emails).toEqual(['b@example.org']);
});

test('некоректний email, порожнє поле і порожня адреса не зберігаються', async () => {
  await renderLoaded();
  fireEvent.change(screen.getByLabelText('Email 1'), { target: { value: 'oops' } });
  fireEvent.click(screen.getByRole('button', { name: 'Додати телефон' }));
  fireEvent.click(screen.getByRole('button', { name: 'Додати адресу' }));
  fireEvent.click(saveButton());
  expect(await screen.findByText('Некоректна адреса')).toBeInTheDocument();
  expect(screen.getByText('Заповніть або прибрайте порожнє поле')).toBeInTheDocument();
  expect(screen.getByText(/Заповніть адресу хоча б однією мовою/)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});

test('адреса довша за 500 символів не зберігається', async () => {
  await renderLoaded();
  fireEvent.change(screen.getAllByLabelText('English (EN)')[0], { target: { value: 'x'.repeat(501) } });
  fireEvent.click(saveButton());
  expect(await screen.findByText(/Максимум 500 символів/)).toBeInTheDocument();
  expect(putCalls()).toHaveLength(0);
});

test('сесія завершилась (401) і помилка завантаження з повтором', async () => {
  mockApi({ putStatus: 401 });
  render(<ContactsEditor />);
  await screen.findByDisplayValue('info@example.org');
  fireEvent.change(screen.getByLabelText('Телефон 1'), { target: { value: '+38 111' } });
  fireEvent.click(saveButton());
  expect(await screen.findByRole('alert')).toHaveTextContent('Сесія завершилась');
});

test('помилка завантаження: повтор працює', async () => {
  mockApi({ contentOk: false });
  render(<ContactsEditor />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити');
  mockApi();
  fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
  expect(await screen.findByDisplayValue('info@example.org')).toBeInTheDocument();
});
