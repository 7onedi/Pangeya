import { useState } from 'react';
import { deleteMedia } from '../lib/adminApi';
import { EditorStatus, SaveActions } from './forms';
import { useContentEditor } from '../lib/useContentEditor';

const MAX_ITEMS = 100; // як у схемі сервера (content-admin.js)

const collectUploads = (value, out = new Set()) => {
  if (typeof value === 'string') {
    if (value.startsWith('/uploads/')) out.add(value);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectUploads(v, out));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((v) => collectUploads(v, out));
  }
  return out;
};

// Після збереження прибираємо файли, яких у списку більше немає (видалені елементи, замінені фото).
// Це «найкраща спроба»: сервер відмовить (409), якщо файл ще десь використовується, і це нормально.
export const removeUnusedUploads = (key, next, previous) => {
  const stillUsed = collectUploads(next);
  [...collectUploads(previous)]
    .filter((path) => !stillUsed.has(path))
    .forEach((path) => deleteMedia(path).catch(() => {}));
};

const nextId = (items) => items.reduce((max, it) => Math.max(max, it.id), 0) + 1;

/**
 * Універсальний редактор списку для одного ключа Content (team, projects, partners, tags).
 * Додавання, видалення з підтвердженням, зміна порядку кнопками, одне збереження на весь список.
 *
 * contentKey   — ключ у Content
 * itemTitle    — (item) => рядок для заголовка картки
 * newItem      — (id) => порожній елемент
 * validateItem — (item) => { поле: повідомлення } (порожній об'єкт, якщо все гаразд)
 * renderItem   — (item, set, errors) => поля; set(patch) оновлює частину елемента,
 *                errors — помилки цього елемента за назвою поля ('name', 'title.uk')
 * renderAbove   — (items) => вузол над списком (необов'язково)
 * allowAddRemove — false ховає «Додати» і «Видалити» (за замовчуванням true)
 */
export default function ListSection({
  transformItems, // приводить елемент зі старого формату до поточного при завантаженні
  contentKey,
  title,
  hint,
  addLabel,
  emptyTitle,
  itemTitle,
  newItem,
  validateItem,
  renderItem,
  renderAbove, // (items) => вузол над списком, наприклад прев'ю
  allowAddRemove = true, // false: фіксований набір елементів, лише редагування і порядок
}) {
  const [defaults] = useState(() => ({ [contentKey]: [] }));
  const [confirmingId, setConfirmingId] = useState(null);

  // Ключі помилок '<індекс>.<поле>' збігаються зі шляхами в схемі сервера
  const validate = (key, list) =>
    Object.fromEntries(
      list.flatMap((item, i) => Object.entries(validateItem(item)).map(([field, message]) => [`${i}.${field}`, message]))
    );

  const { status, values, meta, errors, setValue, isDirty, save, reload } = useContentEditor(defaults, {
    validate,
    transform: transformItems ? (key, list) => list.map(transformItems) : undefined,
    onSaved: removeUnusedUploads,
  });

  const items = values[contentKey] ?? [];
  const set = (next) => setValue(contentKey, next);
  const update = (index, patch) => set(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  const move = (index, delta) => {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    set(next);
  };
  const remove = (index) => {
    set(items.filter((_, i) => i !== index));
    setConfirmingId(null);
  };
  const errorsOf = (index) =>
    Object.fromEntries(
      Object.entries(errors(contentKey))
        .filter(([path]) => path.startsWith(`${index}.`))
        .map(([path, message]) => [path.slice(`${index}.`.length), message])
    );

  return (
    <>
      <h1 style={{ display: 'flex', alignItems: 'center' }}>{title}</h1>
      {hint && <p className="adm-hint">{hint}</p>}
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save(contentKey);
          }}
        >
          {renderAbove?.(items)}
          {items.length === 0 && <p className="adm-hint">Список порожній.</p>}
          <ol className="adm-items">
            {items.map((item, index) => (
              <li className={Object.keys(errorsOf(index)).length ? 'adm-item adm-item-invalid' : 'adm-item'} key={item.id}>
                <div className="adm-item-head">
                  <span className="adm-item-title">
                    {index + 1}. {itemTitle(item) || emptyTitle}
                  </span>
                  <div className="adm-item-tools">
                    <button type="button" className="adm-btn" aria-label="Підняти вище" disabled={index === 0} onClick={() => move(index, -1)}>
                      ↑
                    </button>
                    <button type="button" className="adm-btn" aria-label="Опустити нижче" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                      ↓
                    </button>
                    {allowAddRemove &&
                      (confirmingId === item.id ? (
                      <>
                        <span>Видалити?</span>
                        <button type="button" className="adm-btn adm-btn-danger" onClick={() => remove(index)}>
                          Так, видалити
                        </button>
                        <button type="button" className="adm-btn" onClick={() => setConfirmingId(null)}>
                          Скасувати
                        </button>
                      </>
                    ) : (
                      <button type="button" className="adm-btn adm-btn-danger" onClick={() => setConfirmingId(item.id)}>
                        Видалити
                      </button>
                      ))}
                  </div>
                </div>
                <div className="adm-item-body">{renderItem(item, (patch) => update(index, patch), errorsOf(index))}</div>
              </li>
            ))}
          </ol>
          {allowAddRemove && (
            <button type="button" className="adm-btn" disabled={items.length >= MAX_ITEMS} onClick={() => set([...items, newItem(nextId(items))])}>
              {addLabel}
            </button>
          )}
          <p className="adm-hint adm-count">
            {allowAddRemove && `${items.length} з ${MAX_ITEMS}. `}Зміни потрапляють на сайт після кнопки «Зберегти».
          </p>
          {meta[contentKey]?.error && (
            <p className="adm-error" role="alert">
              {meta[contentKey].error}
            </p>
          )}
          <SaveActions dirty={isDirty(contentKey)} saving={meta[contentKey]?.saving} ok={meta[contentKey]?.ok} />
        </form>
      )}
    </>
  );
}
