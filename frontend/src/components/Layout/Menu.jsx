import React from 'react';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import LanguageSwitcher from '../shared/LanguageSwitcher';
import './Menu.css';

/**
 * Menu component for desktop and mobile layouts
 * Based on the design reference 
 * @param {boolean} isOpen - Whether the menu is open
 * @param {boolean} isMobile - Whether the device is mobile
 * @param {function} onClose - Function to call when menu closes
 * @param {React.RefObject} hamburgerRef - Reference to the hamburger menu element
 */
const Menu = ({ isOpen, isMobile, onClose, hamburgerRef }) => {
  const { t } = useLanguage();
  // Initialize menu position - HOOKS MUST COME BEFORE ANY CONDITIONALS
  const [menuPosition, setMenuPosition] = React.useState({});

  React.useEffect(() => {
    // Function to position the menu properly
    const positionMenu = () => {
      if (!isOpen) return;
      
      if (isMobile) {
        // Full-width menu for mobile
        setMenuPosition({});
      } else {
        // Find the header container width
        const headerContainer = document.querySelector('.header-container');
        if (headerContainer) {
          const containerRect = headerContainer.getBoundingClientRect();
          const containerRightEdge = containerRect.right;
          // Position the menu to align with right edge of header container
          const rightOffset = window.innerWidth - containerRightEdge;
          setMenuPosition({ 
            right: `${rightOffset}px`,
            width: '286px' // Fixed width for desktop menu
          });
        }
      }
    };
    
    // Position menu immediately
    positionMenu();
    
    // Also listen for resize events to reposition if needed
    window.addEventListener('resize', positionMenu);
    
    return () => {
      window.removeEventListener('resize', positionMenu);
    };
  }, [isOpen, isMobile]);
  
  const handleLinkClick = (event) => {
    // Close menu after clicking a link
    onClose();
  };
  
  if (!isOpen) {
    return null;
  }

  return (
    <div className={`site-menu ${isMobile ? 'mobile' : 'desktop'}`} style={menuPosition}>
      <div className="menu-container">
        <nav className="menu-nav">
          <ul>
            <li>
              <a href="#home" onClick={handleLinkClick}>
                {t('menu.home')}
              </a>
            </li>
            <li>
              <a href="#mission" onClick={handleLinkClick}>
                {t('menu.about')}
              </a>
            </li>
            <li>
              <a href="#gallery" onClick={handleLinkClick}>
                {t('menu.gallery')}
              </a>
            </li>
            <li>
              <a href="#projects" onClick={handleLinkClick}>
                {t('menu.projects')}
              </a>
            </li>
            <li>
              <a href="#team" onClick={handleLinkClick}>
                {t('menu.team')}
              </a>
            </li>
            <li>
              <a href="#partners" onClick={handleLinkClick}>
                {t('menu.partners')}
              </a>
            </li>
            <li>
              <a href="#contacts" onClick={handleLinkClick}>
                {t('menu.contacts')}
              </a>
            </li>
          </ul>
        </nav>
        
        {/* Controls section - language switcher only for mobile */}
        <div className="menu-controls">
          {isMobile && <LanguageSwitcher className="menu-language-switcher" />}
          
          {isMobile && (
            <a href="#join-us" className="menu-join-button" onClick={handleLinkClick}>
              {t('menu.joinUs')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;