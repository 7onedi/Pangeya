import { EditorStatus, SaveForm, TextInput } from '../components/forms';
import { useContentEditor } from '../lib/useContentEditor';
import { isWebUrl } from '../lib/validators';

const FIELDS = [
  { id: 'volunteer', label: 'Волонтер' },
  { id: 'specialist', label: 'Спеціаліст' },
  { id: 'partner', label: 'Партнер' },
  { id: 'sponsor', label: 'Спонсор' },
];

const DEFAULTS = { joinUs: { volunteer: '', specialist: '', partner: '', sponsor: '' } };

const validate = (key, value) =>
  Object.fromEntries(
    FIELDS.filter(({ id }) => !isWebUrl(value[id])).map(({ id }) => [id, 'Некоректне посилання. Повне посилання, що починається з https://'])
  );

export default function JoinUsEditor() {
  const { status, values, meta, errors, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, { validate });

  return (
    <>
      <h1>Join Us</h1>
      <p className="adm-hint">
        Посилання на форми для кнопок «Приєднатись» на сайті. У Google Forms: «Надіслати» → іконка посилання → «Копіювати».
        Оновіть сторінку сайту, щоб побачити зміни.
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <SaveForm
          legend="Форми реєстрації"
          dirty={isDirty('joinUs')}
          saving={meta.joinUs?.saving}
          ok={meta.joinUs?.ok}
          error={meta.joinUs?.error}
          onSubmit={() => save('joinUs')}
        >
          {FIELDS.map(({ id, label }) => (
            <TextInput
              key={id}
              label={`Форма: ${label}`}
              placeholder="https://docs.google.com/forms/…"
              error={errors('joinUs')[id]}
              value={values.joinUs[id]}
              onChange={(url) => setValue('joinUs', { ...values.joinUs, [id]: url })}
            />
          ))}
        </SaveForm>
      )}
    </>
  );
}
