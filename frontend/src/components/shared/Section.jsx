import React from 'react';
import './Section.css';
import { useLanguage } from '../../utils/i18n/LanguageContext';

/**
 * Reusable Section component used across the site
 * Supports automatic translation of title and subtitle
 * 
 * @param {Object} props - Component props
 * @param {string} props.id - Section ID for navigation anchors
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.title - Section title (optional)
 * @param {string} props.subtitle - Section subtitle (optional)
 * @param {string} props.titleKey - Translation key for section title (optional, takes precedence over title)
 * @param {string} props.subtitleKey - Translation key for section subtitle (optional, takes precedence over subtitle)
 * @param {string} props.backgroundColor - Background color CSS variable name
 * @param {React.ReactNode} props.children - Section content
 * @param {boolean} props.fullWidth - Whether the section should be full width (no container)
 */
const Section = ({ 
  id, 
  className = '', 
  title, 
  subtitle, 
  titleKey,
  subtitleKey,
  backgroundColor,
  children,
  fullWidth = false
}) => {
  const { t } = useLanguage();
  const sectionStyle = backgroundColor ? { backgroundColor: `var(--${backgroundColor})` } : {};
  
  // Get title from translation key if provided, otherwise use direct title
  const displayTitle = titleKey ? t(titleKey) : title;
  
  // Get subtitle from translation key if provided, otherwise use direct subtitle
  const displaySubtitle = subtitleKey ? t(subtitleKey) : subtitle;
  
  return (
    <section id={id} className={`section ${className}`} style={sectionStyle}>
      {fullWidth ? (
        <>
          {(displayTitle || displaySubtitle) && (
            <div className="container">
              {displayTitle && <h2 className="section-title">{displayTitle}</h2>}
              {displaySubtitle && <p className="section-subtitle">{displaySubtitle}</p>}
            </div>
          )}
          {children}
        </>
      ) : (
        <div className="container">
          {displayTitle && <h2 className="section-title">{displayTitle}</h2>}
          {displaySubtitle && <p className="section-subtitle">{displaySubtitle}</p>}
          {children}
        </div>
      )}
    </section>
  );
};

export default Section;