import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchContent, saveContent } from './adminApi';
import { focusFirstInvalid } from '../components/forms';
import { useUnsavedGuard } from './unsaved';

// Обрізає пробіли в усіх рядках: сервер зберігає значення вже обрізаними
const trimStrings = (v) => {
  if (typeof v === 'string') return v.trim();
  if (Array.isArray(v)) return v.map(trimStrings);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trimStrings(x)]));
  return v;
};

// validate повертає '' (все гаразд), рядок (помилка всього блоку) або { поле: повідомлення }.
// Ключі полів збігаються зі шляхами в схемі сервера (zod): 'email', '2.name', 'title.uk'.
const normalize = (result) => {
  if (!result) return null;
  if (typeof result === 'string') return { error: result };
  const entries = Object.entries(result).filter(([, message]) => message);
  if (entries.length === 0) return null;
  return { error: `Виправте помилки у формі (${entries.length})`, fieldErrors: Object.fromEntries(entries) };
};

const NO_ERRORS = {};

const saveError = (status) => {
  if (status === 401) return 'Сесія завершилась. Оновіть сторінку і увійдіть знову';
  if (status === 400) return 'Сервер відхилив дані. Перевірте поля';
  return `Помилка сервера (${status}). Спробуйте ще раз`;
};

// Завантажує розділи Content за ключами з defaults і зберігає кожен окремо
// (PUT /api/admin/content/:key). validate(key, value) повертає текст помилки або ''.
// transform(key, value) приводить завантажене значення до формату форми (наприклад, старий запис до нового).
// onSaved(key, saved, previous) викликається після успішного збереження (previous — що було в БД до цього).
// Також попереджає про незбережені зміни (закриття вкладки, перехід по меню адмінки), див. unsaved.jsx.
// defaults — стала поза компонентом: { mission: { uk: '', en: '' }, ... }
export const useContentEditor = (defaults, { validate, onSaved, transform } = {}) => {
  const defaultsRef = useRef(defaults);
    const transformRef = useRef(transform); // ref: щоб load не залежав від нестабільної функції
  transformRef.current = transform;
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [saved, setSaved] = useState({}); // що лежить у БД
  const [values, setValues] = useState({}); // що зараз у формі
  const [meta, setMeta] = useState({}); // { [key]: { saving, error, ok } }

  const load = useCallback(() => {
    let cancelled = false;
    setStatus('loading');
    fetchContent()
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        const initial = Object.fromEntries(
          Object.entries(defaultsRef.current).map(([key, fallback]) => {
            const value = json[key] ?? fallback;
            const apply = transformRef.current;
            return [key, apply ? apply(key, value) : value];
          })
        );
        setSaved(initial);
        setValues(initial);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => load(), [load]);

  const setValue = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    // Після першої невдалої спроби перевіряємо наживо: виправлене поле одразу втрачає помилку
    setMeta((m) => ({ ...m, [key]: (m[key]?.fieldErrors && normalize(validate?.(key, trimStrings(value)))) || {} }));
  };

  const isDirty = (key) => JSON.stringify(values[key]) !== JSON.stringify(saved[key]);

  useUnsavedGuard(status === 'ready' && Object.keys(defaultsRef.current).some(isDirty));

  const errors = (key) => meta[key]?.fieldErrors ?? NO_ERRORS;

  const save = async (key) => {
    const value = trimStrings(values[key]);
    const invalid = normalize(validate?.(key, value));
    if (invalid) {
      setMeta((m) => ({ ...m, [key]: invalid }));
      setTimeout(focusFirstInvalid, 0);
      return;
    }
    setMeta((m) => ({ ...m, [key]: { saving: true } }));
    try {
      const res = await saveContent(key, value);
      if (res.ok) {
        onSaved?.(key, value, saved[key]);
        setSaved((s) => ({ ...s, [key]: value }));
        setValues((v) => ({ ...v, [key]: value }));
        setMeta((m) => ({ ...m, [key]: { ok: true } }));
      } else {
        // 400: сервер називає поля з помилкою (issues) — позначаємо їх біля полів
        const body = await res.json().catch(() => ({}));
        const fieldErrors = Object.fromEntries((body?.issues ?? []).map((i) => [i.path, 'Некоректне значення']));
        const withFields = Object.keys(fieldErrors).length > 0;
        setMeta((m) => ({ ...m, [key]: { error: saveError(res.status), ...(withFields && { fieldErrors }) } }));
        if (withFields) setTimeout(focusFirstInvalid, 0);
      }
    } catch {
      setMeta((m) => ({ ...m, [key]: { error: 'Немає зв’язку з сервером' } }));
    }
  };

  return { status, values, meta, errors, setValue, isDirty, save, reload: load };
};
