import { partImageStyle, toMobileSlides } from '../galleryMobile';

const item = (id, gridArea) => ({ id, type: 'image', src: `/${id}.jpg`, alt: `i${id}`, gridArea });
// сторінка з 8 елементами (як на десктопі) і сторінка з 5, де фото 13 перетинає шов
const PAGE8 = [
  item(1, '1 / 1 / 2 / 2'), item(2, '1 / 2 / 2 / 3'), item(3, '1 / 3 / 2 / 4'), item(4, '1 / 4 / 2 / 5'),
  item(5, '2 / 1 / 4 / 2'), item(6, '2 / 2 / 3 / 3'), item(7, '3 / 2 / 4 / 3'), item(8, '2 / 3 / 4 / 5'),
];
const PAGE5 = [
  item(9, '1 / 1 / 2 / 3'), item(10, '1 / 3 / 3 / 5'), item(11, '2 / 1 / 4 / 2'), item(12, '2 / 2 / 3 / 3'), item(13, '3 / 2 / 4 / 5'),
];
const ids = (slide) => slide.map((i) => i.id);

test('кожна сторінка дає два слайди: ліві колонки і праві', () => {
  const slides = toMobileSlides([PAGE8, PAGE5]);
  expect(slides).toHaveLength(4);
  expect(ids(slides[0])).toEqual([1, 2, 5, 6, 7]);
  expect(ids(slides[1])).toEqual([3, 4, 8]);
});

test('8 елементів: шов нічого не перетинає, колонки праворуч перераховуються з 1', () => {
  const [, right] = toMobileSlides([PAGE8]);
  expect(right.map((i) => i.gridArea)).toEqual(['1 / 1 / 2 / 2', '1 / 2 / 2 / 3', '2 / 1 / 4 / 3']);
  expect(right.every((i) => i.part === null)).toBe(true);
});

test('5 елементів: фото через шов є в обох слайдах', () => {
  const [left, right] = toMobileSlides([PAGE5]);
  expect(ids(left)).toEqual([9, 11, 12, 13]);
  expect(ids(right)).toEqual([10, 13]);
  const l = left.find((i) => i.id === 13);
  const r = right.find((i) => i.id === 13);
  expect(l.gridArea).toBe('3 / 2 / 4 / 3'); // колонка 2 лівого слайда
  expect(r.gridArea).toBe('3 / 1 / 4 / 3'); // колонки 3-4 стають 1-2
  expect(l.part).toEqual({ side: 'left', total: 3, visible: 1, offset: 0 });
  expect(r.part).toEqual({ side: 'right', total: 3, visible: 2, offset: 1 });
});

test('фото, що займає обидві половини повністю, теж ділиться', () => {
  const [left, right] = toMobileSlides([[item(1, '1 / 1 / 2 / 5')]]);
  expect(left[0].gridArea).toBe('1 / 1 / 2 / 3');
  expect(right[0].gridArea).toBe('1 / 1 / 2 / 3');
});

test('половини одного фото складаються у суцільну картинку', () => {
  const [left, right] = toMobileSlides([PAGE5]);
  const l = partImageStyle(left.find((i) => i.id === 13).part);
  const r = partImageStyle(right.find((i) => i.id === 13).part);
  expect(l).toMatchObject({ width: '300%', left: 0, maxWidth: 'none' }); // фото 3 колонки, видно 1
  expect(r).toMatchObject({ width: `${(3 / 2) * 100}%`, left: '-50%' }); // видно 2, зсув на 1 колонку
  expect(partImageStyle(null)).toBeUndefined();
});

test('вхідні дані не змінюються', () => {
  const copy = JSON.stringify(PAGE5);
  toMobileSlides([PAGE5]);
  expect(JSON.stringify(PAGE5)).toBe(copy);
});
