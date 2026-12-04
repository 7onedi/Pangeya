import FileField from './FileField';
import { Select, TextInput } from './forms';
import ListSection from './ListSection';
import { isEmail, isWebUrl } from './validators';

const LINK_TYPES = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'github', label: 'GitHub' },
  { value: 'website', label: 'Сайт' },
  { value: 'email', label: 'Email' },
];
const MAX_LINKS = 10;

const stripMailto = (url) => url.replace(/^mailto:/i, '');
const typeLabel = (type) => LINK_TYPES.find((t) => t.value === type)?.label ?? type;

const validateMember = (m) => {
  const e = {};
  if (!m.name) e.name = 'Вкажіть ім’я';
  else if (m.name.length > 100) e.name = 'Ім’я задовге (максимум 100 символів)';
  if (!m.position) e.position = 'Вкажіть посаду';
  else if (m.position.length > 200) e.position = 'Посада задовга (максимум 200 символів)';
  if (!m.photo) e.photo = 'Завантажте фото';
  for (const link of m.socialLinks) {
    const ok = link.type === 'email' ? isEmail(stripMailto(link.url)) : isWebUrl(link.url);
    if (!ok) {
      e.socialLinks =
        link.type === 'email'
          ? 'Некоректний email у контактах'
          : `Посилання «${typeLabel(link.type)}» некоректне (має починатися з https://)`;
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
      <legend>Соцмережі й контакти</legend>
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
            <TextInput
              label="Email"
              type="email"
              value={stripMailto(link.url)}
              onChange={(v) => setRow(index, { url: `mailto:${stripMailto(v.trim())}` })}
            />
          ) : (
            <TextInput label="Посилання" placeholder="https://…" value={link.url} onChange={(url) => setRow(index, { url })} />
          )}
          <button type="button" className="adm-btn adm-btn-danger" onClick={() => onChange(links.filter((_, i) => i !== index))}>
            Прибрати
          </button>
        </div>
      ))}
      <button
        type="button"
        className="adm-btn"
        disabled={links.length >= MAX_LINKS}
        onClick={() => onChange([...links, { type: 'facebook', url: '' }])}
      >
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
      hint="Порядок такий самий, як на сайті. На сайті показується по 8 учасників на сторінці."
      addLabel="Додати учасника"
      emptyTitle="Новий учасник"
      itemTitle={(m) => m.name}
      newItem={(id) => ({ id, name: '', position: '', photo: '', socialLinks: [] })}
      validateItem={validateMember}
      renderItem={(m, set, errors) => (
        <>
          <TextInput label="Ім’я" error={errors.name} value={m.name} onChange={(name) => set({ name })} />
          <TextInput label="Посада" error={errors.position} value={m.position} onChange={(position) => set({ position })} />
          <FileField label="Фото" folder="team" error={errors.photo} value={m.photo} onChange={(photo) => set({ photo })} />
          <SocialLinksField links={m.socialLinks} error={errors.socialLinks} onChange={(socialLinks) => set({ socialLinks })} />
        </>
      )}
    />
  );
}
