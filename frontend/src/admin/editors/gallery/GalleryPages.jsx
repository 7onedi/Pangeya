import { useRef, useState } from 'react';
import FileField from '../../components/FileField';
import { LangField, Select, TextInput } from '../../components/forms';
import { galleryTemplates, detectTemplate, customTemplate } from './templates';
import { parseYouTubeId, toEmbedUrl, thumbUrl } from './youtube';

const YT_THUMB = 'https://img.youtube.com/vi/';
const normAlt = (a) => (typeof a === 'string' ? { uk: '', en: a } : { uk: a?.uk ?? '', en: a?.en ?? '' });
const isComplete = (i) => !!(i && i.src && (i.type !== 'video' || i.videoUrl));
const nextId = (pages) => 1 + Math.max(0, ...pages.flatMap((p) => p.slots.filter(Boolean).map((i) => i.id)));

// Сторінка = шаблон + масив слотів (елемент або null). gridArea елемента завжди дорівнює gridArea його слота.
const initPages = (value) =>
  value.map((items) => {
    const template = detectTemplate(items) || customTemplate(items);
    const slots = template.slots.map((area) => {
      const it = items.find((i) => i.gridArea === area);
      return it ? { ...it, alt: normAlt(it.alt) } : null;
    });
    return { template, slots };
  });

// У Content потрапляють лише заповнені слоти; порожні сторінки відкидаються
export const serialize = (pages) => pages.map((p) => p.slots.filter(isComplete)).filter((items) => items.length);

const TYPES = [
  { value: 'image', label: 'Фото' },
  { value: 'video', label: 'Відео (YouTube)' },
];

/**
 * Редактор сторінок галереї: вибір шаблону, слоти, перетягування, фото/відео, alt uk/en.
 * value — масив сторінок [[{ id, type, src, alt, gridArea, videoUrl? }]]; onChange(value) — без порожніх слотів.
 * Некерований: початкове value читається один раз (потрібен key, щоб скинути).
 */
