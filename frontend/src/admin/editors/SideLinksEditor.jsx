import { EditorStatus, SaveForm, TextInput } from '../components/forms';
import { useContentEditor } from '../lib/useContentEditor';
import { isEmail, isPhone, isWebUrl } from '../lib/validators';

const DEFAULTS = {
  sideLinks: { googlePhotosUrl: '', email: 'administrator@pangeya.org.ua', phone: '+380976402756' },
};

const validate = (key, v) => {
  const e = {};
  if (v.googlePhotosUrl && !isWebUrl(v.googlePhotosUrl)) e.googlePhotosUrl = 'Некоректне посилання. Повне посилання, що починається з https://';
  if (!v.email) e.email = 'Вкажіть email';
  else if (!isEmail(v.email)) e.email = 'Некоректна адреса';
  if (!v.phone) e.phone = 'Вкажіть номер телефону';
  else if (!isPhone(v.phone)) e.phone = 'Некоректний номер. Приклад: +380976402756';
  return e;
};

export default function SideLinksEditor() {
  const { status, values, meta, errors, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, { validate });
  const set = (field) => (value) => setValue('sideLinks', { ...values.sideLinks, [field]: value });

  return (
    <>
      <h1>Бокові посилання</h1>
      <p className="adm-hint">
        Три кнопки, що завжди видно збоку на сайті: Google Photos, Email і WhatsApp. Оновіть сторінку сайту, щоб побачити
        зміни.
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <SaveForm
          legend="Посилання"
          dirty={isDirty('sideLinks')}
          saving={meta.sideLinks?.saving}
          ok={meta.sideLinks?.ok}
          error={meta.sideLinks?.error}
          onSubmit={() => save('sideLinks')}
        >
          <TextInput
            label="Google Photos (посилання на альбом)"
            placeholder="https://photos.app.goo.gl/…"
            error={errors('sideLinks').googlePhotosUrl}
            value={values.sideLinks.googlePhotosUrl}
            onChange={set('googlePhotosUrl')}
          />
          <p className="adm-hint">Залиште порожнім, щоб кнопка Google Photos не показувалась.</p>
          <TextInput
            label="Email (кнопка відкриває лист на цю адресу)"
            type="email"
            error={errors('sideLinks').email}
            value={values.sideLinks.email}
            onChange={set('email')}
          />
          <TextInput
            label="Телефон WhatsApp (з кодом країни)"
            type="tel"
            placeholder="+380976402756"
            error={errors('sideLinks').phone}
            value={values.sideLinks.phone}
            onChange={set('phone')}
          />
        </SaveForm>
      )}
    </>
  );
}
