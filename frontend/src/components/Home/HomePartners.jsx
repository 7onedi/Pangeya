import React, { useState, useRef, useEffect } from 'react';
import './HomePartners.css';
import Section from '../shared/Section';
import ImageFallback from '../shared/ImageFallback';
import { useContent } from '../../utils/content/ContentContext';

/**
 * HomePartners component - displays partner logos in a horizontal scrollable gallery
 */
const HomePartners = () => {
  const { partners } = useContent();
  const scrollContainer = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  useEffect(() => {
    const checkScrollability = () => {
      if (scrollContainer.current) {
        const containerWidth = scrollContainer.current.clientWidth;
        const contentWidth = scrollContainer.current.scrollWidth;
        setShowRightArrow(contentWidth > containerWidth);
      }
    };

    checkScrollability();
    window.addEventListener('resize', checkScrollability);
    return () => window.removeEventListener('resize', checkScrollability);
  }, []);

  const scroll = (direction) => {
    const container = scrollContainer.current;
    if (!container) return;

    const scrollAmount = direction === 'left'
      ? -container.offsetWidth / 2
      : container.offsetWidth / 2;

    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const container = scrollContainer.current;
    if (!container) return;

    setShowLeftArrow(container.scrollLeft > 0);
    setShowRightArrow(
      container.scrollLeft < (container.scrollWidth - container.clientWidth - 5)
    );
  };

  return (
    <Section
      id="partners"
      titleKey="sections.partners"
      className="partners-section"
    >
      <div className="partners-container">
        <div className="partners-carousel-container">
          <button
            className={`partners-arrow partners-arrow-left ${!showLeftArrow && 'arrow-disabled'}`}
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            disabled={!showLeftArrow}
          >
            <span className="arrow-icon">&#10094;</span>
          </button>

          <div
            className="partners-carousel"
            ref={scrollContainer}
            onScroll={handleScroll}
          >
            {partners.map((partner) => (
              <a
                key={`${partner.id}-${partner.name}`}
                href={partner.url}
                className="partner-item"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${partner.name} website`}
              >
                <ImageFallback
                  src={partner.logo}
                  fallbackSrc={`https://via.placeholder.com/150?text=${partner.name.substring(0, 1)}`}
                  alt={partner.altText || partner.name}
                  className="partner-logo"
                />
              </a>
            ))}
          </div>

          <button
            className={`partners-arrow partners-arrow-right ${!showRightArrow && 'arrow-disabled'}`}
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            disabled={!showRightArrow}
          >
            <span className="arrow-icon">&#10095;</span>
          </button>
        </div>
      </div>
    </Section>
  );
};

export default HomePartners;
