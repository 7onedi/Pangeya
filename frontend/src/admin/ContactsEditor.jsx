import { EditorStatus, LangField, SaveForm, TextInput } from './forms';
import { useContentEditor } from './useContentEditor';
import { isEmail, isWebUrl } from './validators';

const DEFAULTS = {
  contact: { email: '', phone: '', whatsappUrl: '', telegramUrl: '', address: { uk: '', en: '' } },
  social: [],
};

// Іконки у футері є лише для цих мереж (Footer.jsx), тому інші назви не додаємо:
// посилання без іконки на сайті було б невидимим.
const NETWORKS = ['Facebook', 'Telegram', 'Instagram', 'Flickr'];

const MAX_ADDRESS = 500; // як у схемі сервера (content-admin.js)

const URL_HINT = 'Повне посилання, що починається з https://';

// Повертає { поле: повідомлення } для всіх помилкових полів; для соцмереж ключ це назва мережі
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

const validateSocial = (list) =>
  Object.fromEntries(list.filter((s) => !isWebUrl(s.url)).map((s) => [s.name, `Некоректне посилання. ${URL_HINT}`]));

const validate = (key, value) => (key === 'contact' ? validateContact(value) : validateSocial(value));

// Оновлює посилання однієї мережі; порожнє посилання прибирає мережу з сайту.
// Порядок стабільний (як у NETWORKS), невідомі мережі з БД зберігаються без змін.
const withNetwork = (list, name, url) => {
  const next = new Map(list.map((s) => [s.name, s.url]));
  if (url.trim() === '') next.delete(name);
  else next.set(name, url);
  const known = NETWORKS.filter((n) => next.has(n)).map((n) => ({ name: n, url: next.get(n) }));
  const extra = list.filter((s) => !NETWORKS.includes(s.name) && next.has(s.name)).map((s) => ({ name: s.name, url: next.get(s.name) }));
  return [...known, ...extra];
};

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
      <h1>Контакти і соцмережі</h1>
      <p className="adm-hint">
        Показуються у футері сайту. Кожен блок зберігається окремо. Оновіть сторінку сайту, щоб побачити зміни.
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <>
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
              label="Адреса (у футері, під написом «Адреса» / «Address»)"
              multiline
              rows={3}
              error={errors('contact').address}
              value={values.contact.address ?? { uk: '', en: '' }}
              onChange={(address) => setValue('contact', { ...values.contact, address })}
            />
          </SaveForm>

          <SaveForm
            legend="Соцмережі"
            hint="Залиште поле порожнім, щоб прибрати мережу з сайту."
            {...formProps('social')}
          >
            {NETWORKS.map((name) => (
              <TextInput
                key={name}
                label={name}
                placeholder="https://…"
                error={errors('social')[name]}
                value={values.social.find((s) => s.name === name)?.url ?? ''}
                onChange={(url) => setValue('social', withNetwork(values.social, name, url))}
              />
            ))}
          </SaveForm>
        </>
      )}
    </>
  );
}
