import FileField from './FileField';
import { LangField, TextInput } from './forms';
import ListSection from './ListSection';
import { isSitePath, isWebUrl } from './validators';

const MAX_TITLE = 200;

// Ключі 'title.uk' / 'title.en' збігаються зі шляхами в схемі сервера
const validateProject = (p) => {
  const e = {};
  [['uk', 'українську'], ['en', 'англійську']].forEach(([lang, name]) => {
    if (!p.title[lang]) e[`title.${lang}`] = `Заповніть ${name} назву`;
    else if (p.title[lang].length > MAX_TITLE) e[`title.${lang}`] = `Назва задовга (максимум ${MAX_TITLE} символів)`;
  });
  if (!p.image) e.image = 'Завантажте зображення';
  if (!p.downloadUrl) e.downloadUrl = 'Вкажіть посилання на презентацію';
  // Старі значення /downloads/*.pdf сервер ще приймає, тому не блокуємо збереження інших змін
  else if (!isWebUrl(p.downloadUrl) && !isSitePath(p.downloadUrl)) e.downloadUrl = 'Посилання некоректне (має починатися з https://)';
  return e;
};

export default function ProjectsEditor() {
  return (
    <ListSection
      contentKey="projects"
      title="Проєкти"
      hint="Назва показується мовою, яку обрав відвідувач сайту. Презентація це посилання на PDF у Google Drive з доступом «Усі, хто має посилання»."
      addLabel="Додати проєкт"
      emptyTitle="Новий проєкт"
      itemTitle={(p) => p.title?.uk}
      newItem={(id) => ({ id, title: { uk: '', en: '' }, image: '', downloadUrl: '' })}
      validateItem={validateProject}
      renderItem={(p, set, errors) => (
        <>
          <LangField
            label="Назва"
            errors={{ uk: errors['title.uk'], en: errors['title.en'] }}
            value={p.title}
            onChange={(title) => set({ title })}
          />
          <FileField label="Зображення" folder="projects" error={errors.image} value={p.image} onChange={(image) => set({ image })} />
          <TextInput
            label="Посилання на презентацію (Google Drive)"
            placeholder="https://drive.google.com/file/d/…"
            error={errors.downloadUrl}
            value={p.downloadUrl}
            onChange={(downloadUrl) => set({ downloadUrl })}
          />
          {p.downloadUrl.startsWith('/downloads/') && (
            <p className="adm-warn">Це старе посилання не працює. Вставте посилання на файл у Google Drive.</p>
          )}
        </>
      )}
    />
  );
}
