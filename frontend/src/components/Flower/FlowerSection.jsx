import React from 'react';
import FlowerMenu from './FlowerMenu';
import CardGrid from './Cards/CardGrid';
import useMediaQuery from '../../hooks/useMediaQuery';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';
import backgroundImage from '../../assets/images/backgrounds/bg-flower.png';
import './FlowerSection.css';

/**
 * FlowerSection component - showcases the organization's initiatives using the flower menu
 */
const FlowerSection = () => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { t } = useLanguage();
  const { petals } = useContent();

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
              items={petals}
              onCardClick={handleItemClick}
              title={t('flowerMenu.title')}
            />
          ) : (
            <FlowerMenu items={petals} onPetalClick={handleItemClick} />
          )}
        </div>
      </div>
    </section>
  );
};

export default FlowerSection;
