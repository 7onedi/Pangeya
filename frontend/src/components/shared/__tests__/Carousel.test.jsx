import { fireEvent, render, screen } from '@testing-library/react';
import Carousel from '../Carousel';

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

const cellTexts = (column) => [...column.querySelectorAll('.carousel-cell')].map((c) => c.textContent);
const range = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `${i + 1}` }));
const renderRows = (n) =>
  render(<Carousel items={range(n)} rows={2} getKey={(i) => i.id} renderItem={(i) => <span>{i.name}</span>} />);

test('rows=2: елементи складаються в колонки по два', () => {
  mockLayout({ viewport: 1000 });
  const { container } = renderRows(5);
  const columns = container.querySelectorAll('.carousel-slide');
  expect(columns).toHaveLength(3); // вміщається: без дублів
  expect(cellTexts(columns[0])).toEqual(['1', '2']);
  expect(cellTexts(columns[2])).toEqual(['5']); // непарний останній
  expect(screen.queryByRole('button')).toBeNull();
});

test('rows=2: 8 елементів у 4 колонки вміщаються без стрілок', () => {
  mockLayout({ viewport: 480 }); // 4 колонки по 120 px з відступом 20
  const { container } = renderRows(8);
  expect(screen.queryByRole('button')).toBeNull();
  expect(container.querySelectorAll('.carousel-slide')).toHaveLength(4);
});

test('rows=2, 9 елементів: після останнього одразу перший, порожнього місця немає (9 1 / 2 3 / 4 5 / 6 7)', () => {
  mockLayout({ viewport: 480 });
  const { container } = renderRows(9);
  const columns = [...container.querySelectorAll('.carousel-slide')];
  expect(columns).toHaveLength(27); // цикл із 9 колонок × 3 копії
  const middle = columns.slice(9, 18).map(cellTexts);
  expect(middle).toEqual([['1', '2'], ['3', '4'], ['5', '6'], ['7', '8'], ['9', '1'], ['2', '3'], ['4', '5'], ['6', '7'], ['8', '9']]);
  expect(middle.every((c) => c.length === 2)).toBe(true);
  // повторні входження в реальній копії приховані від скрінрідерів, перші ні
  expect(columns[9].querySelector('[aria-hidden="true"]')).toBeNull();
  expect(columns[13].querySelectorAll('.carousel-cell[aria-hidden="true"]')).toHaveLength(1); // (9, 1): друга '1'
});

test('rows=2, 10 елементів: цикл із 5 колонок', () => {
  mockLayout({ viewport: 480 });
  const { container } = renderRows(10);
  expect(container.querySelectorAll('.carousel-slide')).toHaveLength(15);
});

describe('autoplay', () => {
  const renderAuto = (props = {}) => {
    jest.useFakeTimers();
    mockLayout({ viewport: 300 });
    const utils = render(
      <Carousel
        items={ITEMS}
        getKey={(i) => i.id}
        label="Команда"
        autoplay={5000}
        renderItem={(i, clone) => <a href="#x" tabIndex={clone ? -1 : undefined}>{i.name}</a>}
        {...props}
      />
    );
    const track = screen.getByRole('region', { name: 'Команда' });
    track.scrollBy = jest.fn();
    return { ...utils, track };
  };
  afterEach(() => jest.useRealTimers());

  test('кожні 5 с гортає на видимі слайди вперед', () => {
    const { track } = renderAuto();
    jest.advanceTimersByTime(4999);
    expect(track.scrollBy).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(track.scrollBy).toHaveBeenCalledWith({ left: 240, behavior: 'smooth' });
    jest.advanceTimersByTime(5000);
    expect(track.scrollBy).toHaveBeenCalledTimes(2);
  });

  test('без autoplay не гортає', () => {
    const { track } = renderAuto({ autoplay: 0 });
    jest.advanceTimersByTime(30000);
    expect(track.scrollBy).not.toHaveBeenCalled();
  });

  test('якщо всі слайди вміщаються, автогортання немає', () => {
    jest.useFakeTimers();
    mockLayout({ viewport: 1000 });
    render(<Carousel items={ITEMS} getKey={(i) => i.id} label="Команда" autoplay={5000} renderItem={(i) => <span>{i.name}</span>} />);
    const track = screen.getByRole('region', { name: 'Команда' });
    track.scrollBy = jest.fn();
    jest.advanceTimersByTime(30000);
    expect(track.scrollBy).not.toHaveBeenCalled();
  });

  test('на дотик пауза, після відпускання відлік 5 с заново', () => {
    const { container, track } = renderAuto();
    const root = container.querySelector('.carousel');
    jest.advanceTimersByTime(3000);
    fireEvent.touchStart(root);
    jest.advanceTimersByTime(20000);
    expect(track.scrollBy).not.toHaveBeenCalled();
    fireEvent.touchEnd(root);
    jest.advanceTimersByTime(4999);
    expect(track.scrollBy).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(track.scrollBy).toHaveBeenCalledTimes(1);
  });

  test('на паузі, поки фокус з клавіатури на каруселі', () => {
    const { track } = renderAuto();
    jest.spyOn(Element.prototype, 'matches').mockImplementation(function matches(selector) {
      return selector === ':focus-visible';
    });
    fireEvent.focus(track);
    jest.advanceTimersByTime(20000);
    expect(track.scrollBy).not.toHaveBeenCalled();
    fireEvent.blur(track);
    jest.advanceTimersByTime(5000);
    expect(track.scrollBy).toHaveBeenCalledTimes(1);
  });
});
