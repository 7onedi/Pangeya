import React from 'react';
import Section from '../shared/Section';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { visionContent } from '../../config';
import './HomeVision.css';

/**
 * HomeVision component - displays the organization's vision statement
 */
const HomeVision = () => {
  const { language } = useLanguage();

  return (
    <Section
      id="vision"
      className="vision-section"
      titleKey="vision.title"
    >
      <p className="vision-text">
        {visionContent[language]}
      </p>
    </Section>
  );
};

export default HomeVision;
