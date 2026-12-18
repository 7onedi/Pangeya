import React, { useState, useEffect } from 'react';
import './Header.css';
import LanguageSwitcher from '../shared/LanguageSwitcher';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import HamburgerIcon from '../shared/HamburgerIcon';
import Menu from './Menu';

// Import central logo from the flower
import logo from '../../assets/main-logo.png';

/**
 * Header component based on Figma design
 * @see https://www.figma.com/design/9TouneeIuJTNhtbtQU98Vd/pangeya.org.ua?node-id=3-68
 */
const Header = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { t, language } = useLanguage();
  const hamburgerRef = React.useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    // Check for hash parameter to open menu on load
    if (window.location.hash === '#show-menu') {
      setIsMenuOpen(true);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="header-container">
        <div className="header-logo-container">
          <div className="logo">
            <a href="/">
              {logo ? (
                <img 
                  src={logo} 
                  alt="ПАНГЕЯ УЛЬТІМА" 
                  className="logo-img" 
                  style={{ objectFit: 'contain', objectPosition: 'center' }}
                />
              ) : (
                <div className="logo-placeholder">
                  <div className="logo-icon"></div>
                </div>
              )}
            </a>
          </div>
          
          <div className="header-title">
            <h1>{language === 'uk' ? 'ПАНГЕЯ УЛЬТІМА' : 'PANGEYA ULTIMA'}</h1>
          </div>
        </div>
        
        <div className="header-controls">
          {/* На мобільному перемикач мови лише в меню (Menu.jsx) */}
          {!isMobile && <LanguageSwitcher />}
          
          <a href="#join-us" className="join-us-button">
            {t('header.joinUs')}
          </a>
          
          <div className="hamburger-container" ref={hamburgerRef}>
            <HamburgerIcon 
              isActive={isMenuOpen}
              onClick={toggleMenu}
            />
          </div>
        </div>
      </div>
      
      {/* Menu for both mobile and desktop */}
      <Menu 
        isOpen={isMenuOpen} 
        isMobile={isMobile} 
        onClose={() => setIsMenuOpen(false)}
        hamburgerRef={hamburgerRef}
      />
    </header>
  );
};

export default Header;