import { fireEvent, render, screen } from '@testing-library/react';
import HomeGallery from '../HomeGallery';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
jest.mock('../../../utils/content/ContentContext', () => ({
  useContent: () => ({
    galleryPages: [
      [
        { id: 1, type: 'image', src: '/a.webp', alt: { uk: 'Концерт', en: 'Concert' }, gridArea: '1 / 1 / 2 / 2' },
        { id: 2, type: 'image', src: '/b.webp', alt: 'Старий формат', gridArea: '1 / 2 / 2 / 3' },
      ],
    ],
  }),
}));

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
