import { TextInput } from './forms';
import ListSection from './ListSection';
import { isWebUrl } from './validators';

const validateTag = (t) => {
  if (!t.text) return 'вкажіть текст тега';
  if (t.text.length > 100) return 'текст задовгий (максимум 100 символів)';
  if (!isWebUrl(t.url)) return 'посилання некоректне (має починатися з https://)';
  return '';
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
      renderItem={(t, set) => (
        <>
          <TextInput label="Текст" placeholder="#pangeyaultima" value={t.text} onChange={(text) => set({ text })} />
          <TextInput label="Посилання" placeholder="https://…" value={t.url} onChange={(url) => set({ url })} />
        </>
      )}
    />
  );
}
