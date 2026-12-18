import { wrapText } from '../Petal';

test('короткий текст лишається в один рядок', () => {
  expect(wrapText('Web-store of craft', 20, 3)).toEqual(['Web-store of craft']);
});

test('довгий текст переноситься по словах', () => {
  expect(wrapText('School of English language', 17, 3)).toEqual(['School of English', 'language']);
});

test('більше рядків, ніж дозволено: останній скорочується трикрапкою', () => {
  expect(wrapText('один два три чотири п’ять шість сім вісім дев’ять десять', 10, 2)).toEqual(['один два', 'три чотири…']);
});

test('порожнє значення дає порожній список', () => {
  expect(wrapText('', 17, 3)).toEqual([]);
  expect(wrapText(undefined, 17, 3)).toEqual([]);
});
