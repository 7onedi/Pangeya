import { render, screen } from '@testing-library/react';
import HomeProjects from './HomeProjects';
import { useLanguage } from '../../utils/i18n/LanguageContext';

jest.mock('../../utils/i18n/LanguageContext');
jest.mock('../../utils/content/ContentContext', () => ({
  useContent: () => ({
    projects: [
      { id: 1, title: { uk: 'З Google Drive', en: 'With Drive' }, image: '/a.jpg', downloadUrl: 'https://drive.google.com/file/d/1/view' },
      { id: 2, title: { uk: 'Без файлу', en: 'No file' }, image: '/b.jpg', downloadUrl: '' },
      { id: 3, title: { uk: 'Старе посилання', en: 'Legacy link' }, image: '/c.jpg', downloadUrl: '/downloads/old.pdf' },
    ],
  }),
}));

beforeEach(() => useLanguage.mockReturnValue({ language: 'uk', t: (key) => key }));

test('кнопка «Завантажити» є лише в проєкта з робочим посиланням', () => {
  render(<HomeProjects />);
  expect(screen.getAllByText('Без файлу')).toHaveLength(1);
  const buttons = screen.getAllByRole('link', { name: /завантажити/i });
  expect(buttons).toHaveLength(1);
  expect(buttons[0]).toHaveAttribute('href', 'https://drive.google.com/file/d/1/view');
});

test('посилання відкривається в новій вкладці безпечно', () => {
  render(<HomeProjects />);
  const button = screen.getByRole('link', { name: /завантажити/i });
  expect(button).toHaveAttribute('target', '_blank');
  expect(button).toHaveAttribute('rel', expect.stringContaining('noopener'));
});
