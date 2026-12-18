import { EditorStatus, SaveActions } from '../components/forms';
import GalleryPages from './gallery/GalleryPages';
import { removeUnusedUploads } from '../components/ListSection';
import { useContentEditor } from '../lib/useContentEditor';

const DEFAULTS = { gallery: [] };
const altText = (alt) => (typeof alt === 'string' ? alt : alt?.uk || alt?.en || '');

// Дзеркалить правила сервера (content-admin.js): у кожного елемента потрібен alt хоча б однією мовою
const validate = (key, pages) => {
  for (let p = 0; p < pages.length; p += 1) {
    for (let i = 0; i < pages[p].length; i += 1) {
      if (!altText(pages[p][i].alt).trim()) return `Сторінка ${p + 1}, елемент ${i + 1}: заповніть опис (alt) хоча б однією мовою`;
    }
  }
  return '';
};

export default function GalleryEditor() {
  const { status, values, meta, setValue, isDirty, save, reload } = useContentEditor(DEFAULTS, {
    validate,
    onSaved: removeUnusedUploads,
  });

  return (
    <>
      <h1>Галерея</h1>
      <p className="adm-hint">
        Сторінки галереї на сайті. Кожна сторінка має шаблон розкладки. Відео це посилання на YouTube. Слоти без фото не зберігаються. Зміни потрапляють на сайт після кнопки «Зберегти».
      </p>
      <EditorStatus status={status} onRetry={reload} />
      {status === 'ready' && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save('gallery');
          }}
        >
          <GalleryPages value={values.gallery ?? []} onChange={(v) => setValue('gallery', v)} />
          {meta.gallery?.error && (
            <p className="adm-error" role="alert">
              {meta.gallery.error}
            </p>
          )}
          <SaveActions dirty={isDirty('gallery')} saving={meta.gallery?.saving} ok={meta.gallery?.ok} />
        </form>
      )}
    </>
  );
}
