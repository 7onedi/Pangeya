import { fireEvent, render, screen } from '@testing-library/react';
import Carousel from './Carousel';

const ITEMS = [1, 2, 3, 4, 5].map((id) => ({ id, name: `Слайд ${id}` }));
const renderCarousel = () =>
  render(
    <Carousel
      items={ITEMS}
      getKey={(i) => i.id}
      label="Команда"
      renderItem={(i, clone) => <a href="#x" tabIndex={clone ? -1 : undefined}>{i.name}</a>}
    />
  );

// jsdom не має розкладки, тому задаємо розміри: слайд 100 px + відступ 20 px
const mockLayout = ({ viewport }) => {
  jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(viewport);
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function offsetLeft() {
    return Array.prototype.indexOf.call(this.parentNode.children, this) * 120;
  });
};

afterEach(() => jest.restoreAllMocks());

test('якщо всі слайди вміщаються: без стрілок і без дублів', () => {
  mockLayout({ viewport: 1000 });
  renderCarousel();
  expect(screen.getAllByRole('link')).toHaveLength(5);
  expect(screen.queryByRole('button')).toBeNull();
});

test('якщо не вміщаються: стрілки, дві копії-дублі приховані, посилання дублів не в Tab-порядку', () => {
  mockLayout({ viewport: 300 });
  const { container } = renderCarousel();
  expect(screen.getAllByText('Слайд 1', { hidden: true })).toHaveLength(3);
  expect(container.querySelectorAll('.carousel-slide[aria-hidden="true"]')).toHaveLength(10);
  expect(screen.getAllByRole('link')).toHaveLength(5); // доступні лише реальні
  expect(container.querySelectorAll('a[tabindex="-1"]')).toHaveLength(10);
  expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
});

test('стрілка гортає на видимі слайди (2 по 120 px), а крайня копія повертається в середню', () => {
  jest.useFakeTimers();
  mockLayout({ viewport: 300 });
  renderCarousel();
  const track = screen.getByRole('region', { name: 'Команда' });
  track.scrollBy = jest.fn();
  expect(track.scrollLeft).toBe(600); // старт із середньої копії: 5 слайдів × 120 px

  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(track.scrollBy).toHaveBeenCalledWith({ left: 240, behavior: 'smooth' });
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(track.scrollBy).toHaveBeenLastCalledWith({ left: -240, behavior: 'smooth' });

  track.scrollLeft = 1000; // зайшли в третю копію
  fireEvent.scroll(track);
  jest.advanceTimersByTime(200);
  expect(track.scrollLeft).toBe(400);
  track.scrollLeft = 100; // і в першу
  fireEvent.scroll(track);
  jest.advanceTimersByTime(200);
  expect(track.scrollLeft).toBe(700);
  jest.useRealTimers();
});

test('стрілки клавіатури теж гортають', () => {
  mockLayout({ viewport: 300 });
  renderCarousel();
  const track = screen.getByRole('region', { name: 'Команда' });
  track.scrollBy = jest.fn();
  fireEvent.keyDown(track, { key: 'ArrowRight' });
  expect(track.scrollBy).toHaveBeenCalledWith({ left: 240, behavior: 'smooth' });
});
