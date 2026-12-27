import React from 'react';
import Card from './Card';
import { menuItems } from '../config';
import './CardGrid.css';

/**
 * CardGrid component - displays flower menu as cards on small screens
 * Based on Figma design
 * @see https://www.figma.com/design/9TouneeIuJTNhtbtQU98Vd/pangeya.org.ua?node-id=3-2686
 * @param {object} props - Component props
 * @param {array} props.items - Array of menu items (optional)
 * @param {function} props.onCardClick - Function to call when a card is clicked
 */
const CardGrid = ({ 
  items = [], 
  onCardClick
}) => {
  // Use provided items or default from config
  const gridItems = items.length > 0 ? items : menuItems;

  const handleCardClick = (index) => {
    if (onCardClick) {
      onCardClick(index);
    }
  };

  return (
    <div className="card-grid">
      {gridItems.map((item, index) => (
        <Card
          key={index}
          item={item}
          onClick={() => handleCardClick(index)}
        />
      ))}
    </div>
  );
};

export default CardGrid;