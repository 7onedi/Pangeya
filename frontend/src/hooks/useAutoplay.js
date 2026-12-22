import { useEffect, useRef } from 'react';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Викликає onTick кожні delay мс (автоперегортування слайдів).
 * Стоїть на паузі, якщо enabled=false, paused=true, вкладка прихована або користувач просить менше анімації.
 */
export default function useAutoplay(onTick, delay, { enabled = true, paused = false } = {}) {
  const tick = useRef(onTick);
  tick.current = onTick;

  useEffect(() => {
    if (!enabled || paused || !delay || reducedMotion()) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) tick.current();
    }, delay);
    return () => clearInterval(id);
  }, [enabled, paused, delay]);
}
