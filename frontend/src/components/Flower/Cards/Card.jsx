import React from 'react';
import './Card.css';
import { localized } from '../../../utils/i18n/localized';

/**
 * Card component for mobile view of flower menu
 * Based on design in design-references/cards/tour.svg
 * @param {object} props - Component props
 * @param {object} props.item - Menu item with title, description, icon, etc.
 * @param {function} props.onClick - Click handler function
 */
const Card = ({ item, onClick }) => {
  // Extract necessary props from the item
  const { text, color, backgroundImage, icon, route } = item;
  const title = localized(text.title, 'uk'); // зазвичай уже рядок потрібною мовою (FlowerSection)
  const description = localized(text.description, 'uk'); // зазвичай уже рядок потрібною мовою (FlowerSection)
  
  // Default color if none provided
  const bgColor = color || '#79B85F';
  
  // Get the actual image source (handle different formats of backgroundImage)
  let bgImageSrc = '';
  if (backgroundImage) {
    if (typeof backgroundImage === 'string') {
      bgImageSrc = backgroundImage;
    } else if (backgroundImage.src) {
      bgImageSrc = backgroundImage.src;
    } else if (backgroundImage.path) {
      bgImageSrc = backgroundImage.path;
    }
  }
  
  // Як у Petal: зовнішнє посилання відкривається в новій вкладці, внутрішнє у цій
  const go = (e) => {
    if (onClick) onClick(e);
    if (!route) return;
    if (route.startsWith('http://') || route.startsWith('https://')) {
      window.open(route, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = route;
    }
  };

  return (
    <div 
      className="flower-card"
      onClick={go}
      {...(route && {
        role: 'link',
        tabIndex: 0,
        'aria-label': `${title}${description ? ` - ${description}` : ''}`,
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go(e);
          }
        },
      })}
      style={{
        ...(route && { cursor: 'pointer' }),
        '--card-color': bgColor,
        backgroundImage: bgImageSrc ? `url(${bgImageSrc})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center center'
      }}
    >
      <div className="card-overlay"></div>
      <div className="card-icon-circle">
        <img 
          src={icon.path} 
          alt={title} 
          className="card-icon"
          style={{
            transform: `scale(${icon.scale || 1})`,
          }}
        />
      </div>
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <p className="card-description">{description}</p>
      </div>
    </div>
  );
};

export default Card;