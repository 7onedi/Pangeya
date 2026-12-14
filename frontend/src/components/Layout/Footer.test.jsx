import { render, screen } from '@testing-library/react';
import Footer from './Footer';
import { useLanguage } from '../../utils/i18n/LanguageContext';

jest.mock('../../utils/i18n/LanguageContext');
let mockContact;
jest.mock('../../utils/content/ContentContext', () => ({
  useContent: () => ({
    contact: mockContact,
    // соцмережі в футері більше не показуються
    socialMedia: [{ name: 'Facebook', url: 'https://facebook.com/x' }],
  }),
}));

const BASE = { email: 'info@example.org', phone: '+38 000', whatsappUrl: 'https://wa.me/38000', telegramUrl: 'https://t.me/x' };
const ADDRESS = { uk: 'вул. Хрещатик, 1\nКиїв', en: '1 Khreshchatyk St\nKyiv' };

beforeEach(() => {
  mockContact = { ...BASE, address: ADDRESS };
  useLanguage.mockReturnValue({ language: 'uk' });
});

test('замість соцмереж: напис «Адреса» і текст адреси з адмінки', () => {
  const { container } = render(<Footer />);
  expect(screen.getByText('Адреса:')).toBeInTheDocument();
  expect(container.querySelector('.footer-address').textContent).toBe(ADDRESS.uk);
  expect(screen.queryByText(/Соціальні мережі/)).toBeNull();
  expect(screen.queryByLabelText('Facebook')).toBeNull();
});

test('англійською: «Address» і англійський текст', () => {
  useLanguage.mockReturnValue({ language: 'en' });
  const { container } = render(<Footer />);
  expect(screen.getByText('Address:')).toBeInTheDocument();
  expect(container.querySelector('.footer-address').textContent).toBe(ADDRESS.en);
});

test('якщо для мови немає тексту, показується друга мова', () => {
  mockContact = { ...BASE, address: { uk: 'вул. Хрещатик, 1', en: '' } };
  useLanguage.mockReturnValue({ language: 'en' });
  const { container } = render(<Footer />);
  expect(container.querySelector('.footer-address').textContent).toBe('вул. Хрещатик, 1');
});

test.each([[undefined], [{ uk: '', en: '' }], [{ uk: '  ', en: '' }]])('без адреси (%j) блок не показується', (address) => {
  mockContact = { ...BASE, address };
  render(<Footer />);
  expect(screen.queryByText('Адреса:')).toBeNull();
  expect(screen.getByText('info@example.org')).toBeInTheDocument(); // решта футера на місці
});
