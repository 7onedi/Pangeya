import { render, screen } from '@testing-library/react';
import HomeProjects from '../HomeProjects';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
let mockProjects;
jest.mock('../../../utils/content/ContentContext', () => ({
  useContent: () => ({ projects: mockProjects }),
}));

const FEW = [
  { id: 1, title: { uk: 'З Google Drive', en: 'With Drive' }, image: '/a.jpg', downloadUrl: 'https://drive.google.com/file/d/1/view' },
  { id: 2, title: { uk: 'Без файлу', en: 'No file' }, image: '/b.jpg', downloadUrl: '' },
  { id: 3, title: { uk: 'Старе посилання', en: 'Legacy link' }, image: '/c.jpg', downloadUrl: '/downloads/old.pdf' },
];
const many = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, title: { uk: `Проєкт ${i + 1}`, en: `Project ${i + 1}` }, image: '/a.jpg', downloadUrl: `https://example.org/${i + 1}` }));

beforeEach(() => {
  mockProjects = FEW;
  useLanguage.mockReturnValue({ language: 'uk', t: (key) => key });
});
afterEach(() => jest.restoreAllMocks());

test('кнопка «Перейти» є лише в проєкта з робочим посиланням', () => {
  render(<HomeProjects />);
  expect(screen.getAllByText('Без файлу')).toHaveLength(1);
  const buttons = screen.getAllByRole('link', { name: /перейти/i });
  expect(buttons).toHaveLength(1);
  expect(buttons[0]).toHaveAttribute('href', 'https://drive.google.com/file/d/1/view');
});

test('посилання відкривається в новій вкладці безпечно', () => {
  render(<HomeProjects />);
  const button = screen.getByRole('link', { name: /перейти/i });
  expect(button).toHaveAttribute('target', '_blank');
  expect(button).toHaveAttribute('rel', expect.stringContaining('noopener'));
});

test('кнопка називається «Перейти», а не «Завантажити»', () => {
  render(<HomeProjects />);
  expect(screen.queryByText(/завантажити/i)).toBeNull();
  expect(screen.getByText('ПЕРЕЙТИ')).toBeInTheDocument();
});

test('англійською кнопка «GO TO»', () => {
  useLanguage.mockReturnValue({ language: 'en', t: (key) => key });
  render(<HomeProjects />);
  expect(screen.getByRole('link', { name: /go to/i })).toBeInTheDocument();
});

test('до 8 проєктів: усі в 2 рядки, без стрілок і дублів', () => {
  mockProjects = many(8);
  const { container } = render(<HomeProjects />);
  expect(container.querySelector('.projects-grid')).toBeNull();
  expect(screen.getByRole('region', { name: 'Проєкти' })).toBeInTheDocument();
  expect(container.querySelectorAll('.carousel-column')).toHaveLength(4); // 4 колонки по 2 картки
  expect(screen.getAllByText(/^Проєкт \d$/)).toHaveLength(8);
  expect(screen.queryByRole('button', { name: /проєкти/i })).toBeNull();
});

test('більше 8 проєктів: усі картки на місці, без сторінок', () => {
  mockProjects = many(9);
  render(<HomeProjects />);
  expect(screen.getByText('Проєкт 9')).toBeInTheDocument();
  expect(screen.queryByLabelText(/Go to page/)).toBeNull();
});

test('посилання на презентацію мовою відвідувача, а без англійського береться українське', () => {
  mockProjects = [
    { id: 1, title: { uk: 'Два', en: 'Two' }, image: '/a.jpg', downloadUrl: { uk: 'https://drive.google.com/uk', en: 'https://drive.google.com/en' } },
    { id: 2, title: { uk: 'Один', en: 'One' }, image: '/b.jpg', downloadUrl: { uk: 'https://drive.google.com/only-uk', en: '' } },
  ];
  const { unmount } = render(<HomeProjects />);
  expect(screen.getAllByRole('link', { name: /перейти/i }).map((a) => a.getAttribute('href'))).toEqual([
    'https://drive.google.com/uk',
    'https://drive.google.com/only-uk',
  ]);
  unmount();
  useLanguage.mockReturnValue({ language: 'en', t: (key) => key });
  render(<HomeProjects />);
  expect(screen.getAllByRole('link', { name: /go to/i }).map((a) => a.getAttribute('href'))).toEqual([
    'https://drive.google.com/en',
    'https://drive.google.com/only-uk',
  ]);
});

test('{ uk, en } без жодного робочого посилання: кнопки немає', () => {
  mockProjects = [{ id: 1, title: { uk: 'Пусто', en: 'Empty' }, image: '/a.jpg', downloadUrl: { uk: '', en: '' } }];
  render(<HomeProjects />);
  expect(screen.queryByRole('link', { name: /перейти/i })).toBeNull();
});
