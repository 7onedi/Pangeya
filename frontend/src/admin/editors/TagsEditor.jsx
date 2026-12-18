import { TextInput } from '../components/forms';
import ListSection from '../components/ListSection';
import { isWebUrl } from '../lib/validators';

const validateTag = (t) => {
  const e = {};
  if (!t.text) e.text = 'Вкажіть текст тега';
  else if (t.text.length > 100) e.text = 'Текст задовгий (максимум 100 символів)';
  if (!isWebUrl(t.url)) e.url = 'Посилання некоректне (має починатися з https://)';
  return e;
};

export default function TagsEditor() {
  return (
    <ListSection
      contentKey="tags"
      title="Теги"
      hint="Хештеги в блоці «Теги» на сайті. Кожен тег веде за своїм посиланням."
      addLabel="Додати тег"
      emptyTitle="Новий тег"
      itemTitle={(t) => t.text}
      newItem={(id) => ({ id, text: '', url: '' })}
      validateItem={validateTag}
      renderItem={(t, set, errors) => (
        <>
          <TextInput label="Текст" placeholder="#pangeyaultima" error={errors.text} value={t.text} onChange={(text) => set({ text })} />
          <TextInput label="Посилання" placeholder="https://…" error={errors.url} value={t.url} onChange={(url) => set({ url })} />
        </>
      )}
    />
  );
}
