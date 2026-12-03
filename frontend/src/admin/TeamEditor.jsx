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
  if (!m.name) return 'вкажіть ім’я';
  if (m.name.length > 100) return 'ім’я задовге (максимум 100 символів)';
  if (!m.position) return 'вкажіть посаду';
  if (m.position.length > 200) return 'посада задовга (максимум 200 символів)';
  if (!m.photo) return 'завантажте фото';
  for (const link of m.socialLinks) {
    const ok = link.type === 'email' ? isEmail(stripMailto(link.url)) : isWebUrl(link.url);
    if (!ok) {
      return link.type === 'email'
        ? 'некоректний email у контактах'
        : `посилання «${typeLabel(link.type)}» некоректне (має починатися з https://)`;
    }
  }
  return '';
};

// Email зберігається як mailto:адреса, у формі показуємо лише адресу
function SocialLinksField({ links, onChange }) {
  const setRow = (index, patch) => onChange(links.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  return (
    <fieldset className="adm-sublist">
      <legend>Соцмережі й контакти</legend>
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
      renderItem={(m, set) => (
        <>
          <TextInput label="Ім’я" value={m.name} onChange={(name) => set({ name })} />
          <TextInput label="Посада" value={m.position} onChange={(position) => set({ position })} />
          <FileField label="Фото" folder="team" value={m.photo} onChange={(photo) => set({ photo })} />
          <SocialLinksField links={m.socialLinks} onChange={(socialLinks) => set({ socialLinks })} />
        </>
      )}
    />
  );
}
