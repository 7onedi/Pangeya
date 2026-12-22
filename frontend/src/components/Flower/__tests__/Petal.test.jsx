import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Petal from '../Petal';

const renderPetal = (title) =>
  render(
    <MemoryRouter>
      <svg>
        <Petal index={0} totalPetals={8} text={{ title, description: 'Опис', offset: { x: 0, y: 0 } }} color="#abc" route="/x" />
      </svg>
    </MemoryRouter>
  );

const titleLines = (container) => [...container.querySelectorAll('.petal-title tspan')].map((n) => n.textContent);

test('коротка назва лишається в один рядок', () => {
  const { container } = renderPetal('ФЕСТ');
  expect(titleLines(container)).toEqual(['ФЕСТ']);
});

test('довга назва переноситься на наступний рядок, як опис', () => {
  const { container } = renderPetal('ЕКО-ЦЕНТР СТІНА');
  expect(titleLines(container)).toEqual(['ЕКО-ЦЕНТР', 'СТІНА']);
});

test('перший рядок піднімається вгору, останній стоїть на місці однорядкової назви', () => {
  const one = renderPetal('ФЕСТ').container.querySelector('.petal-title');
  const two = renderPetal('ЕКО-ЦЕНТР СТІНА').container.querySelector('.petal-title');
  expect(Number(two.getAttribute('y'))).toBe(Number(one.getAttribute('y')) - 17);
});
