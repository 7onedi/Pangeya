import React from 'react';
import './HomePartners.css';
import Section from '../shared/Section';
import Carousel from '../shared/Carousel';
import ImageFallback from '../shared/ImageFallback';
import { useContent } from '../../utils/content/ContentContext';
import { useLanguage } from '../../utils/i18n/LanguageContext';

const AUTOPLAY_MS = 5000; // автоперегортування логотипів

/**
 * HomePartners component - partner logos in an infinite carousel: arrows, swipe, and auto-advance every 5 s.
 * If all logos fit on the screen, it is a static row.
 */
const HomePartners = () => {
  const { partners } = useContent();
  const { language } = useLanguage();
  const uk = language === 'uk';

  return (
    <Section id="partners" titleKey="sections.partners" className="partners-section">
      <div className="partners-container">
        <Carousel
          className="partners-carousel"
          items={partners}
          getKey={(p) => `${p.id}-${p.name}`}
          autoplay={AUTOPLAY_MS}
          label={uk ? 'Партнери' : 'Partners'}
          prevLabel={uk ? 'Попередні партнери' : 'Previous partners'}
          nextLabel={uk ? 'Наступні партнери' : 'Next partners'}
          renderItem={(partner, clone) => (
            <a
              href={partner.url}
              className="partner-item"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${partner.name} website`}
              tabIndex={clone ? -1 : undefined}
            >
              <ImageFallback
                src={partner.logo}
                fallbackSrc={`https://via.placeholder.com/150?text=${partner.name.substring(0, 1)}`}
                alt={partner.altText || partner.name}
                className="partner-logo"
              />
            </a>
          )}
        />
      </div>
    </Section>
  );
};

export default HomePartners;
