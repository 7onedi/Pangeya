import React, { useEffect, useRef, useState } from 'react';
import { useContent } from '../../utils/content/ContentContext';
import photosIcon from '../../assets/icons/side-links/google-photos.svg';
import emailIcon from '../../assets/icons/side-links/email.svg';
import whatsappIcon from '../../assets/icons/side-links/whatsapp.svg';
import './SideLinks.css';

// Посилання wa.me приймає лише цифри міжнародного номера
const whatsappUrl = (phone) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}`;

// Кольорові іконки лежать у assets/icons/side-links/. Щоб поставити офіційні логотипи, замініть ці файли
// (ті самі назви; SVG або PNG, але тоді змініть розширення в імпорті нижче)
const CopyIcon = ({ done }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {done ? (
      <path d="M5 13l4 4L19 7" />
    ) : (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h9" />
      </>
    )}
  </svg>
);

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    // запасний варіант для http і старих браузерів
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }
}

const icons = { photos: photosIcon, email: emailIcon, whatsapp: whatsappIcon };

/**
 * Фіксовані бокові кнопки: Google Photos, Email, WhatsApp.
 * Значення беруться з адмінки (розділ «Бокові посилання»). Без посилання на Google Photos кнопки немає.
 */
const SideLinks = () => {
  const { sideLinks } = useContent();
  const [copiedKey, setCopiedKey] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async (key, value) => {
    if (await copyText(value)) {
      setCopiedKey(key);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiedKey(null), 1500);
    }
  };
  const { googlePhotosUrl, email, phone } = sideLinks || {};

  const items = [
    googlePhotosUrl && { key: 'photos', label: 'Google Photos', href: googlePhotosUrl, external: true },
    email && { key: 'email', label: 'Email', href: `mailto:${email}`, value: email },
    phone && { key: 'whatsapp', label: 'WhatsApp', href: whatsappUrl(phone), external: true, value: phone },
  ].filter(Boolean);

  if (!items.length) return null;

  return (
    <nav className="side-links" aria-label="Contact links">
      {items.map(({ key, label, href, external, value }) => (
        <div key={key} className="side-row">
        <div className="side-item">
          <a
            className="side-link"
            href={href}
            aria-label={value ? `${label}: ${value}` : label}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span className="side-link-icon">
              <img src={icons[key]} alt="" width="28" height="28" />
            </span>
            <span className="side-link-label">{label}</span>
          </a>
          {value && (
            <button
              type="button"
              className={`side-copy${copiedKey === key ? ' is-done' : ''}`}
              aria-label={copiedKey === key ? `${label}: скопійовано` : `Копіювати: ${value}`}
              onClick={() => handleCopy(key, value)}
            >
              <CopyIcon done={copiedKey === key} />
            </button>
          )}
        </div>
        {/* підказка зі значенням: з'являється одразу, на відміну від стандартного title */}
        {value && <span className="side-tip" aria-hidden="true">{value}</span>}
        </div>
      ))}
    </nav>
  );
};

export default SideLinks;
