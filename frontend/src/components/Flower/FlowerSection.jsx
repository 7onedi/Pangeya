import React, { useMemo } from 'react';
import FlowerMenu from './FlowerMenu';
import CardGrid from './Cards/CardGrid';
import useMediaQuery from '../../hooks/useMediaQuery';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';
import backgroundImage from '../../assets/images/backgrounds/main-bg.jpg';
import { localizePetals, cardItems } from './petalsView';
import './FlowerSection.css';

/**
 * FlowerSection component - showcases the organization's initiatives using the flower menu
 */
const FlowerSection = () => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { t, language } = useLanguage();
  const { petals } = useContent();
  const wheelItems = useMemo(() => localizePetals(petals, language), [petals, language]);
  const mobileItems = useMemo(() => cardItems(wheelItems), [wheelItems]);

  const handleItemClick = (index) => {
    console.log(`Item ${index} clicked`);
  };

  return (
    <section id="initiatives" className="flower-section">
      <div
        className="flower-background"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundPosition: 'center center',
          backgroundSize: 'cover',
        }}
      ></div>
      <div className="container">
        <div className="flower-menu-wrapper">
          {isMobile ? (
            <CardGrid
              items={mobileItems}
              onCardClick={handleItemClick}
              title={t('flowerMenu.title')}
            />
          ) : (
            <FlowerMenu items={wheelItems} onPetalClick={handleItemClick} />
          )}
        </div>
      </div>
    </section>
  );
};

export default FlowerSection;
