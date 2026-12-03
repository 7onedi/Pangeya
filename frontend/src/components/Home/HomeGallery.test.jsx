import { render, screen } from '@testing-library/react';
import HomeGallery from './HomeGallery';
import { useLanguage } from '../../utils/i18n/LanguageContext';

jest.mock('../../utils/i18n/LanguageContext');
jest.mock('../../utils/content/ContentContext', () => ({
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
