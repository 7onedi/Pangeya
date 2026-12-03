import { useId } from 'react';

// onChange у всіх компонентів отримує значення (рядок або { uk, en }), а не подію.

const Field = ({ label, id, children }) => (
  <div className="adm-field">
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

export const TextInput = ({ label, value, onChange, ...rest }) => {
  const id = useId();
  return (
    <Field label={label} id={id}>
      <input id={id} className="adm-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  );
};

export const TextArea = ({ label, value, onChange, rows = 5, ...rest }) => {
  const id = useId();
  return (
    <Field label={label} id={id}>
      <textarea
        id={id}
        className="adm-input"
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </Field>
  );
};

// Поле з двома мовами: value = { uk, en }. multiline — textarea замість input.
export const LangField = ({ label, value, onChange, error, multiline = false, rows = 5 }) => {
  const Control = multiline ? TextArea : TextInput;
  const extra = multiline ? { rows } : {};
  return (
    <fieldset className="adm-lang-field">
      <legend>{label}</legend>
      <Control label="Українська (UK)" value={value?.uk} onChange={(uk) => onChange({ ...value, uk })} {...extra} />
      <Control label="English (EN)" value={value?.en} onChange={(en) => onChange({ ...value, en })} {...extra} />
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
};

// Кнопка «Зберегти» і статус збереження
export const SaveActions = ({ dirty, saving, ok }) => (
  <div className="adm-actions">
    <button type="submit" disabled={!dirty || saving}>
      {saving ? 'Збереження…' : 'Зберегти'}
    </button>
    {ok && (
      <span className="adm-ok" role="status">
        Збережено
        <a href={`${process.env.PUBLIC_URL}/`} target="_blank" rel="noreferrer">
          Відкрити сайт
        </a>
      </span>
    )}
  </div>
);

// Блок форми з власною кнопкою «Зберегти» і статусом збереження.
// onSubmit викликається без аргументів; noValidate — щоб повідомлення про помилки показували ми, а не браузер.
export const SaveForm = ({ legend, hint, error, dirty, saving, ok, onSubmit, children }) => (
  <form
    noValidate
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit();
    }}
  >
    <fieldset className="adm-block">
      <legend>{legend}</legend>
      {hint && <p className="adm-hint">{hint}</p>}
      {children}
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
    <SaveActions dirty={dirty} saving={saving} ok={ok} />
  </form>
);

// options: [{ value, label }]
export const Select = ({ label, value, onChange, options, ...rest }) => {
  const id = useId();
  return (
    <Field label={label} id={id}>
      <select id={id} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
};

// Стан завантаження / помилка з повтором. Для status === 'ready' нічого не показує.
export const EditorStatus = ({ status, onRetry }) => {
  if (status === 'loading') return <p>Завантаження…</p>;
  if (status !== 'error') return null;
  return (
    <>
      <p className="adm-error" role="alert">
        Не вдалося завантажити поточні дані
      </p>
      <button type="button" onClick={onRetry}>
        Спробувати ще раз
      </button>
    </>
  );
};
