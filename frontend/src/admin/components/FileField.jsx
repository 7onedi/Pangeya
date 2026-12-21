import { useState } from 'react';
import { mediaUrl, uploadMedia } from '../lib/adminApi';

const MAX_BYTES = 10 * 1024 * 1024; // як на сервері (media-admin.js)
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const uploadError = (status) => {
  if (status === 401) return 'Сесія завершилась. Оновіть сторінку і увійдіть знову';
  if (status === 413) return 'Файл завеликий (максимум 10 МБ)';
  if (status === 415) return 'Формат не підтримується. Потрібні JPEG, PNG або WebP';
  if (status === 422) return 'Не вдалося обробити зображення. Спробуйте інший файл';
  return `Не вдалося завантажити файл (${status})`;
};

// Поле зображення: прев'ю + кнопка «Завантажити/Замінити» (і «Прибрати», якщо передано onClear). value — шлях /uploads/<folder>/<file>.
// Сервер стискає фото (WebP, до 1600 px) і повертає шлях, який ми кладемо у value.
export default function FileField({ label, folder, value, onChange, error, onClear }) {
  const [state, setState] = useState({ busy: false, error: '' });

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // щоб той самий файл можна було вибрати ще раз
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setState({ busy: false, error: 'Потрібне зображення JPEG, PNG або WebP' });
      return;
    }
    if (file.size > MAX_BYTES) {
      setState({ busy: false, error: 'Файл завеликий (максимум 10 МБ)' });
      return;
    }
    setState({ busy: true, error: '' });
    try {
      const res = await uploadMedia(folder, file);
      if (!res.ok) {
        setState({ busy: false, error: uploadError(res.status) });
        return;
      }
      const { path } = await res.json();
      onChange(path);
      setState({ busy: false, error: '' });
    } catch {
      setState({ busy: false, error: 'Немає зв’язку з сервером' });
    }
  };

  return (
    <div className="adm-field">
      <span className="adm-file-label">{label}</span>
      <div className="adm-file">
        {value ? (
          <img className="adm-file-preview" src={mediaUrl(value)} alt={`Поточне: ${label}`} />
        ) : (
          <div className="adm-file-preview adm-file-empty">Немає</div>
        )}
        <label className={`adm-btn${state.busy ? ' adm-btn-disabled' : ''}`}>
          {state.busy ? 'Завантаження…' : value ? 'Замінити' : 'Завантажити'}
          <input
            type="file"
            hidden
            aria-label={label}
            accept={ALLOWED.join(',')}
            disabled={state.busy}
            onChange={pick}
          />
        </label>
        {/* onClear є лише в необов'язкових полях: дає змогу прибрати зображення */}
        {onClear && value && (
          <button type="button" className="adm-btn" onClick={onClear} disabled={state.busy}>
            Прибрати
          </button>
        )}
      </div>
      {state.error && (
        <p className="adm-error" role="alert">
          {state.error}
        </p>
      )}
      {error && !state.error && <p className="adm-field-error">{error}</p>}
    </div>
  );
}
