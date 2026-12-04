import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminApp from './AdminApp';
import ContactsEditor from './ContactsEditor';

const CONTENT = {
  contact: { email: 'a@b.org', phone: '+380', whatsappUrl: 'https://wa.me/1', telegramUrl: 'https://t.me/x' },
  social: [],
  mission: { uk: 'Місія', en: 'Mission' },
  vision: { uk: 'Візія', en: 'Vision' },
  team: [],
};

// putResponse — що відповідає сервер на PUT (за замовчуванням 200)
const mockApi = ({ putResponse = { status: 200, body: {} } } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(200, CONTENT);
    if (url.endsWith('/api/admin/me')) return res(200);
    if (options.method === 'PUT') return res(putResponse.status, putResponse.body);
    throw new Error(`unexpected fetch ${options.method || 'GET'} ${url}`);
  });
};

const group = (name) => within(screen.getByRole('group', { name }));
// Редактор з'являється після завантаження даних, тому спершу чекаємо на групу
const loaded = async (name) => {
  await screen.findByRole('group', { name });
  return group(name);
};
const putCalls = () => global.fetch.mock.calls.filter(([, o]) => o?.method === 'PUT');
// Кнопка «Зберегти» і статуси стоять поруч із блоком (SaveActions), а не всередині fieldset; перша форма це «Контакти»
const saveContacts = () => fireEvent.click(screen.getAllByRole('button', { name: 'Зберегти' })[0]);

describe('errors next to fields', () => {
  beforeEach(() => mockApi());

  test('shows every invalid field at once, marks them and focuses the first', async () => {
    render(<ContactsEditor />);
    const contacts = await loaded('Контакти');
    fireEvent.change(contacts.getByLabelText('Email'), { target: { value: 'oops' } });
    fireEvent.change(contacts.getByLabelText('Телефон (як на сайті)'), { target: { value: '' } });
    saveContacts();

    expect(await contacts.findByText('Некоректна адреса')).toBeInTheDocument();
    expect(contacts.getByText('Вкажіть телефон')).toBeInTheDocument();
    expect(contacts.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(contacts.getByLabelText('Телефон (як на сайті)')).toHaveAttribute('aria-invalid', 'true');
    expect(contacts.getByRole('alert')).toHaveTextContent('Виправте помилки у формі (2)');
    await waitFor(() => expect(contacts.getByLabelText('Email')).toHaveFocus());
    expect(putCalls()).toHaveLength(0);
  });

  test('an error disappears as soon as that field is fixed', async () => {
    render(<ContactsEditor />);
    const contacts = await loaded('Контакти');
    fireEvent.change(contacts.getByLabelText('Email'), { target: { value: 'oops' } });
    fireEvent.change(contacts.getByLabelText('Телефон (як на сайті)'), { target: { value: '' } });
    saveContacts();
    await contacts.findByText('Некоректна адреса');

    fireEvent.change(contacts.getByLabelText('Email'), { target: { value: 'ok@x.org' } });
    expect(contacts.queryByText('Некоректна адреса')).not.toBeInTheDocument();
    expect(contacts.getByLabelText('Email')).not.toHaveAttribute('aria-invalid');
    expect(contacts.getByText('Вкажіть телефон')).toBeInTheDocument();
  });

  test('field errors named by the server are shown next to those fields', async () => {
    mockApi({ putResponse: { status: 400, body: { error: 'Validation failed', issues: [{ path: 'email', message: 'Invalid email' }] } } });
    render(<ContactsEditor />);
    const contacts = await loaded('Контакти');
    fireEvent.change(contacts.getByLabelText('Email'), { target: { value: 'new@x.org' } });
    saveContacts();

    expect(await contacts.findByText('Некоректне значення')).toBeInTheDocument();
    expect(contacts.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(contacts.getByRole('alert')).toHaveTextContent('Сервер відхилив дані');
  });
});

describe('save indicator', () => {
  test('shows unsaved changes, then saved', async () => {
    mockApi();
    render(<ContactsEditor />);
    const contacts = await loaded('Контакти');
    expect(screen.queryByText('Є незбережені зміни')).not.toBeInTheDocument();

    fireEvent.change(contacts.getByLabelText('Email'), { target: { value: 'new@x.org' } });
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Є незбережені зміни');

    saveContacts();
    expect(await screen.findByText('Збережено')).toBeInTheDocument();
    expect(screen.queryByText('Є незбережені зміни')).not.toBeInTheDocument();
  });
});

describe('unsaved changes warning', () => {
  const renderAdmin = () =>
    render(
      <MemoryRouter initialEntries={['/admin/mission-vision']}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
          <Route path="/" element={<p>Публічний сайт</p>} />
        </Routes>
      </MemoryRouter>
    );

  const editMission = async () => {
    const missionUk = (await within(await screen.findByRole('group', { name: 'Місія' })).findAllByRole('textbox'))[0];
    fireEvent.change(missionUk, { target: { value: 'Змінена місія' } });
  };

  const unload = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  beforeEach(() => {
    mockApi();
    jest.spyOn(window, 'confirm');
  });
  afterEach(() => jest.restoreAllMocks());

  test('asks before leaving through the menu and stays if the user declines', async () => {
    window.confirm.mockReturnValue(false);
    renderAdmin();
    await editMission();

    fireEvent.click(screen.getByRole('link', { name: 'Команда' }));
    expect(window.confirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Місія і Візія' })).toBeInTheDocument();
  });

  test('leaves when the user confirms', async () => {
    window.confirm.mockReturnValue(true);
    renderAdmin();
    await editMission();

    fireEvent.click(screen.getByRole('link', { name: 'Команда' }));
    expect(await screen.findByRole('heading', { name: 'Команда' })).toBeInTheDocument();
  });

  test('does not ask when there is nothing unsaved', async () => {
    renderAdmin();
    await screen.findByRole('group', { name: 'Місія' });
    fireEvent.click(screen.getByRole('link', { name: 'Команда' }));
    expect(await screen.findByRole('heading', { name: 'Команда' })).toBeInTheDocument();
    expect(window.confirm).not.toHaveBeenCalled();
  });

  test('warns when closing the tab only while changes are unsaved', async () => {
    renderAdmin();
    await screen.findByRole('group', { name: 'Місія' });
    expect(unload()).toBe(false);

    await editMission();
    expect(unload()).toBe(true);
  });
});
