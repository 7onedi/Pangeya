import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import TeamEditor from '../TeamEditor';
import ProjectsEditor from '../ProjectsEditor';
import PartnersEditor from '../PartnersEditor';
import TagsEditor from '../TagsEditor';

const TEAM = [
  { id: 1, name: { uk: 'Анна', en: 'Anna' }, position: { uk: 'Координатор', en: 'Coordinator' }, photo: '/uploads/team/a.webp', socialLinks: [{ type: 'facebook', url: 'https://facebook.com/anna' }] },
  { id: 2, name: { uk: 'Богдан', en: '' }, position: { uk: 'Дизайнер', en: '' }, photo: '/uploads/team/b.webp', socialLinks: [] },
];
const PROJECTS = [
  { id: 1, title: { uk: 'Проєкт Один', en: 'Project One' }, image: '/uploads/pangeya/p1.jpg', downloadUrl: '/downloads/one.pdf' },
  { id: 2, title: { uk: 'Проєкт Два', en: 'Project Two' }, image: '/uploads/pangeya/p2.jpg', downloadUrl: 'https://drive.google.com/file/d/2/view' },
];
const PARTNERS = [{ id: 1, name: 'VinSmart', logo: '/uploads/partners/v.webp', url: 'https://vinsmart.org/', altText: 'VinSmart logo' }];
const TAGS = [{ id: 1, text: '#pangeya', url: 'https://facebook.com/hashtag/pangeya' }];
const CONTENT = { team: TEAM, projects: PROJECTS, partners: PARTNERS, tags: TAGS };

const NEW_PATH = '/uploads/team/new-photo.webp';

