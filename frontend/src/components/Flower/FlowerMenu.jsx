import React, { useState, useRef, useEffect } from 'react';
import Petal from './Petal';
import './FlowerMenu.css';
import { menuItems } from './config';

// Import main logo
import mainLogo from '../../assets/main-logo.png';

const FlowerMenu = ({ items = [], onPetalClick }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [focusedIndex, setFocusedIndex] = useState(null);
  
  // Use provided items or default from config
  const flowerItems = items.length > 0 ? items : menuItems;
  
  // References for flower menu
  const contentRef = useRef(null);
  const menuRef = useRef(null);
  
  // Set up keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle keyboard navigation if the menu is focused
      if (!menuRef.current?.contains(document.activeElement)) {
        return;
      }
      
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          // Move to next petal
          setFocusedIndex(prev => {
            const next = prev === null ? 0 : (prev + 1) % flowerItems.length;
            return next;
          });
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          // Move to previous petal
          setFocusedIndex(prev => {
            const next = prev === null ? flowerItems.length - 1 : 
                        (prev - 1 + flowerItems.length) % flowerItems.length;
            return next;
          });
          break;
        case 'Enter':
        case ' ': // Space key
          e.preventDefault();
          // Activate the focused petal
          if (focusedIndex !== null) {
            handlePetalClick(focusedIndex);
          }
          break;
        case 'Escape':
          e.preventDefault();
          // Close the active petal
          if (activeIndex !== null) {
            handlePetalClick(activeIndex);
          }
          break;
        default:
          break;
      }
    };
    
    // Add keyboard event listener
    document.addEventListener('keydown', handleKeyDown);
    
    // Clean up
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowerItems.length, focusedIndex, activeIndex]);
  
  const handlePetalClick = (index) => {
    // Toggle active state
    setActiveIndex(index === activeIndex ? null : index);
    
    // Update focus to clicked petal
    setFocusedIndex(index);
    
    // Call the external handler if provided
    if (onPetalClick) {
      onPetalClick(index);
    }
  };

  return (
    <div className="flower-menu-container">
      {/* Accessibility instructions for keyboard users - only visible to screen readers */}
      <div className="sr-only">
        Navigate the flower menu using arrow keys. Press Enter to select a petal, Escape to close active content.
      </div>
      
      <svg 
        viewBox="0 0 800 800" 
        className="flower-menu"
        xmlns="http://www.w3.org/2000/svg"
        ref={menuRef}
        tabIndex="0" // Make the SVG focusable for keyboard navigation
        aria-label="Flower menu depicting Pangeya initiatives. Interactive flower menu with 9 petals representing different Pangeya initiatives. Navigate using arrow keys and press Enter to select."
        role="navigation"
      >
        {/* Center logo with calculated positioning - placed BEHIND petals */}
        {(() => {
          // Calculate dimensions and positioning
          const logoSize = 200; // Width and height of the logo
          const svgCenter = 400; // Center point of SVG (800/2)
          const logoX = svgCenter - (logoSize / 2); // Center horizontally
          const logoY = svgCenter - (logoSize / 2); // Center vertically
          
          return (
            <image
              href={mainLogo}
              x={logoX}
              y={logoY}
              width={logoSize}
              height={logoSize}
              preserveAspectRatio="xMidYMid meet"
              alt="Pangeya logo"
            />
          );
        })()}
        
        {/* Petals - now drawn AFTER the center logo so they appear on top */}
        {flowerItems.map((item, index) => (
          <Petal
            key={index}
            index={index}
            totalPetals={flowerItems.length}
            text={item.text}
            color={item.color}
            icon={item.icon}
            backgroundImage={item.backgroundImage}
            isActive={index === activeIndex}
            className={index === focusedIndex ? 'petal-focus' : ''}
            onClick={() => handlePetalClick(index)}
            route={item.route}
            aria-label={`${item.text.title} - ${item.text.description}`}
            aria-selected={index === activeIndex ? 'true' : 'false'}
            tabIndex="-1" // Not directly focusable, as we're handling keyboard nav in the parent
          />
        ))}
      </svg>
      
      {/* Active content area */}
      {activeIndex !== null && (
        <div 
          className="flower-content" 
          ref={contentRef}
          aria-live="polite" // Announce content changes to screen readers
        >
          <h2>{flowerItems[activeIndex].text.title}</h2>
          <p>{flowerItems[activeIndex].text.description}</p>
        </div>
      )}
    </div>
  );
};

export default FlowerMenu;