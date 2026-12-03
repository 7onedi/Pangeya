const API_BASE = process.env.REACT_APP_API_URL || '';

// Запити до /api/admin/*. Cookie сесії йде автоматично (той самий origin).
// Content-Type ставимо лише коли є тіло: Fastify відхиляє порожнє тіло з application/json.
export const adminFetch = (path, { headers, ...options } = {}) =>
  fetch(`${API_BASE}/api/admin${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json', ...headers } : headers,
  });
