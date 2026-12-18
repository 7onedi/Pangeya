import { render, screen } from '@testing-library/react';
import Header from '../Header';
import { LanguageProvider } from '../../../utils/i18n/LanguageContext';

const setWidth = (width) => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
};
const renderHeader = (language) => {
  localStorage.setItem('pangeya-language', language);
  return render(
    <LanguageProvider>
      <Header />
    </LanguageProvider>
  );
};

afterEach(() => localStorage.clear());

test.each([
  ['uk', 'ДОЛУЧИТИСЬ'],
  ['en', 'JOIN/DONATE'],
])('кнопка в хедері (%s): %s', (language, text) => {
  setWidth(1200);
  renderHeader(language);
  const button = screen.getByRole('link', { name: text });
  expect(button).toHaveAttribute('href', '#join-us');
});

test('на десктопі перемикач мови є в хедері', () => {
  setWidth(1200);
  renderHeader('uk');
  expect(screen.getByLabelText('Switch to English')).toBeInTheDocument();
});

test('на мобільному перемикача в хедері немає (він лишається в меню)', () => {
  setWidth(400);
  const { container } = renderHeader('uk');
  expect(container.querySelector('.header-controls .language-switcher')).toBeNull();
  expect(screen.queryByLabelText('Switch to English')).toBeNull();
});
