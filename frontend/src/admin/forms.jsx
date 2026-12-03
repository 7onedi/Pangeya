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
