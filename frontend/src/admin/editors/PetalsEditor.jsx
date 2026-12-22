import { useEffect, useId, useRef, useState } from 'react';
import CardGrid from '../../components/Flower/Cards/CardGrid';
import FlowerMenu from '../../components/Flower/FlowerMenu';
import { mediaUrl } from '../lib/adminApi';
import FileField from '../components/FileField';
import { LangField, TextInput } from '../components/forms';
import { toBilingual } from '../../utils/i18n/localized';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { cardItems, localizePetals } from '../../components/Flower/petalsView';
import ListSection from '../components/ListSection';
import { menuItems } from '../../components/Flower/config';
import { isSitePath, isWebUrl } from '../lib/validators';

const MAX_TITLE = 60; // як у схемі сервера (content-admin.js)
const MAX_DESCRIPTION = 120;
const MAX_SHIFT = 100;
const SCALE = { min: 0.5, max: 3 };
const HEX = /^#[0-9a-fA-F]{6}$/;

const isNum = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

// Старі записи (назва й опис рядками) відкриваються як український текст
const normalizePetal = (p) => ({ ...p, text: { ...p.text, title: toBilingual(p.text?.title), description: toBilingual(p.text?.description) } });

// Ключі помилок: title.uk, title.en, description.uk, description.en, route, color, icon, iconScale, background, offset
const validatePetal = (p) => {
  const e = {};
  if (!p.text.title.uk) e['title.uk'] = 'Вкажіть українську назву';
  for (const lang of ['uk', 'en']) {
    if (p.text.title[lang].length > MAX_TITLE) e[`title.${lang}`] = `Назва задовга (максимум ${MAX_TITLE} символів)`;
  }
  if (p.text.description.uk.length > MAX_DESCRIPTION) e['description.uk'] = `Опис задовгий (максимум ${MAX_DESCRIPTION} символів)`;
  if (p.text.description.en.length > MAX_DESCRIPTION) e['description.en'] = `Опис задовгий (максимум ${MAX_DESCRIPTION} символів)`;
  if (!HEX.test(p.color)) e.color = 'Колір має бути у форматі #RRGGBB';
  if (!p.icon.path) e.icon = 'Завантажте іконку';
  if (!isNum(p.icon.scale, SCALE.min, SCALE.max)) e.iconScale = `Масштаб іконки від ${SCALE.min} до ${SCALE.max}`;
  if (!p.backgroundImage.src) e.background = 'Завантажте фон пелюстки';
  if (![p.text.offset.x, p.text.offset.y].every((v) => isNum(v, -MAX_SHIFT, MAX_SHIFT))) e.offset = `Зсув тексту має бути числом від -${MAX_SHIFT} до ${MAX_SHIFT}`;
  if (p.route && !isWebUrl(p.route) && !isSitePath(p.route)) e.route = 'Посилання має бути шляхом на сайті (/craft) або починатися з https://';
  return e;
};

// Порожнє поле лишається порожнім (щоб можна було стерти і ввести заново), валідація не пропустить його
const NumberField = ({ label, value, onChange, error, step = 1, min, max }) => (
  <TextInput
    type="number"
    inputMode="decimal"
    label={label}
    error={error}
    step={step}
    min={min}
    max={max}
    value={value}
    onChange={(v) => onChange(v === '' ? '' : Number(v))}
  />
);

// Поточні кольори пелюсток (з початкового набору Pangeya): окрема палітра, щоб їх можна було повернути одним кліком
const PALETTE = [...new Set(menuItems.map((m) => m.color.toLowerCase()))];

const ColorField = ({ label, value, onChange, error }) => {
  const id = useId();
  const current = (value || '').toLowerCase();
  return (
    <div className={error ? 'adm-field adm-field-invalid' : 'adm-field'}>
      <label htmlFor={id}>{label}</label>
      <div className="adm-color">
        <input id={id} type="color" value={HEX.test(value) ? value.toLowerCase() : '#000000'} onChange={(e) => onChange(e.target.value)} />
        <input
          className="adm-input"
          aria-label={`${label} (HEX)`}
          aria-invalid={error ? 'true' : undefined}
          value={value}
          maxLength={7}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <div className="adm-palette" role="group" aria-label={`${label}: палітра Pangeya`}>
        {PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            className="adm-swatch"
            style={{ backgroundColor: color }}
            title={color.toUpperCase()}
            aria-label={color.toUpperCase()}
            aria-pressed={current === color}
            onClick={() => onChange(color.toUpperCase())}
          />
        ))}
      </div>
      {error && <p className="adm-field-error">{error}</p>}
    </div>
  );
};

