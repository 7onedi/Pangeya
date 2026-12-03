import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchContent, saveContent } from './adminApi';

// Обрізає пробіли в усіх рядках: сервер зберігає значення вже обрізаними
const trimStrings = (v) => {
  if (typeof v === 'string') return v.trim();
  if (Array.isArray(v)) return v.map(trimStrings);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trimStrings(x)]));
  return v;
};

const saveError = (status) => {
  if (status === 401) return 'Сесія завершилась. Оновіть сторінку і увійдіть знову';
  if (status === 400) return 'Сервер відхилив дані. Перевірте поля';
  return `Помилка сервера (${status}). Спробуйте ще раз`;
};

// Завантажує розділи Content за ключами з defaults і зберігає кожен окремо
// (PUT /api/admin/content/:key). validate(key, value) повертає текст помилки або ''.
// onSaved(key, saved, previous) викликається після успішного збереження (previous — що було в БД до цього).
// defaults — стала поза компонентом: { mission: { uk: '', en: '' }, ... }
export const useContentEditor = (defaults, { validate, onSaved } = {}) => {
  const defaultsRef = useRef(defaults);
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
          Object.entries(defaultsRef.current).map(([key, fallback]) => [key, json[key] ?? fallback])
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
    setMeta((m) => ({ ...m, [key]: {} }));
  };

  const isDirty = (key) => JSON.stringify(values[key]) !== JSON.stringify(saved[key]);

  const save = async (key) => {
    const value = trimStrings(values[key]);
    const invalid = validate?.(key, value);
    if (invalid) {
      setMeta((m) => ({ ...m, [key]: { error: invalid } }));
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
        setMeta((m) => ({ ...m, [key]: { error: saveError(res.status) } }));
      }
    } catch {
      setMeta((m) => ({ ...m, [key]: { error: 'Немає зв’язку з сервером' } }));
    }
  };

  return { status, values, meta, setValue, isDirty, save, reload: load };
};
