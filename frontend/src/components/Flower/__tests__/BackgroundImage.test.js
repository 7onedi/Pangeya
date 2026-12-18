import { fitSize } from '../BackgroundImage';

test('наявні фони (~480-600 px) не змінюються', () => {
  expect(fitSize(503, 581)).toEqual({ width: 503, height: 581 });
  expect(fitSize(599, 527)).toEqual({ width: 599, height: 527 });
});

test('велике фото зменшується до 700 px по меншій стороні, пропорції зберігаються', () => {
  const { width, height } = fitSize(1600, 1200);
  expect(height).toBeCloseTo(700);
  expect(width / height).toBeCloseTo(1600 / 1200);
});

test('мале зображення збільшується, щоб покрити пелюстку', () => {
  expect(fitSize(200, 100)).toEqual({ width: 600, height: 300 });
});
