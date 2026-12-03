import { fireEvent, render, screen } from '@testing-library/react';
import JoinUsEditor from './JoinUsEditor';

const JOIN_US = {
  volunteer: 'https://forms.example/v',
  specialist: 'https://forms.example/s',
  partner: 'https://forms.example/p',
  sponsor: 'https://forms.example/sp',
};

const mockApi = ({ putStatus = 200 } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (ok, status, body = {}) => ({ ok, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(true, 200, { joinUs: JOIN_US });
    if (options.method === 'PUT') return res(putStatus === 200, putStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
};

const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');

const renderLoaded = async (api) => {
  mockApi(api);
  render(<JoinUsEditor />);
  await screen.findByDisplayValue(JOIN_US.volunteer);
};

test('loads the four form links', async () => {
  await renderLoaded();
  expect(screen.getByLabelText('Форма: Спеціаліст')).toHaveValue(JOIN_US.specialist);
  expect(screen.getByLabelText('Форма: Партнер')).toHaveValue(JOIN_US.partner);
  expect(screen.getByLabelText('Форма: Спонсор')).toHaveValue(JOIN_US.sponsor);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});

test('saves all four links with the edited one trimmed', async () => {
  await renderLoaded();
  fireEvent.change(screen.getByLabelText('Форма: Партнер'), { target: { value: '  https://forms.example/new ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  const [url, options] = putCalls()[0];
  expect(url).toMatch(/\/api\/admin\/content\/joinUs$/);
  expect(JSON.parse(options.body)).toEqual({ ...JOIN_US, partner: 'https://forms.example/new' });
});

test('rejects an empty or non-http link and does not call the server', async () => {
  await renderLoaded();
  fireEvent.change(screen.getByLabelText('Форма: Волонтер'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Волонтер: некоректне посилання');

  fireEvent.change(screen.getByLabelText('Форма: Волонтер'), { target: { value: 'docs.google.com/forms' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Волонтер: некоректне посилання');
  expect(putCalls()).toHaveLength(0);
});

test('shows a server error without losing the typed value', async () => {
  await renderLoaded({ putStatus: 500 });
  fireEvent.change(screen.getByLabelText('Форма: Спонсор'), { target: { value: 'https://forms.example/x' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Помилка сервера');
  expect(screen.getByLabelText('Форма: Спонсор')).toHaveValue('https://forms.example/x');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled();
});
