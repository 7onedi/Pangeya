import React from 'react';
import { render, screen } from '@testing-library/react';
import { ContentProvider, useContent } from './ContentContext';
import { missionContent } from '../../config';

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
