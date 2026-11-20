import React, { createContext, useState, useContext, useEffect } from 'react';
import translations from './translations';

// Create the language context
const LanguageContext = createContext();

// Language provider component
export const LanguageProvider = ({ children }) => {
  // Get initial language from localStorage or use browser language or default to Ukrainian
  const getInitialLanguage = () => {
    // First check localStorage for saved preference
    const savedLanguage = localStorage.getItem('pangeya-language');
    if (savedLanguage && (savedLanguage === 'uk' || savedLanguage === 'en')) {
      return savedLanguage;
    }
    
    // Check browser language settings
    // This checks both navigator.language and navigator.languages if available
    const checkBrowserLanguages = () => {
      // First check navigator.languages (array of preferred languages)
      if (navigator.languages && navigator.languages.length) {
        // Loop through languages array in order of preference
        for (const lang of navigator.languages) {
          // Check for Ukrainian variants first
          if (lang.startsWith('uk') || lang.startsWith('ua') || lang === 'ukrainian') {
            return 'uk';
          }
          // Then check for English variants
          if (lang.startsWith('en')) {
            return 'en';
          }
        }
      }
      
      // Fallback to navigator.language or navigator.userLanguage
      const browserLang = navigator.language || navigator.userLanguage || '';
      const langCode = browserLang.toLowerCase().split('-')[0]; // Get base language code
      
      if (langCode === 'uk' || langCode === 'ua') {
        return 'uk';
      }
      if (langCode === 'en') {
        return 'en';
      }
      
      // Default to Ukrainian if no match
      return 'uk';
    };
    
    return checkBrowserLanguages();
  };
  
  const [language, setLanguage] = useState(getInitialLanguage());
  
  // Save language preference to localStorage when it changes and update document title
  useEffect(() => {
    localStorage.setItem('pangeya-language', language);
    // Set the lang attribute on the html element
    document.documentElement.lang = language;
    
    // Update document title based on language
    const title = translations[language]?.meta?.defaultTitle || 
                 (language === 'uk' ? 'Пангея Ультіма' : 'Pangeya Ultima');
    document.title = title;
  }, [language]);
  
  // Function to change language
  const changeLanguage = (lang) => {
    if (lang === 'uk' || lang === 'en') {
      setLanguage(lang);
    }
  };
  
  // Get translation for a specific key
  const t = (key) => {
    // Split the key by dots (e.g., 'header.joinUs')
    const keys = key.split('.');
    
    // Get the current language's translations
    let value = translations[language];
    
    // Traverse the translations object following the key path
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        // If no translation found, return the key itself
        return key;
      }
    }
    
    return value;
  };
  
  // Set page title with optional page-specific suffix
  const setPageTitle = (pageTitleKey) => {
    // Get the base site title from translations
    const baseTitle = translations[language]?.meta?.title || 
                     (language === 'uk' ? 'Пангея Ультіма' : 'Pangeya Ultima');
    
    // If a page title key is provided, use it as suffix
    if (pageTitleKey) {
      // Try to get the translated page title
      const pageTitle = t(pageTitleKey);
      // Set document title as "Base Title | Page Title"
      document.title = `${baseTitle} | ${pageTitle}`;
    } else {
      // Use default title from translations if available
      document.title = translations[language]?.meta?.defaultTitle || baseTitle;
    }
  };
  
  // Value to provide through the context
  const value = {
    language,
    changeLanguage,
    t,
    setPageTitle,
    isUkrainian: language === 'uk',
    isEnglish: language === 'en',
  };
  
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;