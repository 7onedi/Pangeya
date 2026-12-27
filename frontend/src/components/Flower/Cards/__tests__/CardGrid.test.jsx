import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CardGrid from '../CardGrid';

test('над картками немає заголовка «Креативні програми»', () => {
  const items = [{ text: { title: 'CRAFT', description: 'Web-store' }, color: '#8B5328', icon: { path: '/i.svg', scale: 1 }, backgroundImage: { src: '/bg.png' }, route: '/x' }];
  const { container } = render(
    <MemoryRouter>
      <CardGrid items={items} />
    </MemoryRouter>
  );
  expect(container.querySelector('.card-grid-title')).toBeNull();
  expect(container.querySelector('h2')).toBeNull();
});
