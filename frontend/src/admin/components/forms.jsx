import { useId } from 'react';

// onChange у всіх компонентів отримує значення (рядок або { uk, en }), а не подію.

const Field = ({ label, id, error, children }) => (
  <div className={error ? 'adm-field adm-field-invalid' : 'adm-field'}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && (
      <p className="adm-field-error" id={`${id}-error`}>
        {error}
      </p>
    )}
  </div>
);

// Після невдалої перевірки ставимо курсор у перше помилкове поле (або прокручуємо до першого повідомлення)
export const focusFirstInvalid = () => {
  const field = document.querySelector('[aria-invalid="true"]');
  if (field) field.focus();
  else document.querySelector('.adm-field-error')?.scrollIntoView?.({ block: 'center' });
};

const invalidProps = (id, error) => (error ? { 'aria-invalid': 'true', 'aria-describedby': `${id}-error` } : {});

export const TextInput = ({ label, value, onChange, error, ...rest }) => {
  const id = useId();
  return (
    <Field label={label} id={id} error={error}>
      <input
        id={id}
        className="adm-input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...invalidProps(id, error)}
        {...rest}
      />
    </Field>
  );
};

export const TextArea = ({ label, value, onChange, error, rows = 5, ...rest }) => {
  const id = useId();
  return (
    <Field label={label} id={id} error={error}>
      <textarea
        id={id}
        className="adm-input"
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...invalidProps(id, error)}
        {...rest}
      />
    </Field>
  );
};

// Поле з двома мовами: value = { uk, en }. multiline — textarea замість input.
// errors = { uk, en } — помилки біля кожної мови; error — одна помилка під обома полями.
export const LangField = ({ label, value, onChange, error, errors, multiline = false, rows = 5 }) => {
  const Control = multiline ? TextArea : TextInput;
  const extra = multiline ? { rows } : {};
  return (
    <fieldset className="adm-lang-field">
      <legend>{label}</legend>
      <Control label="Українська (UK)" value={value?.uk} error={errors?.uk} onChange={(uk) => onChange({ ...value, uk })} {...extra} />
      <Control label="English (EN)" value={value?.en} error={errors?.en} onChange={(en) => onChange({ ...value, en })} {...extra} />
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
    {dirty && !saving && (
      <span className="adm-dirty" role="status">
        Є незбережені зміни
      </span>
    )}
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

// Список з кількох рядків (кілька email, телефонів): «Додати», «Прибрати» біля кожного.
// errors — { [індекс]: повідомлення }; error — помилка всього списку.
export const StringListField = ({ legend, itemLabel, items, onChange, errors = {}, error, addLabel, max = 10, ...inputProps }) => (
  <fieldset className="adm-sublist">
    <legend>{legend}</legend>
    {error && <p className="adm-field-error">{error}</p>}
    {items.map((value, index) => (
      <div className="adm-subrow adm-subrow-list" key={index}>
        <TextInput
          label={`${itemLabel} ${index + 1}`}
          value={value}
          error={errors[index]}
          onChange={(v) => onChange(items.map((x, i) => (i === index ? v : x)))}
          {...inputProps}
        />
        <button type="button" className="adm-btn adm-btn-danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>
          Прибрати
        </button>
      </div>
    ))}
    <button type="button" className="adm-btn" disabled={items.length >= max} onClick={() => onChange([...items, ''])}>
      {addLabel}
    </button>
  </fieldset>
);

// Список двомовних багаторядкових полів (адреси): items = [{ uk, en }]
export const LangListField = ({ legend, itemLabel, items, onChange, errors = {}, error, addLabel, max = 10, rows = 3 }) => (
  <fieldset className="adm-sublist">
    <legend>{legend}</legend>
    {error && <p className="adm-field-error">{error}</p>}
    {items.map((value, index) => (
      <div className="adm-list-item" key={index}>
        <LangField
          label={`${itemLabel} ${index + 1}`}
          multiline
          rows={rows}
          error={errors[index]}
          value={value}
          onChange={(v) => onChange(items.map((x, i) => (i === index ? v : x)))}
        />
        <button type="button" className="adm-btn adm-btn-danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>
          Прибрати
        </button>
      </div>
    ))}
    <button type="button" className="adm-btn" disabled={items.length >= max} onClick={() => onChange([...items, { uk: '', en: '' }])}>
      {addLabel}
    </button>
  </fieldset>
);
