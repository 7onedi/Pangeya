import { render, screen } from '@testing-library/react';
import HomeTeam from '../HomeTeam';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
let mockMembers;
jest.mock('../../../utils/content/ContentContext', () => ({ useContent: () => ({ teamMembers: mockMembers }) }));
jest.mock('../../shared/Section', () => ({ children }) => <div>{children}</div>);

beforeEach(() => {
  mockMembers = [
    { id: 1, name: { uk: 'Анна', en: 'Anna' }, position: { uk: 'Координатор', en: 'Coordinator' }, photo: '/a.jpg', socialLinks: [] },
    { id: 2, name: { uk: 'Богдан', en: '' }, position: { uk: 'Дизайнер', en: '' }, photo: '/b.jpg', socialLinks: [] },
    { id: 3, name: 'Віка', position: 'PR', photo: '/c.jpg', socialLinks: [] }, // старий запис-рядок
  ];
});

test('українською: ім’я і посада українські', () => {
  useLanguage.mockReturnValue({ language: 'uk' });
  render(<HomeTeam />);
  expect(screen.getByText('Анна')).toBeInTheDocument();
  expect(screen.getByText('Координатор')).toBeInTheDocument();
  expect(screen.getByAltText('Анна')).toBeInTheDocument();
});

test('англійською: переклад, а без перекладу українська; рядки зі старих записів без змін', () => {
  useLanguage.mockReturnValue({ language: 'en' });
  render(<HomeTeam />);
  expect(screen.getByText('Anna')).toBeInTheDocument();
  expect(screen.getByText('Coordinator')).toBeInTheDocument();
  expect(screen.getByText('Богдан')).toBeInTheDocument(); // en порожній
  expect(screen.getByText('Дизайнер')).toBeInTheDocument();
  expect(screen.getByText('Віка')).toBeInTheDocument();
  expect(screen.getByText('PR')).toBeInTheDocument();
});
