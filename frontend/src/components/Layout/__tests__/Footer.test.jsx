import { render, screen } from '@testing-library/react';
import Footer from '../Footer';
import { useLanguage } from '../../../utils/i18n/LanguageContext';

jest.mock('../../../utils/i18n/LanguageContext');
let mockContact;
jest.mock('../../../utils/content/ContentContext', () => ({
  useContent: () => ({ contact: mockContact }),
}));

const BASE = { emails: ['info@example.org', 'second@example.org'], phones: ['+38 (000) 111-22-33', '+38 044 000'] };
const ADDRESSES = [
  { uk: 'вул. Хрещатик, 1\nКиїв', en: '1 Khreshchatyk St\nKyiv' },
  { uk: 'вул. Сагайдачного, 5', en: '' },
];

beforeEach(() => {
  mockContact = { ...BASE, addresses: ADDRESSES };
  useLanguage.mockReturnValue({ language: 'uk' });
});

test('показує всі email, телефони (tel:) і адреси', () => {
  const { container } = render(<Footer />);
  expect(screen.getByText('info@example.org')).toHaveAttribute('href', 'mailto:info@example.org');
  expect(screen.getByText('second@example.org')).toHaveAttribute('href', 'mailto:second@example.org');
  expect(screen.getByText('+38 (000) 111-22-33')).toHaveAttribute('href', 'tel:+380001112233');
  expect(screen.getByText('+38 044 000')).toHaveAttribute('href', 'tel:+38044000');
  expect(screen.getByText('Адреса:')).toBeInTheDocument();
  const texts = [...container.querySelectorAll('.footer-address')].map((n) => n.textContent);
  expect(texts).toEqual(['вул. Хрещатик, 1\nКиїв', 'вул. Сагайдачного, 5']);
});

test('англійською: Address, англійський текст, а якщо його немає — українська', () => {
  useLanguage.mockReturnValue({ language: 'en' });
  const { container } = render(<Footer />);
  expect(screen.getByText('Address:')).toBeInTheDocument();
  expect(screen.getByText('Phone:')).toBeInTheDocument();
  expect([...container.querySelectorAll('.footer-address')].map((n) => n.textContent)).toEqual(['1 Khreshchatyk St\nKyiv', 'вул. Сагайдачного, 5']);
});

test('старий запис (email, phone, address по одному) теж показується', () => {
  mockContact = { email: 'old@example.org', phone: '+38 000', address: { uk: 'Стара адреса', en: '' } };
  const { container } = render(<Footer />);
  expect(screen.getByText('old@example.org')).toBeInTheDocument();
  expect(screen.getByText('+38 000')).toBeInTheDocument();
  expect(container.querySelector('.footer-address').textContent).toBe('Стара адреса');
});

test.each([[{ ...BASE }], [{ ...BASE, addresses: [{ uk: '  ', en: '' }] }]])('без адрес (%j) блок не показується', (contact) => {
  mockContact = contact;
  render(<Footer />);
  expect(screen.queryByText('Адреса:')).toBeNull();
  expect(screen.getByText('info@example.org')).toBeInTheDocument();
});

test('порожні списки ховають свої блоки', () => {
  mockContact = { emails: [], phones: [], addresses: [] };
  render(<Footer />);
  expect(screen.queryByText('Email:')).toBeNull();
  expect(screen.queryByText('Телефон:')).toBeNull();
  expect(screen.queryByText('Адреса:')).toBeNull();
});
