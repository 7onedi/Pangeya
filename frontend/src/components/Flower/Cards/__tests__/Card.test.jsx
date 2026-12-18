import { fireEvent, render, screen } from '@testing-library/react';
import Card from '../Card';

const item = (extra = {}) => ({
  text: { title: 'CRAFT', description: 'Web-store' },
  color: '#8B5328',
  icon: { path: '/i.svg', scale: 1 },
  backgroundImage: { src: '/bg.png' },
  ...extra,
});

afterEach(() => jest.restoreAllMocks());

test('картка із зовнішнім посиланням відкриває його в новій вкладці', () => {
  const open = jest.spyOn(window, 'open').mockImplementation(() => null);
  render(<Card item={item({ route: 'https://example.com/x' })} />);
  fireEvent.click(screen.getByRole('link', { name: /CRAFT/ }));
  expect(open).toHaveBeenCalledWith('https://example.com/x', '_blank', 'noopener,noreferrer');
});

test('картка з внутрішнім шляхом переходить на нього, Enter теж працює', () => {
  const original = window.location;
  delete window.location;
  window.location = { href: '' };
  try {
    render(<Card item={item({ route: '/craft' })} />);
    fireEvent.keyDown(screen.getByRole('link', { name: /CRAFT/ }), { key: 'Enter' });
    expect(window.location.href).toBe('/craft');
  } finally {
    window.location = original;
  }
});

test('картка без посилання не є посиланням, але onClick викликається', () => {
  const onClick = jest.fn();
  const open = jest.spyOn(window, 'open').mockImplementation(() => null);
  const { container } = render(<Card item={item()} onClick={onClick} />);
  expect(screen.queryByRole('link')).toBeNull();
  fireEvent.click(container.querySelector('.flower-card'));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();
});
