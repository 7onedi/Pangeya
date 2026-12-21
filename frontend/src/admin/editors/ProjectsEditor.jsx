import FileField from '../components/FileField';
import { LangField, TextInput } from '../components/forms';
import ListSection from '../components/ListSection';
import { toBilingual } from '../../utils/i18n/localized';
import { isSitePath, isWebUrl } from '../lib/validators';

const MAX_TITLE = 200;

// Посилання на презентацію зберігається як { uk, en }; старий запис (один рядок) відкривається як українське посилання
const normalizeProject = (p) => ({ ...p, downloadUrl: toBilingual(p.downloadUrl) });
const badLink = (url) => url && !isWebUrl(url) && !isSitePath(url);

// Ключі 'title.uk' / 'title.en' збігаються зі шляхами в схемі сервера
const validateProject = (p) => {
  const e = {};
  [['uk', 'українську'], ['en', 'англійську']].forEach(([lang, name]) => {
    if (!p.title[lang]) e[`title.${lang}`] = `Заповніть ${name} назву`;
    else if (p.title[lang].length > MAX_TITLE) e[`title.${lang}`] = `Назва задовга (максимум ${MAX_TITLE} символів)`;
  });
  if (!p.image) e.image = 'Завантажте зображення';
  // Посилання необов'язкові: без нього кнопки «Перейти» на сайті немає.
  // Старі значення /downloads/*.pdf сервер ще приймає, тому не блокуємо збереження інших змін
  ['uk', 'en'].forEach((lang) => {
    if (badLink(p.downloadUrl[lang])) e[`downloadUrl.${lang}`] = 'Посилання некоректне (має починатися з https://)';
  });
  return e;
};

export default function ProjectsEditor() {
  return (
    <ListSection
      contentKey="projects"
      title="Проєкти"
      hint="Назва показується мовою, яку обрав відвідувач сайту. Презентація це посилання на PDF у Google Drive з доступом «Усі, хто має посилання»: можна дати окреме посилання українською й англійською. Якщо англійського немає, англомовним відвідувачам показується українське."
      addLabel="Додати проєкт"
      emptyTitle="Новий проєкт"
      itemTitle={(p) => p.title?.uk}
      transformItems={normalizeProject}
      newItem={(id) => ({ id, title: { uk: '', en: '' }, image: '', downloadUrl: { uk: '', en: '' } })}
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
            label="Посилання на презентацію українською (Google Drive), необов’язково"
            placeholder="https://drive.google.com/file/d/…"
            error={errors['downloadUrl.uk']}
            value={p.downloadUrl.uk}
            onChange={(uk) => set({ downloadUrl: { ...p.downloadUrl, uk } })}
          />
          <TextInput
            label="Посилання на презентацію англійською (Google Drive), необов’язково"
            placeholder="https://drive.google.com/file/d/…"
            error={errors['downloadUrl.en']}
            value={p.downloadUrl.en}
            onChange={(en) => set({ downloadUrl: { ...p.downloadUrl, en } })}
          />
          {(p.downloadUrl.uk.startsWith('/downloads/') || p.downloadUrl.en.startsWith('/downloads/')) && (
            <p className="adm-warn">Це старе посилання не працює, кнопку на сайті не показано. Вставте посилання на файл у Google Drive або очистіть поле.</p>
          )}
        </>
      )}
    />
  );
}
