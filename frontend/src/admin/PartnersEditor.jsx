import FileField from './FileField';
import { TextInput } from './forms';
import ListSection from './ListSection';
import { isWebUrl } from './validators';

const validatePartner = (p) => {
  if (!p.name) return 'вкажіть назву';
  if (p.name.length > 200) return 'назва задовга (максимум 200 символів)';
  if (!p.logo) return 'завантажте логотип';
  if (!isWebUrl(p.url)) return 'посилання на сайт некоректне (має починатися з https://)';
  if (!p.altText) return 'вкажіть опис логотипу (для людей з вадами зору)';
  if (p.altText.length > 200) return 'опис логотипу задовгий (максимум 200 символів)';
  return '';
};

export default function PartnersEditor() {
  return (
    <ListSection
      contentKey="partners"
      title="Партнери"
      hint="Логотипи показуються каруселлю в порядку списку. Краще завантажувати логотип на прозорому або білому фоні."
      addLabel="Додати партнера"
      emptyTitle="Новий партнер"
      itemTitle={(p) => p.name}
      newItem={(id) => ({ id, name: '', logo: '', url: '', altText: '' })}
      validateItem={validatePartner}
      renderItem={(p, set) => (
        <>
          <TextInput label="Назва" value={p.name} onChange={(name) => set({ name })} />
          <FileField label="Логотип" folder="partners" value={p.logo} onChange={(logo) => set({ logo })} />
          <TextInput label="Сайт партнера" placeholder="https://…" value={p.url} onChange={(url) => set({ url })} />
          <TextInput
            label="Опис логотипу (alt)"
            placeholder="Наприклад: VinSmart logo"
            value={p.altText}
            onChange={(altText) => set({ altText })}
          />
        </>
      )}
    />
  );
}
