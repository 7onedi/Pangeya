import React, { useMemo, useRef, useState } from 'react';
import './HomeGallery.css';
import { useContent } from '../../utils/content/ContentContext';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import useMediaQuery from '../../hooks/useMediaQuery';
import useAutoplay from '../../hooks/useAutoplay';
import { partImageStyle, toMobileSlides } from './galleryMobile';

// alt може бути рядком (старий формат) або { uk, en }
const AUTOPLAY_MS = 5000; // автоперегортування слайда галереї

const altOf = (alt, language) => (typeof alt === 'string' ? alt : alt?.[language] || alt?.uk || alt?.en || '');

/**
 * HomeGallery component - Masonry grid layout matching Figma design.
 * On mobile every desktop page is split along the seam into two 2x3 slides; a photo that crosses the seam
 * is drawn in both slides, each showing its half.
 */
const HomeGallery = () => {
  const { galleryPages } = useContent();
  const { language } = useLanguage();
  const [activeItem, setActiveItem] = useState(null);
  const [page, setCurrentPage] = useState(0);
  const [hovered, setHovered] = useState(false); // миша або фокус з клавіатури над галереєю: не перегортаємо
  const isMobile = useMediaQuery('(max-width: 768px)');

  const pages = useMemo(() => (isMobile ? toMobileSlides(galleryPages) : galleryPages), [isMobile, galleryPages]);
  const totalPages = pages.length;
  const currentPage = Math.min(page, Math.max(totalPages - 1, 0)); // після зміни розміру екрана сторінка могла зникнути
  const currentItems = pages[currentPage] || [];

  // Свайп на мобільному: вліво - далі, вправо - назад
  const touchStartX = useRef(null);
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null || totalPages < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) goToNextPage();
    else goToPrevPage();
  };

  const goToPrevPage = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const goToNextPage = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  // Пауза, поки відкрито перегляд фото/відео або користувач дивиться на галерею; після ручного гортання відлік 5 с заново
  useAutoplay(goToNextPage, AUTOPLAY_MS, { enabled: totalPages > 1, paused: activeItem !== null || hovered, resetKey: currentPage });

  const openLightbox = (item) => {
    setActiveItem(item);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setActiveItem(null);
    document.body.style.overflow = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  };

  return (
    <section
      id="gallery"
      className="gallery-section"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={(e) => e.target.matches?.(':focus-visible') && setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="gallery-container">
        <button
          className="gallery-nav gallery-nav-prev"
          onClick={goToPrevPage}
          aria-label="Previous gallery page"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>

        <div
          className={`gallery-masonry${isMobile ? ' gallery-masonry-mobile' : ''}`}
          onTouchStart={isMobile ? onTouchStart : undefined}
          onTouchEnd={isMobile ? onTouchEnd : undefined}
        >
          {currentItems.map((item) => (
            <div
              key={`${currentPage}-${item.id}`}
              className={`gallery-item ${item.type}`}
              style={{ gridArea: item.gridArea }}
              onClick={() => openLightbox(item)}
              onKeyDown={(e) => e.key === 'Enter' && openLightbox(item)}
              tabIndex={0}
              role="button"
              aria-label={`View ${altOf(item.alt, language)}`}
            >
              <img
                src={item.src}
                alt={altOf(item.alt, language)}
                className="gallery-image"
                style={partImageStyle(item.part)}
                loading="lazy"
              />

              {item.type === 'video' && (
                <div className="video-play-overlay">
                  <div className="play-button">
                    <svg viewBox="0 0 68 48" className="play-icon">
                      <path
                        className="play-button-bg"
                        d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"
                        fill="#f00"
                      />
                      <path d="M 45,24 27,14 27,34" fill="#fff" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          className="gallery-nav gallery-nav-next"
          onClick={goToNextPage}
          aria-label="Next gallery page"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9,18 15,12 9,6" />
          </svg>
        </button>
      </div>

      {totalPages > 1 && (
        <div className="gallery-pagination">
          {pages.map((_, index) => (
            <button
              key={index}
              className={`pagination-dot ${currentPage === index ? 'active' : ''}`}
              onClick={() => setCurrentPage(index)}
              aria-label={`Go to gallery page ${index + 1}`}
            />
          ))}
        </div>
      )}

      {activeItem && (
        <div
          className="lightbox-overlay"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={closeLightbox}
              aria-label="Close lightbox"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {activeItem.type === 'video' ? (
              <iframe
                src={activeItem.videoUrl}
                title={altOf(activeItem.alt, language)}
                className="lightbox-video"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : (
              <img
                src={activeItem.src}
                alt={altOf(activeItem.alt, language)}
                className="lightbox-image"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default HomeGallery;
