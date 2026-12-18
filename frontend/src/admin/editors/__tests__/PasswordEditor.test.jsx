import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PasswordEditor from '../PasswordEditor';

const mockApi = (status = 200, body = {}) => {
  global.fetch = jest.fn(async () => ({ ok: status < 300, status, json: async () => body }));
};
const fill = (current = 'old-password-1', next = 'new-password-123', repeat = next) => {
  fireEvent.change(screen.getByLabelText('Поточний пароль'), { target: { value: current } });
  fireEvent.change(screen.getByLabelText('Новий пароль'), { target: { value: next } });
  fireEvent.change(screen.getByLabelText('Повторіть новий пароль'), { target: { value: repeat } });
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Змінити пароль' }));

test('button is disabled until all three fields are filled', () => {
  mockApi();
  render(<PasswordEditor />);
  expect(screen.getByRole('button', { name: 'Змінити пароль' })).toBeDisabled();
  fill();
  expect(screen.getByRole('button', { name: 'Змінити пароль' })).toBeEnabled();
});

test('sends both passwords, confirms, and clears the fields', async () => {
  mockApi();
  render(<PasswordEditor />);
  fill();
  submit();
  expect(await screen.findByRole('status')).toHaveTextContent('Пароль змінено');
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toMatch(/\/api\/admin\/password$/);
  expect(options.method).toBe('POST');
  expect(JSON.parse(options.body)).toEqual({ currentPassword: 'old-password-1', newPassword: 'new-password-123' });
  expect(screen.getByLabelText('Новий пароль')).toHaveValue('');
});

test('does not send a too short, mismatching or unchanged password', () => {
  mockApi();
  render(<PasswordEditor />);
  fill('old-password-1', 'short', 'short');
  submit();
  expect(screen.getByText('Мінімум 8 символів')).toBeInTheDocument();
  fill('old-password-1', 'new-password-123', 'new-password-124');
  submit();
  expect(screen.getByText('Паролі не збігаються')).toBeInTheDocument();
  fill('same-password-12', 'same-password-12');
  submit();
  expect(screen.getByText('Новий пароль має відрізнятися від поточного')).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalled();
});

test('rejects a password over the 72-byte bcrypt limit (Cyrillic is 2 bytes per letter)', () => {
  mockApi();
  render(<PasswordEditor />);
  fill('old-password-1', 'я'.repeat(37));
  submit();
  expect(screen.getByText(/максимум 72 байти/)).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalled();
});

test('shows a wrong current password next to its field and keeps the input', async () => {
  mockApi(403, { error: 'wrong_current_password' });
  render(<PasswordEditor />);
  fill();
  submit();
  expect(await screen.findByText('Невірний поточний пароль')).toBeInTheDocument();
  expect(screen.getByLabelText('Новий пароль')).toHaveValue('new-password-123');
  expect(screen.queryByRole('status')).toBeNull();
});

test.each([
  [429, /Забагато спроб/],
  [401, /Сесія завершилась/],
  [500, /Помилка сервера \(500\)/],
])('shows a message for server status %s', async (status, text) => {
  mockApi(status);
  render(<PasswordEditor />);
  fill();
  submit();
  expect(await screen.findByText(text)).toBeInTheDocument();
});

test('shows a message when the server is unreachable', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('down'));
  render(<PasswordEditor />);
  fill();
  submit();
  await waitFor(() => expect(screen.getByText('Немає зв’язку з сервером')).toBeInTheDocument());
});

test('minimum is 8 characters: 7 is rejected, 8 is sent', async () => {
  mockApi();
  render(<PasswordEditor />);
  fill('old-password-1', 'abcd123', 'abcd123');
  submit();
  expect(screen.getByText('Мінімум 8 символів')).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalled();
  fill('old-password-1', 'abcd1234', 'abcd1234');
  submit();
  expect(await screen.findByRole('status')).toHaveTextContent('Пароль змінено');
  expect(JSON.parse(global.fetch.mock.calls[0][1].body).newPassword).toBe('abcd1234');
});
