import { act, fireEvent, render, screen } from '@testing-library/react';
import HomeGallery from '../HomeGallery';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
let mockPages;
jest.mock('../../../utils/content/ContentContext', () => ({
  useContent: () => ({ galleryPages: mockPages }),
}));

const ONE_PAGE = [
  [
    { id: 1, type: 'image', src: '/a.webp', alt: { uk: 'Концерт', en: 'Concert' }, gridArea: '1 / 1 / 2 / 2' },
    { id: 2, type: 'image', src: '/b.webp', alt: 'Старий формат', gridArea: '1 / 2 / 2 / 3' },
  ],
];
const photo = (id, alt) => ({ id, type: 'image', src: `/${id}.webp`, alt, gridArea: '1 / 1 / 2 / 2' });
const THREE_PAGES = [[photo(1, 'Сторінка A')], [photo(2, 'Сторінка B')], [photo(3, 'Сторінка C')]];

beforeEach(() => {
  mockPages = ONE_PAGE;
});

test.each([['uk', 'Концерт'], ['en', 'Concert']])('alt береться за мовою %s', (language, text) => {
  useLanguage.mockReturnValue({ language });
  render(<HomeGallery />);
  expect(screen.getByAltText(text)).toBeInTheDocument();
  expect(screen.getByAltText('Старий формат')).toBeInTheDocument();
});

describe('mobile', () => {
  beforeEach(() => {
    useLanguage.mockReturnValue({ language: 'uk' });
    window.matchMedia = (query) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} });
  });
  afterEach(() => delete window.matchMedia);

  test('сторінка ділиться на два слайди, точки і стрілки перемикають їх', () => {
    const { container } = render(<HomeGallery />);
    expect(container.querySelector('.gallery-masonry-mobile')).not.toBeNull();
    // сторінка з двох фото в колонках 1 і 2: лівий слайд має обидва, правий порожній
    expect(screen.getAllByRole('button', { name: /Go to gallery page/ })).toHaveLength(2);
    expect(screen.getByAltText('Концерт')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next gallery page' }));
    expect(screen.queryByAltText('Концерт')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next gallery page' })); // зациклення
    expect(screen.getByAltText('Концерт')).toBeInTheDocument();
  });

  test('свайп вліво гортає вперед', () => {
    const { container } = render(<HomeGallery />);
    const grid = container.querySelector('.gallery-masonry');
    fireEvent.touchStart(grid, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(grid, { changedTouches: [{ clientX: 100 }] });
    expect(screen.queryByAltText('Концерт')).toBeNull();
  });
});

describe('автоперегортування', () => {
  beforeEach(() => {
    mockPages = THREE_PAGES;
    useLanguage.mockReturnValue({ language: 'uk' });
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  test('кожні 5 с показує наступну сторінку і зациклюється', () => {
    render(<HomeGallery />);
    expect(screen.getByAltText('Сторінка A')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(4999));
    expect(screen.getByAltText('Сторінка A')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(screen.getByAltText('Сторінка B')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByAltText('Сторінка C')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByAltText('Сторінка A')).toBeInTheDocument();
  });

  test('кліки по стрілках не зупиняють і не зсувають таймер', () => {
    render(<HomeGallery />);
    act(() => jest.advanceTimersByTime(4000));
    fireEvent.click(screen.getByRole('button', { name: 'Next gallery page' }));
    expect(screen.getByAltText('Сторінка B')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByAltText('Сторінка C')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByAltText('Сторінка A')).toBeInTheDocument();
  });

  test('наведення миші й фокус на стрілці не ставлять на паузу', () => {
    render(<HomeGallery />);
    const next = screen.getByRole('button', { name: 'Next gallery page' });
    fireEvent.pointerEnter(next, { pointerType: 'mouse' });
    next.focus();
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByAltText('Сторінка B')).toBeInTheDocument();
  });

  test('поки відкрите фото, не перегортає; після закриття відлік іде далі', () => {
    render(<HomeGallery />);
    fireEvent.click(screen.getByRole('button', { name: /View Сторінка A/ }));
    act(() => jest.advanceTimersByTime(30000));
    fireEvent.click(screen.getByRole('button', { name: 'Close lightbox' }));
    expect(screen.getByAltText('Сторінка A')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByAltText('Сторінка B')).toBeInTheDocument();
  });

  test('одна сторінка: нічого не перегортається', () => {
    mockPages = ONE_PAGE;
    render(<HomeGallery />);
    act(() => jest.advanceTimersByTime(30000));
    expect(screen.getByAltText('Концерт')).toBeInTheDocument();
  });
});
