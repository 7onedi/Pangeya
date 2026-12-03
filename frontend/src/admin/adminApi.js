const API_BASE = process.env.REACT_APP_API_URL || '';

// Запити до /api/admin/*. Cookie сесії йде автоматично (той самий origin).
// Content-Type ставимо лише коли є тіло: Fastify відхиляє порожнє тіло з application/json.
export const adminFetch = (path, { headers, ...options } = {}) =>
  fetch(`${API_BASE}/api/admin${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json', ...headers } : headers,
  });

// Поточний контент: той самий публічний ендпоінт, що читає сайт
export const fetchContent = () => fetch(`${API_BASE}/api/content`);

export const saveContent = (key, data) =>
  adminFetch(`/content/${key}`, { method: 'PUT', body: JSON.stringify(data) });
