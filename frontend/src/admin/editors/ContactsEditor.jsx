import { EditorStatus, LangListField, SaveForm, StringListField } from '../components/forms';
import { useContentEditor } from '../lib/useContentEditor';
import { normalizeContact } from '../../utils/content/contact';
import { isEmail } from '../lib/validators';

const DEFAULTS = { contact: { emails: [], phones: [], addresses: [] } };

const MAX_ITEMS = 10; // як у схемі сервера (content-admin.js)
const MAX_ADDRESS = 500;
const MAX_PHONE = 50;

// Старий запис (email/phone/address по одному) показуємо як списки з одним елементом
const transform = (key, value) => normalizeContact(value);

// Повертає { поле: повідомлення }; помилки елементів мають ключі 'emails.0', 'phones.1', 'addresses.0'
const validateContact = (v) => {
  const e = {};
  v.emails.forEach((email, i) => {
    if (!email) e[`emails.${i}`] = 'Заповніть або прибрайте порожнє поле';
    else if (!isEmail(email)) e[`emails.${i}`] = 'Некоректна адреса';
  });
  v.phones.forEach((phone, i) => {
    if (!phone) e[`phones.${i}`] = 'Заповніть або прибрайте порожнє поле';
    else if (phone.length > MAX_PHONE) e[`phones.${i}`] = `Максимум ${MAX_PHONE} символів`;
  });
  v.addresses.forEach((a, i) => {
    if (!a.uk && !a.en) e[`addresses.${i}`] = 'Заповніть адресу хоча б однією мовою або прибирайте блок';
    else if (a.uk.length > MAX_ADDRESS || a.en.length > MAX_ADDRESS) e[`addresses.${i}`] = `Максимум ${MAX_ADDRESS} символів на кожну мову`;
  });
  return e;
};

const validate = (key, value) => validateContact(value);

// { '0': msg, ... } для елементів списку prefix
const itemErrors = (errors, prefix) =>
  Object.fromEntries(Object.entries(errors).filter(([k]) => k.startsWith(`${prefix}.`)).map(([k, msg]) => [k.slice(prefix.length + 1), msg]));

export default function ContactsEditor() {
  const { status, values, meta, errors, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, { validate, transform });
  const set = (field) => (value) => setValue('contact', { ...values.contact, [field]: value });
  const errs = errors('contact');

  return (
    <>
      <h1>Контакти і адреса</h1>
      <p className="adm-hint">
        Показуються у футері сайту. Можна додати кілька email, телефонів і адрес; порожній список ховає свій блок. Оновіть
        сторінку сайту, щоб побачити зміни.
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <SaveForm
          legend="Контакти"
          dirty={isDirty('contact')}
          saving={meta.contact?.saving}
          ok={meta.contact?.ok}
          error={meta.contact?.error}
          onSubmit={() => save('contact')}
        >
          <StringListField
            legend="Email"
            itemLabel="Email"
            type="email"
            items={values.contact.emails}
            errors={itemErrors(errs, 'emails')}
            addLabel="Додати email"
            max={MAX_ITEMS}
            onChange={set('emails')}
          />
          <StringListField
            legend="Телефони"
            itemLabel="Телефон"
            type="tel"
            items={values.contact.phones}
            errors={itemErrors(errs, 'phones')}
            addLabel="Додати телефон"
            max={MAX_ITEMS}
            onChange={set('phones')}
          />
          <LangListField
            legend="Адреси"
            itemLabel="Адреса"
            items={values.contact.addresses}
            errors={itemErrors(errs, 'addresses')}
            addLabel="Додати адресу"
            max={MAX_ITEMS}
            onChange={set('addresses')}
          />
        </SaveForm>
      )}
    </>
  );
}
