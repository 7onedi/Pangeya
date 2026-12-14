import React from 'react';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { getCopyright } from '../../config';
import { useContent } from '../../utils/content/ContentContext';
import './Footer.css';

/**
 * Footer component - 3-column layout
 * Columns: Email | WhatsApp/Telegram | Address (text from the admin panel)
 */

const Footer = () => {
  const { language } = useLanguage();
  const { contact } = useContent();

  const labels = {
    email: 'Email:',
    messaging: language === 'uk' ? 'Whatsup | Telegram' : 'WhatsApp | Telegram',
    address: language === 'uk' ? 'Адреса:' : 'Address:',
  };

  // Текст адреси задається в адмінці; якщо для поточної мови порожньо, показуємо іншу мову
  const address = (contact.address?.[language] || contact.address?.uk || contact.address?.en || '').trim();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-content">
          {/* Column 1: Email */}
          <div className="footer-column">
            <div className="footer-icon-label">
              <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <span className="footer-label">{labels.email}</span>
            </div>
            <a href={`mailto:${contact.email}`} className="footer-link">
              {contact.email}
            </a>
          </div>

          {/* Column 2: WhatsApp | Telegram */}
          <div className="footer-column">
            <div className="footer-icon-label">
              <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span className="footer-label">{labels.messaging}</span>
            </div>
            <a href={contact.whatsappUrl} className="footer-link" target="_blank" rel="noopener noreferrer">
              {contact.phone}
            </a>
          </div>

          {/* Column 3: Address */}
          {address && (
            <div className="footer-column">
              <div className="footer-icon-label">
                <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span className="footer-label">{labels.address}</span>
              </div>
              <p className="footer-address">{address}</p>
            </div>
          )}
        </div>

        <div className="footer-copyright">
          {getCopyright(language)}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