const mockApi = ({ uploadStatus = 200, putStatus = 200, deleteStatus = 200, content = CONTENT } = {}) => {
  global.fetch = jest.fn(async (url, options = {}) => {
    const res = (status, body = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
    if (url.endsWith('/api/content')) return res(200, content);
    if (options.method === 'PUT') return res(putStatus);
    if (options.method === 'POST' && url.includes('/api/admin/media')) {
      return uploadStatus === 200 ? res(200, { path: NEW_PATH, w: 10, h: 10, size: 5 }) : res(uploadStatus);
    }
    if (options.method === 'DELETE') return res(deleteStatus);
    throw new Error(`unexpected fetch ${options.method || 'GET'} ${url}`);
  });
};

const calls = (method) => global.fetch.mock.calls.filter(([, o]) => o?.method === method);
const putBody = () => JSON.parse(calls('PUT').at(-1)[1].body);
const deletedPaths = () => calls('DELETE').map(([url]) => decodeURIComponent(new URL(url, 'http://x').searchParams.get('path')));

const items = () => screen.getAllByRole('listitem');
const item = (i) => within(items()[i]);
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
const pickFile = (scope, label, file) => fireEvent.change(scope.getByLabelText(label), { target: { files: [file] } });
const image = (name = 'p.png', type = 'image/png') => new File(['x'], name, { type });

const renderEditor = async (Editor, api, waitFor_) => {
  mockApi(api);
  render(<Editor />);
  await screen.findByText(waitFor_);
};

// Поле двомовної групи (Ім’я, Посада) в елементі списку
const lang = (it, group, label = 'Українська (UK)') => within(it.getByRole('group', { name: group })).getByLabelText(label);

describe('Team', () => {
  const open = (api) => renderEditor(TeamEditor, api, /Анна/);

  test('lists members in order with their data', async () => {
    await open();
    expect(items()).toHaveLength(2);
    expect(lang(item(0), 'Ім’я')).toHaveValue('Анна');
    expect(lang(item(0), 'Ім’я', 'English (EN)')).toHaveValue('Anna');
    expect(lang(item(1), 'Посада')).toHaveValue('Дизайнер');
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
  });

  test('adds a member with an uploaded photo; new id = max + 1', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Додати учасника' }));
    expect(items()).toHaveLength(3);
    fireEvent.change(lang(item(2), 'Ім’я'), { target: { value: '  Віка ' } });
    fireEvent.change(lang(item(2), 'Ім’я', 'English (EN)'), { target: { value: 'Vika' } });
    fireEvent.change(lang(item(2), 'Посада'), { target: { value: 'PR' } });
    pickFile(item(2), 'Фото', image());
    await waitFor(() => expect(item(2).getByText('Замінити')).toBeInTheDocument());

    const [url, options] = calls('POST')[0];
    expect(url).toMatch(/\/api\/admin\/media\?folder=team$/);
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.headers?.['Content-Type']).toBeUndefined(); // boundary додає браузер

    save();
    expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
    expect(putBody()).toEqual([...TEAM, { id: 3, name: { uk: 'Віка', en: 'Vika' }, position: { uk: 'PR', en: '' }, photo: NEW_PATH, socialLinks: [] }]);
  });

  test('does not save an incomplete member and says which one', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Додати учасника' }));
    save();
    expect(await item(2).findByText('Вкажіть ім’я українською')).toBeInTheDocument();
    expect(lang(item(2), 'Ім’я')).toHaveAttribute('aria-invalid', 'true');
    expect(item(2).getByText('Вкажіть посаду українською')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Виправте помилки у формі');
    expect(calls('PUT')).toHaveLength(0);
  });

  test('moves a member up; first one cannot go up', async () => {
    await open();
    expect(item(0).getByRole('button', { name: 'Підняти вище' })).toBeDisabled();
    fireEvent.click(item(1).getByRole('button', { name: 'Підняти вище' }));
    expect(lang(item(0), 'Ім’я')).toHaveValue('Богдан');
    save();
    await screen.findByRole('status');
    expect(putBody().map((m) => m.id)).toEqual([2, 1]);
  });

  test('delete needs confirmation, can be cancelled, and cleans up the photo after saving', async () => {
    await open({ deleteStatus: 409 }); // 409 від сервера (файл ще десь використовується) не показуємо як помилку
    fireEvent.click(item(1).getByRole('button', { name: 'Видалити' }));
    fireEvent.click(item(1).getByRole('button', { name: 'Скасувати' }));
    expect(items()).toHaveLength(2);

    fireEvent.click(item(1).getByRole('button', { name: 'Видалити' }));
    expect(item(1).getByText('Видалити?')).toBeInTheDocument();
    fireEvent.click(item(1).getByRole('button', { name: 'Так, видалити' }));
    expect(items()).toHaveLength(1);
    expect(calls('DELETE')).toHaveLength(0); // до збереження файл не чіпаємо

    save();
    expect(await screen.findByRole('status')).toHaveTextContent('Збережено');
    expect(putBody()).toEqual([TEAM[0]]);
    await waitFor(() => expect(deletedPaths()).toEqual(['/uploads/team/b.webp']));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('replacing a photo removes the old file after saving', async () => {
    await open();
    pickFile(item(0), 'Фото', image());
    await waitFor(() => expect(item(0).getByRole('img')).toHaveAttribute('src', NEW_PATH));
    save();
    await screen.findByRole('status');
    await waitFor(() => expect(deletedPaths()).toEqual(['/uploads/team/a.webp']));
  });

  test('old records with plain-string name and position open as Ukrainian text and are not dirty', async () => {
    const legacy = [{ id: 1, name: 'Анна', position: 'Координатор', photo: '/uploads/team/a.webp', socialLinks: [] }];
    mockApi({ content: { team: legacy } });
    render(<TeamEditor />);
    await screen.findByText(/Анна/);
    expect(lang(item(0), 'Ім’я')).toHaveValue('Анна');
    expect(lang(item(0), 'Ім’я', 'English (EN)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
    fireEvent.change(lang(item(0), 'Ім’я', 'English (EN)'), { target: { value: 'Anna' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[0]).toMatchObject({ name: { uk: 'Анна', en: 'Anna' }, position: { uk: 'Координатор', en: '' } });
  });

  test('social links: shown, edited, added and removed', async () => {
    await open();
    expect(item(0).getByDisplayValue('https://facebook.com/anna')).toBeInTheDocument();
    fireEvent.change(item(0).getByLabelText('Посилання'), { target: { value: 'https://facebook.com/anna.new' } });
    fireEvent.click(item(0).getByRole('button', { name: 'Додати посилання' }));
    const rows = item(0).getAllByLabelText('Тип');
    fireEvent.change(rows[1], { target: { value: 'email' } });
    fireEvent.change(item(0).getByLabelText('Email'), { target: { value: 'anna@x.org' } });
    fireEvent.click(item(1).getByRole('button', { name: 'Додати посилання' }));
    fireEvent.change(item(1).getByLabelText('Посилання'), { target: { value: 'https://t.me/bohdan' } });
    fireEvent.change(item(1).getByLabelText('Тип'), { target: { value: 'telegram' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[0].socialLinks).toEqual([
      { type: 'facebook', url: 'https://facebook.com/anna.new' },
      { type: 'email', url: 'mailto:anna@x.org' },
    ]);
    expect(putBody()[1].socialLinks).toEqual([{ type: 'telegram', url: 'https://t.me/bohdan' }]);
  });

  test('social links: existing links are kept when only other fields change', async () => {
    await open();
    fireEvent.change(lang(item(0), 'Посада'), { target: { value: 'Лідер' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[0].socialLinks).toEqual(TEAM[0].socialLinks);
  });

  test('social links: «Прибрати» видаляє посилання', async () => {
    await open();
    fireEvent.click(item(0).getByRole('button', { name: 'Прибрати' }));
    save();
    await screen.findByRole('status');
    expect(putBody()[0].socialLinks).toEqual([]);
  });

  test('social links: не https-посилання і некоректний email не зберігаються', async () => {
    await open();
    fireEvent.change(item(0).getByLabelText('Посилання'), { target: { value: 'javascript:alert(1)' } });
    save();
    expect(await screen.findByText(/некоректне \(має починатися з https/)).toBeInTheDocument();
    expect(calls('PUT')).toHaveLength(0);
    fireEvent.change(item(0).getByLabelText('Тип'), { target: { value: 'email' } });
    fireEvent.change(item(0).getByLabelText('Email'), { target: { value: 'not-an-email' } });
    save();
    expect(await screen.findByText('Некоректний email у соцмережах')).toBeInTheDocument();
    expect(calls('PUT')).toHaveLength(0);
  });

  test('photo upload: client-side checks and server error messages', async () => {
    await open({ uploadStatus: 415 });
    const big = new File([new ArrayBuffer(11 * 1024 * 1024)], 'big.png', { type: 'image/png' });
    pickFile(item(0), 'Фото', big);
    expect(await item(0).findByRole('alert')).toHaveTextContent('Файл завеликий');
    expect(calls('POST')).toHaveLength(0); // великий файл на сервер не йде

    pickFile(item(0), 'Фото', image('a.gif', 'image/gif'));
    await waitFor(() => expect(item(0).getByRole('alert')).toHaveTextContent('JPEG, PNG або WebP'));
    expect(calls('POST')).toHaveLength(0);

    pickFile(item(0), 'Фото', image());
    await waitFor(() => expect(item(0).getByRole('alert')).toHaveTextContent('Формат не підтримується'));
    expect(calls('POST')).toHaveLength(1);
  });

  test('shows a session-expired message on 401 and keeps the edits', async () => {
    await open({ putStatus: 401 });
    fireEvent.change(lang(item(0), 'Посада'), { target: { value: 'Нова посада' } });
    save();
    expect(await screen.findByRole('alert')).toHaveTextContent('Сесія завершилась');
    expect(lang(item(0), 'Посада')).toHaveValue('Нова посада');
  });
});

describe('Projects', () => {
  const open = () => renderEditor(ProjectsEditor, undefined, /Проєкт Один/);

  test('legacy /downloads link shows a warning but does not block saving other changes', async () => {
    await open();
    expect(item(0).getByText(/старе посилання не працює/)).toBeInTheDocument();
    expect(item(1).queryByText(/старе посилання не працює/)).not.toBeInTheDocument();
    fireEvent.change(item(1).getByLabelText('English (EN)'), { target: { value: ' Project 2 ' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[1].title).toEqual({ uk: 'Проєкт Два', en: 'Project 2' });
    expect(putBody()[0].downloadUrl).toEqual({ uk: '/downloads/one.pdf', en: '' });
  });

  test('presentation link is optional: a project without it saves with an empty link', async () => {
    await open();
    fireEvent.change(item(1).getByLabelText(/Посилання на презентацію українською/), { target: { value: '' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[1].downloadUrl).toEqual({ uk: '', en: '' });
  });

  test('requires both languages and a valid link', async () => {
    await open();
    fireEvent.change(item(1).getByLabelText('English (EN)'), { target: { value: '' } });
    save();
    expect(await item(1).findByText('Заповніть англійську назву')).toBeInTheDocument();

    fireEvent.change(item(1).getByLabelText('English (EN)'), { target: { value: 'Project Two' } });
    fireEvent.change(item(1).getByLabelText(/Посилання на презентацію українською/), { target: { value: 'drive.google.com/x' } });
    save();
    expect(await item(1).findByText('Посилання некоректне (має починатися з https://)')).toBeInTheDocument();
    expect(calls('PUT')).toHaveLength(0);
  });

  test('presentation links per language: the English one is saved separately and can be empty', async () => {
    await open();
    fireEvent.change(item(0).getByLabelText(/Посилання на презентацію англійською/), { target: { value: 'https://drive.google.com/file/d/1-en/view' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[0].downloadUrl).toEqual({ uk: '/downloads/one.pdf', en: 'https://drive.google.com/file/d/1-en/view' });
    expect(putBody()[1].downloadUrl).toEqual({ uk: 'https://drive.google.com/file/d/2/view', en: '' });
  });

  test('an invalid English presentation link is not saved', async () => {
    await open();
    fireEvent.change(item(1).getByLabelText(/Посилання на презентацію англійською/), { target: { value: 'javascript:alert(1)' } });
    save();
    expect(await item(1).findByText('Посилання некоректне (має починатися з https://)')).toBeInTheDocument();
    expect(calls('PUT')).toHaveLength(0);
  });

  test('a new project goes to the projects folder and saves with a Drive link', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Додати проєкт' }));
    const n = 2;
    fireEvent.change(item(n).getByLabelText('Українська (UK)'), { target: { value: 'Новий' } });
    fireEvent.change(item(n).getByLabelText('English (EN)'), { target: { value: 'New' } });
    pickFile(item(n), 'Зображення', image());
    await waitFor(() => expect(item(n).getByText('Замінити')).toBeInTheDocument());
    expect(calls('POST')[0][0]).toMatch(/folder=projects$/);
    fireEvent.change(item(n).getByLabelText(/Посилання на презентацію українською/), { target: { value: 'https://drive.google.com/file/d/3/view' } });
    fireEvent.change(item(n).getByLabelText(/Посилання на презентацію англійською/), { target: { value: 'https://drive.google.com/file/d/3-en/view' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[2]).toEqual({ id: 3, title: { uk: 'Новий', en: 'New' }, image: NEW_PATH, downloadUrl: { uk: 'https://drive.google.com/file/d/3/view', en: 'https://drive.google.com/file/d/3-en/view' } });
  });
});

describe('Partners', () => {
  const open = () => renderEditor(PartnersEditor, undefined, /VinSmart/);

  test('a new partner needs a logo, a site and a logo description', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Додати партнера' }));
    fireEvent.change(item(1).getByLabelText('Назва'), { target: { value: 'Acme' } });
    save();
    expect(await item(1).findByText('Завантажте логотип')).toBeInTheDocument();

    pickFile(item(1), 'Логотип', image());
    await waitFor(() => expect(item(1).getByText('Замінити')).toBeInTheDocument());
    expect(calls('POST')[0][0]).toMatch(/folder=partners$/);
    fireEvent.change(item(1).getByLabelText('Сайт партнера'), { target: { value: 'https://acme.org' } });
    save();
    expect(await item(1).findByText(/Вкажіть опис логотипу/)).toBeInTheDocument();

    fireEvent.change(item(1).getByLabelText('Опис логотипу (alt)'), { target: { value: 'Acme logo' } });
    save();
    await screen.findByRole('status');
    expect(putBody()[1]).toEqual({ id: 2, name: 'Acme', logo: NEW_PATH, url: 'https://acme.org', altText: 'Acme logo' });
  });
});

describe('Tags', () => {
  const open = () => renderEditor(TagsEditor, undefined, /#pangeya/);

  test('adds a tag and validates the link', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Додати тег' }));
    fireEvent.change(item(1).getByLabelText('Текст'), { target: { value: ' #eco ' } });
    fireEvent.change(item(1).getByLabelText('Посилання'), { target: { value: 'javascript:alert(1)' } });
    save();
    expect(await item(1).findByText('Посилання некоректне (має починатися з https://)')).toBeInTheDocument();
    expect(calls('PUT')).toHaveLength(0);

    fireEvent.change(item(1).getByLabelText('Посилання'), { target: { value: 'https://facebook.com/hashtag/eco' } });
    save();
    await screen.findByRole('status');
    expect(putBody()).toEqual([...TAGS, { id: 2, text: '#eco', url: 'https://facebook.com/hashtag/eco' }]);
  });

  test('an empty list shows a hint, not an error', async () => {
    mockApi();
    global.fetch.mockImplementation(async (url) => ({ ok: true, status: 200, json: async () => (url.endsWith('/api/content') ? { tags: [] } : {}) }));
    render(<TagsEditor />);
    expect(await screen.findByText('Список порожній.')).toBeInTheDocument();
  });
});
