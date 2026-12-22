import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import useAutoplay from '../../hooks/useAutoplay';
import './Carousel.css';

const SETTLE_MS = 120; // пауза після останнього scroll, коли можна непомітно «перестрибнути» між копіями

/**
 * Карусель із зацикленням (нескінченна), стрілками, свайпом і керуванням стрілками клавіатури.
 *
 * Скільки слайдів видно, задає CSS: --carousel-per-view і --carousel-gap на самій каруселі (className).
 * Якщо всі елементи вміщаються, стрілок і зациклення немає. Інакше елементи рендеряться тричі:
 * реальна середня копія і дві копії-«дублі» по краях. Коли прокрутка заходить у крайню копію,
 * ми без анімації повертаємося в середню на рівно ту саму позицію.
 *
 * rows > 1: елементи складаються в колонки по rows штук (команда, проєкти: 2 ряди). Зациклення безперервне:
 * після останнього елемента одразу йде перший, тож порожнього місця немає (9 карток у 2 ряди: наступна
 * сторінка 9 1 / 2 3 / 4 5 / 6 7). Для непарної кількості цикл довший, і частина елементів з'являється двічі.
 *
 * autoplay (мс): у зацикленому режимі сама гортає на сторінку вперед; стоїть на паузі, поки на каруселі миша,
 * фокус з клавіатури або дотик.
 *
 * renderItem(item, isClone): для дублів (isClone) прибирайте посилання з Tab-порядку (tabIndex={-1}),
 * самі дублі приховані від скрінрідерів (aria-hidden).
 */
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export default function Carousel({
  items,
  rows = 1,
  getKey,
  renderItem,
  className = '',
  label,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  autoplay = 0,
}) {
  const n = items.length;
  // Колонки без зациклення: 1-2 / 3-4 / ...; остання може бути неповною
  const plainColumns = Math.ceil(n / rows);
  // Цикл колонок для зациклення: елемент у колонці c, рядку r = items[(c * rows + r) % n], тож після останнього
  // елемента одразу знову йде перший і порожнього місця немає (9 карток: ...(9,1)(2,3)(4,5)(6,7)...)
  const loopColumns = n ? (n / gcd(n, rows)) : 0;
  const trackRef = useRef(null);
  const metrics = useRef({ pitch: 0, gap: 0, setWidth: 0 });
  const timer = useRef(null);
  const [loop, setLoop] = useState(false);
  const [paused, setPaused] = useState(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const first = track?.children[0];
    const second = track?.children[1];
    if (!first || !second || plainColumns < 2) {
      metrics.current = { pitch: 0, gap: 0, setWidth: 0 };
      setLoop(false);
      return;
    }
    const pitch = second.offsetLeft - first.offsetLeft;
    const gap = pitch - first.offsetWidth;
    // offsetLeft округлюється до пікселя, тож похибка накопичується: допускаємо 1px на колонку
    const overflows = pitch > 0 && pitch * plainColumns - gap > track.clientWidth + plainColumns;
    metrics.current = { pitch, gap, setWidth: pitch * (overflows ? loopColumns : plainColumns) };
    setLoop(overflows);
  }, [plainColumns, loopColumns]);

  useLayoutEffect(measure, [measure, items]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    if (observer && trackRef.current) observer.observe(trackRef.current);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      clearTimeout(timer.current);
    };
  }, [measure]);

  // Починаємо із середньої (реальної) копії
  useLayoutEffect(() => {
    if (loop && trackRef.current) trackRef.current.scrollLeft = metrics.current.setWidth;
  }, [loop]);

  const settle = () => {
    const track = trackRef.current;
    const { setWidth } = metrics.current;
    if (!track || !setWidth) return;
    if (track.scrollLeft < setWidth * 0.5) track.scrollLeft += setWidth;
    else if (track.scrollLeft > setWidth * 1.5) track.scrollLeft -= setWidth;
  };

  const onScroll = () => {
    if (!loop) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(settle, SETTLE_MS);
  };

  // Гортаємо на «сторінку»: стільки слайдів, скільки зараз видно
  const step = (direction) => {
    const track = trackRef.current;
    const { pitch, gap } = metrics.current;
    if (!track || !pitch) return;
    // видимих колонок: ширина треку без останнього відступу, тому додаємо gap (4 колонки = 4·pitch − gap); +0.1 гасить округлення offsetLeft
    const page = Math.max(1, Math.floor((track.clientWidth + gap) / pitch + 0.1)) * pitch;
    track.scrollBy({ left: direction * page, behavior: 'smooth' });
  };

  useAutoplay(() => step(1), autoplay, { enabled: loop, paused });

  const onKeyDown = (e) => {
    if (!loop) return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else return;
    e.preventDefault();
  };

  const columnCount = loop ? loopColumns : plainColumns;
  const copies = loop ? [0, 1, 2] : [0];
  // Індекси елементів колонки; в останній звичайній колонці може бракувати елементів
  const columnItems = (column) =>
    Array.from({ length: rows }, (_, r) => column * rows + r)
      .filter((index) => loop || index < n)
      .map((index) => ({ item: items[index % n], index }));

  return (
    <div
      className={`carousel ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      onFocus={(e) => e.target.matches?.(':focus-visible') && setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {loop && (
        <button type="button" className="carousel-arrow carousel-arrow-prev" aria-label={prevLabel} onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>
      )}
      <div
        className="carousel-track"
        ref={trackRef}
        role="region"
        aria-label={label}
        tabIndex={loop ? 0 : undefined}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {copies.map((copy) =>
          Array.from({ length: columnCount }, (_, column) => {
            // Дублі: крайні копії, а при непарній кількості ще й повторне входження елемента в середній копії
            const cells = columnItems(column);
            return (
              <div
                className="carousel-slide"
                key={`${copy}-${column}`}
                aria-hidden={loop && copy !== 1 ? true : undefined}
              >
                {rows > 1 ? (
                  <div className="carousel-column">
                    {cells.map(({ item, index }) => (
                      <div className="carousel-cell" key={`${getKey(item)}-${index}`} aria-hidden={loop && index >= n ? true : undefined}>
                        {renderItem(item, loop && (copy !== 1 || index >= n))}
                      </div>
                    ))}
                  </div>
                ) : (
                  renderItem(cells[0].item, loop && (copy !== 1 || cells[0].index >= n))
                )}
              </div>
            );
          })
        )}
      </div>
      {loop && (
        <button type="button" className="carousel-arrow carousel-arrow-next" aria-label={nextLabel} onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="9,18 15,12 9,6" />
          </svg>
        </button>
      )}
    </div>
  );
}
