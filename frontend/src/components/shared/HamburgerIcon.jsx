import React from 'react';
import './HamburgerIcon.css';

/**
 * Pure CSS hamburger menu icon that can rotate 90 degrees when active
 * @param {boolean} isActive - Whether the menu is open/active
 * @param {function} onClick - Click handler function
 */
const HamburgerIcon = ({ isActive, onClick }) => {
  return (
    <button 
      className={`hamburger-icon ${isActive ? 'active' : ''}`}
      onClick={onClick}
      aria-label="Toggle menu"
    >
      <span className="hamburger-line"></span>
      <span className="hamburger-line"></span>
      <span className="hamburger-line"></span>
    </button>
  );
};

export default HamburgerIcon;