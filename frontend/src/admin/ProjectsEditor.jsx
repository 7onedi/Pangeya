import FileField from './FileField';
import { LangField, TextInput } from './forms';
import ListSection from './ListSection';
import { isSitePath, isWebUrl } from './validators';

const MAX_TITLE = 200;

const validateProject = (p) => {
  if (!p.title.uk || !p.title.en) return 'заповніть назву обома мовами';
  if (p.title.uk.length > MAX_TITLE || p.title.en.length > MAX_TITLE) return `назва задовга (максимум ${MAX_TITLE} символів)`;
  if (!p.image) return 'завантажте зображення';
  if (!p.downloadUrl) return 'вкажіть посилання на презентацію';
  // Старі значення /downloads/*.pdf сервер ще приймає, тому не блокуємо збереження інших змін
  if (!isWebUrl(p.downloadUrl) && !isSitePath(p.downloadUrl)) return 'посилання на презентацію некоректне (має починатися з https://)';
  return '';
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
      renderItem={(p, set) => (
        <>
          <LangField label="Назва" value={p.title} onChange={(title) => set({ title })} />
          <FileField label="Зображення" folder="projects" value={p.image} onChange={(image) => set({ image })} />
          <TextInput
            label="Посилання на презентацію (Google Drive)"
            placeholder="https://drive.google.com/file/d/…"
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
