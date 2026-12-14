import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
 * renderItem(item, isClone): для дублів (isClone) прибирайте посилання з Tab-порядку (tabIndex={-1}),
 * самі дублі приховані від скрінрідерів (aria-hidden).
 */
export default function Carousel({
  items,
  getKey,
  renderItem,
  className = '',
  label,
  prevLabel = 'Previous',
  nextLabel = 'Next',
}) {
  const count = items.length;
  const trackRef = useRef(null);
  const metrics = useRef({ pitch: 0, setWidth: 0 });
  const timer = useRef(null);
  const [loop, setLoop] = useState(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const first = track?.children[0];
    const second = track?.children[1];
    if (!first || !second || count < 2) {
      metrics.current = { pitch: 0, setWidth: 0 };
      setLoop(false);
      return;
    }
    const pitch = second.offsetLeft - first.offsetLeft;
    const gap = pitch - first.offsetWidth;
    metrics.current = { pitch, setWidth: pitch * count };
    setLoop(pitch > 0 && pitch * count - gap > track.clientWidth + 1);
  }, [count]);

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
    const { pitch } = metrics.current;
    if (!track || !pitch) return;
    const page = Math.max(1, Math.floor(track.clientWidth / pitch)) * pitch;
    track.scrollBy({ left: direction * page, behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (!loop) return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else return;
    e.preventDefault();
  };

  const copies = loop ? [0, 1, 2] : [0];

  return (
    <div className={`carousel ${className}`}>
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
          items.map((item) => {
            const clone = loop && copy !== 1;
            return (
              <div className="carousel-slide" key={`${copy}-${getKey(item)}`} aria-hidden={clone ? true : undefined}>
                {renderItem(item, clone)}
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
