import { LangField } from './forms';
import { useContentEditor } from './useContentEditor';

const EMPTY = { uk: '', en: '' };
const DEFAULTS = { mission: EMPTY, vision: EMPTY };
const BLOCKS = [
  { key: 'mission', label: 'Місія' },
  { key: 'vision', label: 'Візія' },
];
const MAX_LENGTH = 2000; // як у схемі сервера (content-admin.js)

const validate = (key, value) => {
  if (!value.uk || !value.en) return 'Заповніть обидві мови';
  if (value.uk.length > MAX_LENGTH || value.en.length > MAX_LENGTH) {
    return `Максимум ${MAX_LENGTH} символів на кожну мову`;
  }
  return '';
};

export default function MissionVisionEditor() {
  const { status, values, meta, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, { validate });

  return (
    <>
      <h1>Місія і Візія</h1>
      <p className="adm-hint">
        Кожен блок зберігається окремо. Сайт підтягує тексти при завантаженні сторінки, тому оновіть її, щоб побачити
        зміни. Показується та мова, яку вибрано на сайті (UK або EN).
      </p>
      {status === 'loading' && <p>Завантаження…</p>}
      {status === 'error' && (
        <>
          <p className="adm-error" role="alert">
            Не вдалося завантажити поточні тексти
          </p>
          <button type="button" onClick={reload}>
            Спробувати ще раз
          </button>
        </>
      )}
      {status === 'ready' &&
        BLOCKS.map(({ key, label }) => (
          <form
            key={key}
            onSubmit={(e) => {
              e.preventDefault();
              save(key);
            }}
          >
            <LangField
              label={label}
              multiline
              value={values[key]}
              onChange={(v) => setValue(key, v)}
              error={meta[key]?.error}
            />
            <div className="adm-actions">
              <button type="submit" disabled={!isDirty(key) || meta[key]?.saving}>
                {meta[key]?.saving ? 'Збереження…' : 'Зберегти'}
              </button>
              {meta[key]?.ok && (
                <span className="adm-ok" role="status">
                  Збережено
                  <a href={`${process.env.PUBLIC_URL}/`} target="_blank" rel="noreferrer">
                    Відкрити сайт
                  </a>
                </span>
              )}
            </div>
          </form>
        ))}
    </>
  );
}
