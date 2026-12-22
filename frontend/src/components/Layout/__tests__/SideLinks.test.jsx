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

describe('копіювання значення', () => {
  const { fireEvent, waitFor } = require('@testing-library/react');
  let writeText;
  beforeEach(() => {
    writeText = jest.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
  });

  test('для email і телефону є кнопка копіювання, для Google Photos немає', () => {
    mockSide = FULL;
    render(<SideLinks />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /administrator@pangeya.org.ua/ })).toBeInTheDocument();
  });

  test('підпис лишається назвою, а значення — у миттєвій підказці', () => {
    mockSide = FULL;
    const { container } = render(<SideLinks />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('WhatsApp')).toBeInTheDocument();
    const tips = [...container.querySelectorAll('.side-tip')].map((n) => n.textContent);
    expect(tips).toEqual(['administrator@pangeya.org.ua', '+380976402756']);
  });

  test('клік копіює значення і показує підтвердження', async () => {
    mockSide = FULL;
    render(<SideLinks />);
    fireEvent.click(screen.getByRole('button', { name: /administrator@pangeya.org.ua/ }));
    expect(writeText).toHaveBeenCalledWith('administrator@pangeya.org.ua');
    expect(await screen.findByRole('button', { name: /скопійовано/ })).toBeInTheDocument();
  });

  test('телефон копіюється як введено в адмінці', async () => {
    mockSide = { ...FULL, phone: '+38 (097) 640-27-56' };
    render(<SideLinks />);
    fireEvent.click(screen.getByRole('button', { name: /640-27-56/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('+38 (097) 640-27-56'));
  });

  test('якщо clipboard недоступний, працює запасний варіант', async () => {
    Object.assign(navigator, { clipboard: undefined });
    document.execCommand = jest.fn().mockReturnValue(true);
    mockSide = FULL;
    render(<SideLinks />);
    fireEvent.click(screen.getByRole('button', { name: /administrator@pangeya.org.ua/ }));
    expect(await screen.findByRole('button', { name: /скопійовано/ })).toBeInTheDocument();
    expect(document.execCommand).toHaveBeenCalledWith('copy');
  });
});
