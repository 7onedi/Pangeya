import { act, render, screen } from '@testing-library/react';
import HomePartners from '../HomePartners';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
let mockPartners;
jest.mock('../../../utils/content/ContentContext', () => ({
  useContent: () => ({ partners: mockPartners }),
}));
jest.mock('../../shared/Section', () => ({ children, id }) => <section id={id}>{children}</section>);

const partners = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `P${i + 1}`, logo: `/p${i + 1}.png`, url: `https://p${i + 1}.org/`, altText: `Логотип ${i + 1}` }));

// jsdom не має розкладки: слайд 100 px + відступ 20 px, вікно 300 px
const mockLayout = (viewport) => {
  jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(viewport);
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function offsetLeft() {
    return Array.prototype.indexOf.call(this.parentNode.children, this) * 120;
  });
};

beforeEach(() => {
  useLanguage.mockReturnValue({ language: 'uk' });
  mockPartners = partners(6);
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('усі логотипи досяжні з першого: перший не обрізаний, посилання відкриваються безпечно', () => {
  mockLayout(300);
  render(<HomePartners />);
  const links = screen.getAllByRole('link');
  expect(links.map((a) => a.getAttribute('href'))).toEqual(mockPartners.map((p) => p.url));
  expect(links[0]).toHaveAttribute('target', '_blank');
  expect(links[0]).toHaveAttribute('rel', expect.stringContaining('noopener'));
});

test('логотипи не вміщаються: безкінечна карусель зі стрілками і дублями', () => {
  mockLayout(300);
  const { container } = render(<HomePartners />);
  expect(screen.getByRole('button', { name: 'Наступні партнери' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Попередні партнери' })).toBeInTheDocument();
  expect(container.querySelectorAll('.partner-item')).toHaveLength(18); // 3 копії по 6
  expect(container.querySelectorAll('a[tabindex="-1"]')).toHaveLength(12); // у дублів немає Tab-фокусу
});

test('кожні 5 с карусель гортає сама', () => {
  jest.useFakeTimers();
  mockLayout(300);
  render(<HomePartners />);
  const track = screen.getByRole('region', { name: 'Партнери' });
  track.scrollBy = jest.fn();
  act(() => jest.advanceTimersByTime(5000));
  expect(track.scrollBy).toHaveBeenCalledWith({ left: 240, behavior: 'smooth' });
});

test('усі логотипи вміщаються: статичний ряд без стрілок і автогортання', () => {
  jest.useFakeTimers();
  mockLayout(1000);
  mockPartners = partners(3);
  const { container } = render(<HomePartners />);
  expect(screen.queryByRole('button')).toBeNull();
  expect(container.querySelectorAll('.partner-item')).toHaveLength(3);
  const track = screen.getByRole('region', { name: 'Партнери' });
  track.scrollBy = jest.fn();
  act(() => jest.advanceTimersByTime(30000));
  expect(track.scrollBy).not.toHaveBeenCalled();
});

test('англійські підписи для скрінрідерів', () => {
  useLanguage.mockReturnValue({ language: 'en' });
  mockLayout(300);
  render(<HomePartners />);
  expect(screen.getByRole('region', { name: 'Partners' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next partners' })).toBeInTheDocument();
});
