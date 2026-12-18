import React from 'react';
import { useContent } from '../../utils/content/ContentContext';
import photosIcon from '../../assets/icons/side-links/google-photos.svg';
import emailIcon from '../../assets/icons/side-links/email.svg';
import whatsappIcon from '../../assets/icons/side-links/whatsapp.svg';
import './SideLinks.css';

// Посилання wa.me приймає лише цифри міжнародного номера
const whatsappUrl = (phone) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}`;

// Кольорові іконки лежать у assets/icons/side-links/. Щоб поставити офіційні логотипи, замініть ці файли
// (ті самі назви; SVG або PNG, але тоді змініть розширення в імпорті нижче)
const icons = { photos: photosIcon, email: emailIcon, whatsapp: whatsappIcon };

/**
 * Фіксовані бокові кнопки: Google Photos, Email, WhatsApp.
 * Значення беруться з адмінки (розділ «Бокові посилання»). Без посилання на Google Photos кнопки немає.
 */
const SideLinks = () => {
  const { sideLinks } = useContent();
  const { googlePhotosUrl, email, phone } = sideLinks || {};

  const items = [
    googlePhotosUrl && { key: 'photos', label: 'Google Photos', href: googlePhotosUrl, external: true },
    email && { key: 'email', label: 'Email', href: `mailto:${email}`, title: email },
    phone && { key: 'whatsapp', label: 'WhatsApp', href: whatsappUrl(phone), external: true, title: phone },
  ].filter(Boolean);

  if (!items.length) return null;

  return (
    <nav className="side-links" aria-label="Contact links">
      {items.map(({ key, label, href, external, title }) => (
        <a
          key={key}
          className="side-link"
          href={href}
          title={title || label}
          aria-label={title ? `${label}: ${title}` : label}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          <span className="side-link-icon">
            <img src={icons[key]} alt="" width="28" height="28" />
          </span>
          <span className="side-link-label">{label}</span>
        </a>
      ))}
    </nav>
  );
};

export default SideLinks;
