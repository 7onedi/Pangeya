import FileField from '../components/FileField';
import { LangField } from '../components/forms';
import { toBilingual } from '../../utils/i18n/localized';
import ListSection from '../components/ListSection';

const MAX_NAME = 100; // як у схемі сервера (content-admin.js)
const MAX_POSITION = 200;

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
  return e;
};

export default function TeamEditor() {
  return (
    <ListSection
      contentKey="team"
      title="Команда"
      hint="Порядок такий самий, як на сайті. Імʼя й посада показуються мовою, яку обрав відвідувач; якщо англійський переклад порожній, на сайті буде український текст. Учасників у два ряди по 4; якщо більше 8, на сайті вмикається карусель."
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
        </>
      )}
    />
  );
}
