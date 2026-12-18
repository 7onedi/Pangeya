import { useState } from 'react';
import { adminFetch } from '../lib/adminApi';
import { TextInput } from '../components/forms';
import { useUnsavedGuard } from '../lib/unsaved';

const MIN_LENGTH = 8; // як на сервері (auth.js)
const MAX_BYTES = 72; // bcrypt ігнорує все, що далі 72 байтів

const EMPTY = { current: '', next: '', repeat: '' };

// Перевірка до запиту; повертає { поле: повідомлення }
const validate = ({ current, next, repeat }) => {
  const e = {};
  if (!current) e.current = 'Введіть поточний пароль';
  if (next.length < MIN_LENGTH) e.next = `Мінімум ${MIN_LENGTH} символів`;
  else if (new TextEncoder().encode(next).length > MAX_BYTES) e.next = 'Пароль задовгий (максимум 72 байти, кирилиця займає по 2)';
  else if (next === current) e.next = 'Новий пароль має відрізнятися від поточного';
  if (next !== repeat) e.repeat = 'Паролі не збігаються';
  return e;
};

const serverError = (status, code) => {
  if (status === 403) return { current: 'Невірний поточний пароль' };
  if (status === 401) return { form: 'Сесія завершилась. Оновіть сторінку і увійдіть знову' };
  if (status === 429) return { form: 'Забагато спроб. Спробуйте за 15 хвилин' };
  if (code === 'password_too_short') return { next: `Мінімум ${MIN_LENGTH} символів` };
  if (code === 'password_too_long') return { next: 'Пароль задовгий' };
  if (code === 'password_unchanged') return { next: 'Новий пароль має відрізнятися від поточного' };
  return { form: `Помилка сервера (${status}). Спробуйте ще раз` };
};

export default function PasswordEditor() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ saving: false, ok: false });
  useUnsavedGuard(Boolean(values.current || values.next || values.repeat));

  const set = (field) => (value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined, form: undefined }));
    setState((s) => ({ ...s, ok: false }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length) return setErrors(found);
    setState({ saving: true, ok: false });
    try {
      const res = await adminFetch('/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: values.current, newPassword: values.next }),
      });
      if (res.ok) {
        setValues(EMPTY);
        setErrors({});
        setState({ saving: false, ok: true });
        return;
      }
      const body = await res.json().catch(() => ({}));
      setErrors(serverError(res.status, body.error));
    } catch {
      setErrors({ form: 'Немає зв’язку з сервером' });
    }
    setState({ saving: false, ok: false });
  };

  const field = (name, label, autoComplete, hint) => (
    <>
      <TextInput label={label} type="password" autoComplete={autoComplete} value={values[name]} onChange={set(name)} aria-invalid={Boolean(errors[name])} />
      {hint && !errors[name] && <p className="adm-hint">{hint}</p>}
      {errors[name] && (
        <p className="adm-error" role="alert">
          {errors[name]}
        </p>
      )}
    </>
  );

  return (
    <>
      <h1>Пароль</h1>
      <p className="adm-hint">
        Зміна пароля для входу в адмінку. Після зміни всі інші відкриті сесії (на інших пристроях) буде завершено, а цю
        збережено.
      </p>
      <form noValidate onSubmit={submit}>
        <fieldset className="adm-block">
          <legend>Новий пароль</legend>
          {field('current', 'Поточний пароль', 'current-password')}
          {field('next', 'Новий пароль', 'new-password', `Мінімум ${MIN_LENGTH} символів. Краще довга фраза, яку легко запам’ятати.`)}
          {field('repeat', 'Повторіть новий пароль', 'new-password')}
          {errors.form && (
            <p className="adm-error" role="alert">
              {errors.form}
            </p>
          )}
        </fieldset>
        <div className="adm-actions">
          <button type="submit" disabled={state.saving || !values.current || !values.next || !values.repeat}>
            {state.saving ? 'Збереження…' : 'Змінити пароль'}
          </button>
          {state.ok && (
            <span className="adm-ok" role="status">
              Пароль змінено
            </span>
          )}
        </div>
      </form>
    </>
  );
}
