import React from 'react';
import Section from '../shared/Section';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';
import './HomeMission.css';

/**
 * HomeMission component - displays the organization's mission statement
 */
const HomeMission = () => {
  const { language } = useLanguage();
  const { missionContent } = useContent();

  return (
    <Section
      id="mission"
      className="mission-section"
      titleKey="mission.title"
      backgroundColor="color-bg-mission"
    >
      <p className="mission-text">
        {missionContent[language]}
      </p>
    </Section>
  );
};

export default HomeMission;
