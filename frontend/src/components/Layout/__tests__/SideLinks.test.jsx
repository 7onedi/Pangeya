import { render, screen } from '@testing-library/react';
import SideLinks from '../SideLinks';

let mockSide;
jest.mock('../../../utils/content/ContentContext', () => ({ useContent: () => ({ sideLinks: mockSide }) }));

const FULL = { googlePhotosUrl: 'https://photos.app.goo.gl/abc', email: 'administrator@pangeya.org.ua', phone: '+380976402756' };

test('три посилання: Google Photos, Email, WhatsApp', () => {
  mockSide = FULL;
  render(<SideLinks />);
  const photos = screen.getByRole('link', { name: 'Google Photos' });
  expect(photos).toHaveAttribute('href', 'https://photos.app.goo.gl/abc');
  expect(photos).toHaveAttribute('target', '_blank');
  expect(photos).toHaveAttribute('rel', expect.stringContaining('noopener'));
  expect(screen.getByRole('link', { name: /Email/ })).toHaveAttribute('href', 'mailto:administrator@pangeya.org.ua');
  expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/380976402756');
});

test('номер з пробілами й дужками перетворюється на цифри для wa.me', () => {
  mockSide = { ...FULL, phone: '+38 (097) 640-27-56' };
  render(<SideLinks />);
  expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/380976402756');
});

test('без посилання на Google Photos кнопки немає', () => {
  mockSide = { ...FULL, googlePhotosUrl: '' };
  render(<SideLinks />);
  expect(screen.queryByRole('link', { name: 'Google Photos' })).toBeNull();
  expect(screen.getAllByRole('link')).toHaveLength(2);
});

test('без жодного значення блок не показується', () => {
  mockSide = { googlePhotosUrl: '', email: '', phone: '' };
  const { container } = render(<SideLinks />);
  expect(container).toBeEmptyDOMElement();
});
