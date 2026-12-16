// Мобільна галерея: кожна сторінка 4×3 ділиться по шву між 2-ю і 3-ю колонками на два слайди 2×3.
// Фото, що перетинає шов, потрапляє в обидва слайди; кожен показує свою половину (part).
const SEAM = 3; // лінія сітки між колонками 2 і 3

// gridArea "рядок / колонка / рядок / колонка" (лінії сітки)
const parseArea = (gridArea) => {
  const [r1, c1, r2, c2] = String(gridArea).split('/').map((v) => parseInt(v, 10));
  return { r1, c1, r2, c2 };
};

const slideItems = (items, side) => {
  const out = [];
  for (const item of items) {
    const { r1, c1, r2, c2 } = parseArea(item.gridArea);
    const inLeft = c1 < SEAM;
    const inRight = c2 > SEAM;
    const shared = inLeft && inRight;
    if (side === 'left' && inLeft) {
      const end = Math.min(c2, SEAM);
      out.push({ ...item, gridArea: `${r1} / ${c1} / ${r2} / ${end}`, part: shared ? { side, total: c2 - c1, visible: end - c1, offset: 0 } : null });
    } else if (side === 'right' && inRight) {
      const start = Math.max(c1, SEAM);
      out.push({
        ...item,
        gridArea: `${r1} / ${start - 2} / ${r2} / ${c2 - 2}`,
        part: shared ? { side, total: c2 - c1, visible: c2 - start, offset: SEAM - c1 } : null,
      });
    }
  }
  return out;
};

// [[...]] сторінок → слайдів: кожна сторінка дає лівий і правий слайд
export const toMobileSlides = (pages) => pages.flatMap((items) => [slideItems(items, 'left'), slideItems(items, 'right')]);

// Стилі зображення для половини фото, що перетинає шов: картинка на всю ширину фото, обрізана клітинкою
export const partImageStyle = (part) => {
  if (!part) return undefined;
  return {
    position: 'absolute',
    maxWidth: 'none', // глобальне img { max-width: 100% } обрізало б ширину
    top: 0,
    height: '100%',
    width: `${(part.total / part.visible) * 100}%`,
    left: part.side === 'left' ? 0 : `-${(part.offset / part.visible) * 100}%`,
  };
};
