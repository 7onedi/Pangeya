import React from 'react';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import './LanguageSwitcher.css';

/**
 * LanguageSwitcher component
 * Allows users to switch between available languages
 * Uses the LanguageContext to handle language state
 */
const LanguageSwitcher = ({ className = '' }) => {
  const { language, changeLanguage } = useLanguage();
  
  const handleLanguageChange = (lang) => {
    changeLanguage(lang);
  };
  
  return (
    <div className={`language-switcher ${className}`}>
      <span 
        className={`lang-btn lang-ua ${language === 'uk' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('uk')}
        role="button"
        tabIndex={0}
        aria-label="Switch to Ukrainian"
      >
        UA
      </span>
      <span className="lang-separator">|</span>
      <span 
        className={`lang-btn lang-en ${language === 'en' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('en')}
        role="button"
        tabIndex={0}
        aria-label="Switch to English"
      >
        EN
      </span>
    </div>
  );
};

export default LanguageSwitcher;