// Прев'ю: ті самі FlowerMenu (колесо) і CardGrid (мобільні картки), що на сайті, з поточними (ще не збереженими)
// значеннями. Лише для перегляду: кліки і фокус вимкнені, щоб пелюстка не переходила за посиланням.
// На широкому екрані стоїть у правій порожній частині (CSS), на вузькому йде блоком над списком.
const PetalsPreview = ({ items }) => {
  const [view, setView] = useState('wheel');
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.inert = true;
  });
  const { language } = useLanguage();
  const withApi = localizePetals(items, language).map((p) => ({
    ...p,
    icon: { ...p.icon, path: mediaUrl(p.icon.path) },
    backgroundImage: { ...p.backgroundImage, src: mediaUrl(p.backgroundImage.src) },
    cardImage: p.cardImage?.src ? { src: mediaUrl(p.cardImage.src) } : undefined,
  }));
  return (
    <div className="adm-petals-aside">
      <div className="adm-petals-tabs" role="tablist" aria-label="Вигляд прев’ю">
        {[
          ['wheel', 'Колесо'],
          ['cards', 'Мобільні картки'],
        ].map(([id, label]) => (
          <button key={id} type="button" role="tab" className="adm-btn" aria-selected={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="adm-petals-preview" ref={ref} aria-label="Прев’ю квітки">
        {view === 'wheel' ? <FlowerMenu items={withApi} /> : <CardGrid items={cardItems(withApi)} />}
      </div>
    </div>
  );
};

export default function PetalsEditor() {
  return (
    <ListSection
      contentKey="petals"
      title="Flower-пелюстки"
      hint="Пелюстки квітки на головній і картки на телефоні. Кількість фіксована: можна змінювати вигляд, посилання і порядок. Порядок задає розташування по колу, починаючи зверху за годинниковою стрілкою. Нову картинку фону достатньо завантажити: сайт сам вирізає її центр у формі пелюстки. Для мобільної картки можна завантажити окреме зображення, без нього картка бере фон пелюстки. Назва й опис показуються мовою відвідувача; якщо англійський переклад порожній, на сайті буде український."
      emptyTitle="Пелюстка"
      allowAddRemove={false}
      transformItems={normalizePetal}
      itemTitle={(p) => p.text?.title?.uk}
      validateItem={validatePetal}
      renderAbove={(items) => items.length > 0 && <PetalsPreview items={items} />}
      renderItem={(p, set, errors) => {
        const setText = (patch) => set({ text: { ...p.text, ...patch } });
        const setOffset = (patch) => setText({ offset: { ...p.text.offset, ...patch } });
        const setIcon = (patch) => set({ icon: { ...p.icon, ...patch } });
        const setBg = (patch) => set({ backgroundImage: { ...p.backgroundImage, ...patch } });
        return (
          <>
            <LangField
              label="Назва"
              errors={{ uk: errors['title.uk'], en: errors['title.en'] }}
              value={p.text.title}
              onChange={(title) => setText({ title })}
            />
            <LangField
              label="Опис (показується при наведенні)"
              errors={{ uk: errors['description.uk'], en: errors['description.en'] }}
              value={p.text.description}
              onChange={(description) => setText({ description })}
            />
            <TextInput
              label="Посилання"
              placeholder="/craft або https://…"
              error={errors.route}
              value={p.route ?? ''}
              onChange={(route) => set({ route: route === '' ? undefined : route })}
            />
            <ColorField label="Колір пелюстки" error={errors.color} value={p.color} onChange={(color) => set({ color })} />
            <FileField label="Іконка" folder="petals-icons" error={errors.icon} value={p.icon.path} onChange={(path) => setIcon({ path })} />
            <NumberField label="Масштаб іконки" error={errors.iconScale} step={0.05} min={SCALE.min} max={SCALE.max} value={p.icon.scale} onChange={(scale) => setIcon({ scale })} />
            {/* Нова картинка стає по центру: старий підбір зсувів до неї не стосується */}
            <FileField label="Фон пелюстки" folder="petals-bg" error={errors.background} value={p.backgroundImage.src} onChange={(src) => setBg({ src, offsetX: 0, offsetY: 0 })} />
            <FileField
              label="Зображення мобільної картки"
              folder="petals-cards"
              value={p.cardImage?.src ?? ''}
              onChange={(src) => set({ cardImage: { src } })}
              onClear={() => set({ cardImage: undefined })}
            />
            <div className="adm-subrow adm-subrow-2">
              <NumberField label="Зсув тексту X" error={errors.offset} min={-MAX_SHIFT} max={MAX_SHIFT} value={p.text.offset.x} onChange={(x) => setOffset({ x })} />
              <NumberField label="Зсув тексту Y" min={-MAX_SHIFT} max={MAX_SHIFT} value={p.text.offset.y} onChange={(y) => setOffset({ y })} />
            </div>
          </>
        );
      }}
    />
  );
}
