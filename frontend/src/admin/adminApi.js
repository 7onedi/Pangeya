const API_BASE = process.env.REACT_APP_API_URL || '';

// Запити до /api/admin/*. Cookie сесії йде автоматично (той самий origin).
// Content-Type ставимо лише для JSON-тіла: порожнє тіло з application/json Fastify відхиляє,
// а для FormData браузер сам додає multipart/form-data з boundary.
export const adminFetch = (path, { headers, ...options } = {}) =>
  fetch(`${API_BASE}/api/admin${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json', ...headers } : headers,
  });

// Поточний контент: той самий публічний ендпоінт, що читає сайт
export const fetchContent = () => fetch(`${API_BASE}/api/content`);

export const saveContent = (key, data) =>
  adminFetch(`/content/${key}`, { method: 'PUT', body: JSON.stringify(data) });

// Шлях /uploads/... віддає API, а не dev-сервер сайту, тому для прев'ю додаємо адресу API
export const mediaUrl = (path) => (typeof path === 'string' && path.startsWith('/uploads/') ? API_BASE + path : path);

// Фото: POST /api/admin/media?folder=team (multipart) -> { path, w, h, size }
export const uploadMedia = (folder, file) => {
  const body = new FormData();
  body.append('file', file);
  return adminFetch(`/media?folder=${encodeURIComponent(folder)}`, { method: 'POST', body });
};

// Сервер відмовить (409), якщо файл ще використовується в контенті
export const deleteMedia = (path) => adminFetch(`/media?path=${encodeURIComponent(path)}`, { method: 'DELETE' });
