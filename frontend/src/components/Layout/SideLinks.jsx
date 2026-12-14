import React from 'react';
import { useContent } from '../../utils/content/ContentContext';
import './SideLinks.css';

// Посилання wa.me приймає лише цифри міжнародного номера
const whatsappUrl = (phone) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}`;

const icons = {
  photos: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M21 16l-5-5-8 9" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5z" />
      <path d="M9 8.5c.3 2.6 2.4 5 5.5 6l1.2-1.3-1.9-1-.8.7c-.8-.4-1.5-1.1-1.9-1.9l.7-.8-1-1.9z" />
    </svg>
  ),
};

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
          <span className="side-link-icon">{icons[key]}</span>
          <span className="side-link-label">{label}</span>
        </a>
      ))}
    </nav>
  );
};

export default SideLinks;
