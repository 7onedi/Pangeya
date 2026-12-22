import { renderHook } from '@testing-library/react';
import useAutoplay from '../useAutoplay';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  delete window.matchMedia;
});

test('викликає onTick кожні delay мс', () => {
  const tick = jest.fn();
  renderHook(() => useAutoplay(tick, 5000));
  jest.advanceTimersByTime(4999);
  expect(tick).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(tick).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(10000);
  expect(tick).toHaveBeenCalledTimes(3);
});

test('на паузі або вимкнений: не викликає; після зняття паузи відлік іде заново', () => {
  const tick = jest.fn();
  const { rerender } = renderHook(({ paused, enabled }) => useAutoplay(tick, 5000, { paused, enabled }), { initialProps: { paused: true, enabled: true } });
  jest.advanceTimersByTime(20000);
  expect(tick).not.toHaveBeenCalled();
  rerender({ paused: false, enabled: false });
  jest.advanceTimersByTime(20000);
  expect(tick).not.toHaveBeenCalled();
  rerender({ paused: false, enabled: true });
  jest.advanceTimersByTime(4999);
  expect(tick).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(tick).toHaveBeenCalledTimes(1);
});

test('зміна resetKey перезапускає відлік (ручне гортання дає слайду повні 5 с)', () => {
  const tick = jest.fn();
  const { rerender } = renderHook(({ key }) => useAutoplay(tick, 5000, { resetKey: key }), { initialProps: { key: 0 } });
  jest.advanceTimersByTime(4000);
  rerender({ key: 1 });
  jest.advanceTimersByTime(4000);
  expect(tick).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1000);
  expect(tick).toHaveBeenCalledTimes(1);
});

test('використовує найновіший колбек', () => {
  const first = jest.fn();
  const second = jest.fn();
  const { rerender } = renderHook(({ cb }) => useAutoplay(cb, 1000), { initialProps: { cb: first } });
  rerender({ cb: second });
  jest.advanceTimersByTime(1000);
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledTimes(1);
});

test('не крутить, коли вкладка прихована або користувач просить менше анімації', () => {
  const tick = jest.fn();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  renderHook(() => useAutoplay(tick, 1000));
  jest.advanceTimersByTime(3000);
  expect(tick).not.toHaveBeenCalled();
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
  jest.advanceTimersByTime(1000);
  expect(tick).toHaveBeenCalledTimes(1);

  window.matchMedia = () => ({ matches: true });
  const calm = jest.fn();
  renderHook(() => useAutoplay(calm, 1000));
  jest.advanceTimersByTime(5000);
  expect(calm).not.toHaveBeenCalled();
});