export default function GalleryPages({ value = [], onChange }) {
  const [pages, setPages] = useState(() => initPages(value));
  // Старі дані (alt-рядок) нормалізуються до { uk, en }. Якщо після змін вміст такий, як на старті,
  // повертаємо оригінал, щоб «Зберегти» не вмикалося без реальних змін.
  const start = useRef(null);
  if (!start.current) start.current = { original: value, normalized: JSON.stringify(serialize(initPages(value))) };
  const [cur, setCur] = useState(0);
  const [sel, setSel] = useState(null);
  const [drag, setDrag] = useState(null);
  const [yt, setYt] = useState({ text: '', error: false });
  const [notice, setNotice] = useState('');

  const page = pages[cur];
  const item = page && sel !== null ? page.slots[sel] : null;
  const filledCount = page ? page.slots.filter(Boolean).length : 0;

  const commit = (next) => {
    setPages(next);
    const out = serialize(next);
    onChange(JSON.stringify(out) === start.current.normalized ? start.current.original : out);
  };
  const setPage = (fn) => commit(pages.map((p, i) => (i === cur ? fn(p) : p)));

  const select = (s) => {
    setSel(s);
    setYt({ text: page.slots[s]?.videoUrl || '', error: false });
    setNotice('');
  };

  const patchSlot = (s, patch) => {
    const base = page.slots[s] || { id: nextId(pages), type: 'image', src: '', alt: { uk: '', en: '' } };
    const next = { ...base, ...patch, gridArea: page.template.slots[s] };
    if (next.type !== 'video') delete next.videoUrl;
    setPage((p) => ({ ...p, slots: p.slots.map((x, k) => (k === s ? next : x)) }));
  };

  const clearSlot = (s) => setPage((p) => ({ ...p, slots: p.slots.map((x, k) => (k === s ? null : x)) }));

  const swap = (a, b) => {
    if (a === b) return;
    setPage((p) => {
      const slots = [...p.slots];
      [slots[a], slots[b]] = [slots[b], slots[a]];
      return { ...p, slots: slots.map((x, k) => (x ? { ...x, gridArea: p.template.slots[k] } : null)) };
    });
    setSel(b);
  };

  const addPage = (templateId) => {
    const template = galleryTemplates.find((t) => t.id === templateId);
    commit([...pages, { template, slots: template.slots.map(() => null) }]);
    setCur(pages.length);
    setSel(null);
    setNotice('');
  };

  const removePage = () => {
    commit(pages.filter((_, i) => i !== cur));
    setCur(Math.max(0, cur - 1));
    setSel(null);
    setNotice('');
  };

  const changeTemplate = (templateId) => {
    const template = galleryTemplates.find((t) => t.id === templateId);
    if (!template || template.id === page.template.id) return;
    const filled = page.slots.filter(Boolean);
    if (filled.length > template.slots.length) {
      setNotice(`У цей шаблон не вміщується ${filled.length} заповнених слотів (там ${template.slots.length}). Спочатку очистіть зайві.`);
      return;
    }
    setNotice('');
    setPage(() => ({
      template,
      slots: template.slots.map((area, k) => (filled[k] ? { ...filled[k], gridArea: area } : null)),
    }));
    setSel(null);
  };

  const onYouTube = (text) => {
    const id = parseYouTubeId(text);
    setYt({ text, error: !id && text !== '' });
    if (!id) return;
    const autoThumb = !item?.src || item.src.startsWith(YT_THUMB);
    patchSlot(sel, { videoUrl: toEmbedUrl(id), ...(autoThumb ? { src: thumbUrl(id) } : {}) });
  };

  const templateOptions = [
    ...(page?.template.id === 'custom' ? [{ value: 'custom', label: page.template.name }] : []),
    ...galleryTemplates.map((t) => ({ value: t.id, label: t.name })),
  ];

  return (
    <div className="adm-gallery">
      <div className="adm-gallery-tabs" role="tablist">
        {pages.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            className="adm-btn"
            aria-selected={i === cur}
            onClick={() => {
              setCur(i);
              setSel(null);
              setNotice('');
            }}
          >
            Сторінка {i + 1}
          </button>
        ))}
        {galleryTemplates.map((t) => (
          <button key={t.id} type="button" className="adm-btn" onClick={() => addPage(t.id)}>
            + {t.name}
          </button>
        ))}
      </div>

      {!page && <p className="adm-hint">Галерея порожня. Додайте сторінку з шаблоном розкладки.</p>}

      {page && (
        <>
          <div className="adm-gallery-bar">
            <Select label="Шаблон розкладки" value={page.template.id} onChange={changeTemplate} options={templateOptions} />
            <button type="button" className="adm-btn adm-btn-danger" onClick={removePage}>
              Видалити сторінку
            </button>
          </div>
          {notice && (
            <p className="adm-warn" role="alert">
              {notice}
            </p>
          )}

          <div className="adm-gallery-grid">
            {page.template.slots.map((area, s) => {
              const it = page.slots[s];
              const cls = ['adm-gallery-slot', sel === s && 'is-selected', it && !isComplete(it) && 'is-incomplete'].filter(Boolean).join(' ');
              return (
                <button
                  key={area}
                  type="button"
                  className={cls}
                  data-testid={`slot-${s}`}
                  aria-label={`Слот ${s + 1}`}
                  aria-pressed={sel === s}
                  draggable={!!it}
                  onDragStart={() => setDrag(s)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (drag !== null) swap(drag, s);
                    setDrag(null);
                  }}
                  onClick={() => select(s)}
                  style={{ gridArea: area, backgroundImage: it?.src ? `url(${it.src})` : 'none' }}
                >
                  {it?.type === 'video' && <span className="adm-gallery-badge">▶</span>}
                  {!it && <span className="adm-gallery-plus">+</span>}
                </button>
              );
            })}
          </div>
          <p className="adm-hint">Натисніть слот, щоб редагувати. Перетягніть заповнений слот на інший, щоб поміняти їх місцями.</p>

          {sel !== null && (
            <fieldset className="adm-block">
              <legend>Слот {sel + 1}</legend>
              <Select
                label="Тип слота"
                value={item?.type || 'image'}
                onChange={(type) => patchSlot(sel, { type })}
                options={TYPES}
              />
              {item?.type === 'video' && (
                <>
                  <TextInput label="YouTube-посилання" placeholder="https://youtu.be/…" value={yt.text} onChange={onYouTube} />
                  {yt.error && (
                    <p className="adm-error" role="alert">
                      Не схоже на посилання YouTube
                    </p>
                  )}
                </>
              )}
              <FileField
                label={item?.type === 'video' ? 'Обкладинка (за замовчуванням з YouTube)' : 'Фото'}
                folder="gallery"
                value={item?.src || ''}
                onChange={(src) => patchSlot(sel, { src })}
              />
              <LangField label="Опис (alt)" value={item?.alt || { uk: '', en: '' }} onChange={(alt) => patchSlot(sel, { alt })} />
              {item && !isComplete(item) && (
                <p className="adm-warn">Слот неповний і не буде збережений: {item.type === 'video' ? 'вкажіть посилання YouTube' : 'завантажте фото'}.</p>
              )}
              {item && (
                <button
                  type="button"
                  className="adm-btn adm-btn-danger"
                  onClick={() => {
                    clearSlot(sel);
                    setSel(null);
                  }}
                >
                  Очистити слот
                </button>
              )}
            </fieldset>
          )}
          {filledCount > 0 && <p className="adm-hint adm-count">Заповнено слотів на сторінці: {filledCount} з {page.template.slots.length}.</p>}
        </>
      )}
    </div>
  );
}
