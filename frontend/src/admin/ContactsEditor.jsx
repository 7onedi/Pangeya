import { EditorStatus, LangField, SaveForm, TextInput } from './forms';
import { useContentEditor } from './useContentEditor';
import { isEmail, isWebUrl } from './validators';

const DEFAULTS = {
  contact: { email: '', phone: '', whatsappUrl: '', telegramUrl: '', address: { uk: '', en: '' } },
};

const MAX_ADDRESS = 500; // як у схемі сервера (content-admin.js)
const URL_HINT = 'Повне посилання, що починається з https://';

// Повертає { поле: повідомлення } для всіх помилкових полів
const validateContact = (v) => {
  const e = {};
  if (!v.email) e.email = 'Вкажіть email';
  else if (!isEmail(v.email)) e.email = 'Некоректна адреса';
  if (!v.phone) e.phone = 'Вкажіть телефон';
  else if (v.phone.length > 50) e.phone = 'Максимум 50 символів';
  if (!isWebUrl(v.whatsappUrl)) e.whatsappUrl = `Некоректне посилання. ${URL_HINT}`;
  if (!isWebUrl(v.telegramUrl)) e.telegramUrl = `Некоректне посилання. ${URL_HINT}`;
  if ((v.address?.uk || '').length > MAX_ADDRESS || (v.address?.en || '').length > MAX_ADDRESS) {
    e.address = `Максимум ${MAX_ADDRESS} символів на кожну мову`;
  }
  return e;
};

const validate = (key, value) => validateContact(value);

export default function ContactsEditor() {
  const { status, values, meta, errors, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, { validate });
  const formProps = (key) => ({
    dirty: isDirty(key),
    saving: meta[key]?.saving,
    ok: meta[key]?.ok,
    error: meta[key]?.error,
    onSubmit: () => save(key),
  });

  return (
    <>
      <h1>Контакти і адреса</h1>
      <p className="adm-hint">
        Показуються у футері сайту: email, телефон з посиланнями на WhatsApp і Telegram та адреса. Оновіть сторінку сайту, щоб побачити зміни.
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <SaveForm legend="Контакти" {...formProps('contact')}>
            <TextInput
              label="Email"
              type="email"
              error={errors('contact').email}
              value={values.contact.email}
              onChange={(email) => setValue('contact', { ...values.contact, email })}
            />
            <TextInput
              label="Телефон (як на сайті)"
              type="tel"
              error={errors('contact').phone}
              value={values.contact.phone}
              onChange={(phone) => setValue('contact', { ...values.contact, phone })}
            />
            <TextInput
              label="Посилання на WhatsApp"
              placeholder="https://wa.me/380…"
              error={errors('contact').whatsappUrl}
              value={values.contact.whatsappUrl}
              onChange={(whatsappUrl) => setValue('contact', { ...values.contact, whatsappUrl })}
            />
            <TextInput
              label="Посилання на Telegram"
              placeholder="https://t.me/…"
              error={errors('contact').telegramUrl}
              value={values.contact.telegramUrl}
              onChange={(telegramUrl) => setValue('contact', { ...values.contact, telegramUrl })}
            />
            <LangField
              label="Адреса"
              multiline
              rows={3}
              error={errors('contact').address}
              value={values.contact.address ?? { uk: '', en: '' }}
              onChange={(address) => setValue('contact', { ...values.contact, address })}
            />
        </SaveForm>
      )}
    </>
  );
}
