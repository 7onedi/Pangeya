import { fireEvent, render, screen, within } from '@testing-library/react';
import MissionVisionEditor from './MissionVisionEditor';

const CONTENT = {
  mission: { uk: 'Місія uk', en: 'Mission en' },
  vision: { uk: 'Візія uk', en: 'Vision en' },
};

// putStatus — що відповідає сервер на PUT /api/admin/content/:key
const mockApi = ({ putStatus = 200, contentOk = true } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (ok, status, body = {}) => ({ ok, status, json: async () => body });
    if (url.endsWith('/api/content')) return contentOk ? res(true, 200, CONTENT) : res(false, 500);
    if (options.method === 'PUT') return res(putStatus === 200, putStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
};

const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');
const block = (name) => within(screen.getByRole('group', { name }));

test('loads the current mission and vision into the forms', async () => {
  mockApi();
  render(<MissionVisionEditor />);
  expect(await screen.findByDisplayValue('Місія uk')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Mission en')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Візія uk')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Vision en')).toBeInTheDocument();
});

test('saves only the edited block, trimmed, and disables the button again', async () => {
  mockApi();
  render(<MissionVisionEditor />);
  await screen.findByDisplayValue('Місія uk');
  const [saveMission, saveVision] = screen.getAllByRole('button', { name: 'Зберегти' });
  expect(saveMission).toBeDisabled();

  fireEvent.change(block('Місія').getByLabelText('Українська (UK)'), { target: { value: '  Нова місія  ' } });
  expect(saveMission).toBeEnabled();
  expect(saveVision).toBeDisabled();
  fireEvent.click(saveMission);

  expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
  expect(putCalls()).toHaveLength(1);
  const [url, options] = putCalls()[0];
  expect(url).toMatch(/\/api\/admin\/content\/mission$/);
  expect(JSON.parse(options.body)).toEqual({ uk: 'Нова місія', en: 'Mission en' });
  expect(saveMission).toBeDisabled();
});

test('does not send an empty language to the server', async () => {
  mockApi();
  render(<MissionVisionEditor />);
  await screen.findByDisplayValue('Vision en');
  fireEvent.change(block('Візія').getByLabelText('English (EN)'), { target: { value: '   ' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Зберегти' })[1]);

  expect(await screen.findByRole('alert')).toHaveTextContent('Заповніть обидві мови');
  expect(putCalls()).toHaveLength(0);
});

test('tells the user when the session has expired', async () => {
  mockApi({ putStatus: 401 });
  render(<MissionVisionEditor />);
  await screen.findByDisplayValue('Місія uk');
  fireEvent.change(block('Місія').getByLabelText('English (EN)'), { target: { value: 'Changed' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Зберегти' })[0]);

  expect(await screen.findByRole('alert')).toHaveTextContent('Сесія завершилась');
});

test('shows an error with a retry button when loading fails', async () => {
  mockApi({ contentOk: false });
  render(<MissionVisionEditor />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити');
  mockApi();
  fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
  expect(await screen.findByDisplayValue('Місія uk')).toBeInTheDocument();
});
