import FileField from './FileField';
import { TextInput } from './forms';
import ListSection from './ListSection';

const validateMember = (m) => {
  const e = {};
  if (!m.name) e.name = 'Вкажіть ім’я';
  else if (m.name.length > 100) e.name = 'Ім’я задовге (максимум 100 символів)';
  if (!m.position) e.position = 'Вкажіть посаду';
  else if (m.position.length > 200) e.position = 'Посада задовга (максимум 200 символів)';
  if (!m.photo) e.photo = 'Завантажте фото';
  return e;
};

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
        </>
      )}
    />
  );
}
