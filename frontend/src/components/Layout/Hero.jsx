import React from 'react';
import './Hero.css';

// Use inline background styling as a fallback
const Hero = () => {
  return (
    <section 
      className="hero-section"
      style={{
        // Fallback background color in case image is missing
        backgroundColor: '#3a6d35'
      }}
    >
      <div className="hero-content">
        <h1>Громадська організація "Пангея"</h1>
        <p>Працюємо для збереження природи та сталого розвитку громад України</p>
        <a href="#projects" className="cta-button">Наші проекти</a>
      </div>
    </section>
  );
};

export default Hero;