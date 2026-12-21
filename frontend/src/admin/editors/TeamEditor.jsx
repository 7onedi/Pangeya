import FileField from '../components/FileField';
import { LangField, Select, TextInput } from '../components/forms';
import { toBilingual } from '../../utils/i18n/localized';
import ListSection from '../components/ListSection';
import { isEmail, isWebUrl } from '../lib/validators';

const MAX_NAME = 100; // як у схемі сервера (content-admin.js)
const MAX_POSITION = 200;
const MAX_LINKS = 10; // як у схемі сервера

// Ті самі типи, що в схемі сервера (content-admin.js) і в іконках сайту
const LINK_TYPES = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'github', label: 'GitHub' },
  { value: 'website', label: 'Сайт' },
  { value: 'email', label: 'Email' },
];
const stripMailto = (url) => url.replace(/^mailto:/i, '');
const typeLabel = (type) => LINK_TYPES.find((t) => t.value === type)?.label ?? type;

// Старі записи (name і position рядками) відкриваються як українські тексти
const normalizeMember = (m) => ({ ...m, name: toBilingual(m.name), position: toBilingual(m.position) });

// Ключі 'name.uk', 'position.en' збігаються зі шляхами в схемі сервера; англійський переклад необов'язковий
const validateMember = (m) => {
  const e = {};
  if (!m.name.uk) e['name.uk'] = 'Вкажіть ім’я українською';
  if (m.name.uk.length > MAX_NAME) e['name.uk'] = `Ім’я задовге (максимум ${MAX_NAME} символів)`;
  if (m.name.en.length > MAX_NAME) e['name.en'] = `Ім’я задовге (максимум ${MAX_NAME} символів)`;
  if (!m.position.uk) e['position.uk'] = 'Вкажіть посаду українською';
  if (m.position.uk.length > MAX_POSITION) e['position.uk'] = `Посада задовга (максимум ${MAX_POSITION} символів)`;
  if (m.position.en.length > MAX_POSITION) e['position.en'] = `Посада задовга (максимум ${MAX_POSITION} символів)`;
  if (!m.photo) e.photo = 'Завантажте фото';
  for (const link of m.socialLinks ?? []) {
    const ok = link.type === 'email' ? isEmail(stripMailto(link.url)) : isWebUrl(link.url);
    if (!ok) {
      e.socialLinks = link.type === 'email' ? 'Некоректний email у соцмережах' : `Посилання «${typeLabel(link.type)}» некоректне (має починатися з https://)`;
      break;
    }
  }
  return e;
};

// Email зберігається як mailto:адреса, у формі показуємо лише адресу
function SocialLinksField({ links, onChange, error }) {
  const setRow = (index, patch) => onChange(links.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  return (
    <fieldset className="adm-sublist">
      <legend>Соцмережі та контакти</legend>
      {error && <p className="adm-field-error">{error}</p>}
      {links.map((link, index) => (
        <div className="adm-subrow" key={index}>
          <Select
            label="Тип"
            value={link.type}
            options={LINK_TYPES}
            onChange={(type) => setRow(index, { type, url: (type === 'email') !== (link.type === 'email') ? '' : link.url })}
          />
          {link.type === 'email' ? (
            <TextInput label="Email" type="email" value={stripMailto(link.url)} onChange={(v) => setRow(index, { url: `mailto:${stripMailto(v.trim())}` })} />
          ) : (
            <TextInput label="Посилання" placeholder="https://…" value={link.url} onChange={(url) => setRow(index, { url })} />
          )}
          <button type="button" className="adm-btn adm-btn-danger" onClick={() => onChange(links.filter((_, i) => i !== index))}>
            Прибрати
          </button>
        </div>
      ))}
      <button type="button" className="adm-btn" disabled={links.length >= MAX_LINKS} onClick={() => onChange([...links, { type: 'facebook', url: '' }])}>
        Додати посилання
      </button>
    </fieldset>
  );
}

export default function TeamEditor() {
  return (
    <ListSection
      contentKey="team"
      title="Команда"
      hint="Порядок такий самий, як на сайті. Імʼя й посада показуються мовою, яку обрав відвідувач; якщо англійський переклад порожній, на сайті буде український текст. Учасників у два ряди по 4; якщо більше 8, на сайті вмикається карусель. Соцмережі й email учасника показуються під його посадою на сайті."
      addLabel="Додати учасника"
      emptyTitle="Новий учасник"
      itemTitle={(m) => m.name?.uk}
      transformItems={normalizeMember}
      newItem={(id) => ({ id, name: { uk: '', en: '' }, position: { uk: '', en: '' }, photo: '', socialLinks: [] })}
      validateItem={validateMember}
      renderItem={(m, set, errors) => (
        <>
          <LangField label="Ім’я" errors={{ uk: errors['name.uk'], en: errors['name.en'] }} value={m.name} onChange={(name) => set({ name })} />
          <LangField
            label="Посада"
            errors={{ uk: errors['position.uk'], en: errors['position.en'] }}
            value={m.position}
            onChange={(position) => set({ position })}
          />
          <FileField label="Фото" folder="team" error={errors.photo} value={m.photo} onChange={(photo) => set({ photo })} />
          <SocialLinksField links={m.socialLinks ?? []} error={errors.socialLinks} onChange={(socialLinks) => set({ socialLinks })} />
        </>
      )}
    />
  );
}
