import FileField from '../components/FileField';
import { TextInput } from '../components/forms';
import ListSection from '../components/ListSection';
import { isWebUrl } from '../lib/validators';

const validatePartner = (p) => {
  const e = {};
  if (!p.name) e.name = 'Вкажіть назву';
  else if (p.name.length > 200) e.name = 'Назва задовга (максимум 200 символів)';
  if (!p.logo) e.logo = 'Завантажте логотип';
  if (!isWebUrl(p.url)) e.url = 'Посилання на сайт некоректне (має починатися з https://)';
  if (!p.altText) e.altText = 'Вкажіть опис логотипу (для людей з вадами зору)';
  else if (p.altText.length > 200) e.altText = 'Опис логотипу задовгий (максимум 200 символів)';
  return e;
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
      renderItem={(p, set, errors) => (
        <>
          <TextInput label="Назва" error={errors.name} value={p.name} onChange={(name) => set({ name })} />
          <FileField label="Логотип" folder="partners" error={errors.logo} value={p.logo} onChange={(logo) => set({ logo })} />
          <TextInput label="Сайт партнера" placeholder="https://…" error={errors.url} value={p.url} onChange={(url) => set({ url })} />
          <TextInput
            label="Опис логотипу (alt)"
            placeholder="Наприклад: VinSmart logo"
            error={errors.altText}
            value={p.altText}
            onChange={(altText) => set({ altText })}
          />
        </>
      )}
    />
  );
}
