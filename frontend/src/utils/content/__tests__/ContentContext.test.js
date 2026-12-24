import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { ContentProvider, useContent } from '../ContentContext';
import { missionContent } from '../../../config';
import { menuItems } from '../../../components/Flower/config';

const Mission = () => <p>{useContent().missionContent.uk}</p>;

const renderProvider = () =>
  render(
    <ContentProvider>
      <Mission />
    </ContentProvider>
  );

afterEach(() => {
  jest.restoreAllMocks();
});

test('uses content from the API when it is available', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ mission: { uk: 'Місія з API', en: 'API mission' } }),
  });
  renderProvider();
  expect(await screen.findByText('Місія з API')).toBeInTheDocument();
});

test('falls back to the built-in config when the API fails', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  global.fetch = jest.fn().mockRejectedValue(new Error('network down'));
  renderProvider();
  expect(await screen.findByText(missionContent.uk)).toBeInTheDocument();
});

test('falls back to the built-in config when the response is not JSON', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => {
      throw new SyntaxError('Unexpected token <');
    },
  });
  renderProvider();
  expect(await screen.findByText(missionContent.uk)).toBeInTheDocument();
});

test('falls back per section when the API lacks a key', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  renderProvider();
  expect(await screen.findByText(missionContent.uk)).toBeInTheDocument();
});

const FirstPetal = () => <p>{useContent().petals[0].text.title}</p>;

test('petals come from the API, with /uploads paths left for the API origin', async () => {
  const petal = { id: 1, text: { title: 'API petal', description: '', offset: { x: 0, y: 0 } }, color: '#112233', icon: { path: '/uploads/petals-icons/a.webp', scale: 1 }, backgroundImage: { src: '/uploads/petals-bg/a.webp', offsetX: 0, offsetY: 0 } };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ petals: [petal] }) });
  render(<ContentProvider><FirstPetal /></ContentProvider>);
  expect(await screen.findByText('API petal')).toBeInTheDocument();
});

test('petals fall back to the built-in flower config when the API has no such key', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ mission: { uk: 'a', en: 'b' } }) });
  render(<ContentProvider><FirstPetal /></ContentProvider>);
  expect(await screen.findByText(menuItems[0].text.title)).toBeInTheDocument();
});

test('після збою API повторює запит і підміняє вбудований контент даними з БД без перезавантаження', async () => {
  jest.useFakeTimers();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  global.fetch = jest
    .fn()
    .mockRejectedValueOnce(new Error('HTTP 502'))
    .mockResolvedValue({ ok: true, json: async () => ({ mission: { uk: 'Місія з БД', en: 'DB mission' } }) });
  renderProvider();
  expect(await screen.findByText(missionContent.uk)).toBeInTheDocument();
  await act(async () => {
    jest.advanceTimersByTime(2000);
  });
  expect(await screen.findByText('Місія з БД')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(2);
  jest.useRealTimers();
});

test('повторні спроби обмежені: після всіх невдач сайт лишається на вбудованому контенті', async () => {
  jest.useFakeTimers();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  global.fetch = jest.fn().mockRejectedValue(new Error('down'));
  renderProvider();
  for (let i = 0; i < 8; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    await act(async () => {
      jest.advanceTimersByTime(10000);
    });
  }
  expect(global.fetch).toHaveBeenCalledTimes(5);
  expect(screen.getByText(missionContent.uk)).toBeInTheDocument();
  jest.useRealTimers();
});
