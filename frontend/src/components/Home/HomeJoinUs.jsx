import React from 'react';
import './HomeJoinUs.css';
import Section from '../shared/Section';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';

// Import join icons
import volunteerIcon from '../../assets/icons/join/join1.png';
import specialistIcon from '../../assets/icons/join/join2.png';
import partnerIcon from '../../assets/icons/join/join3.png';
import sponsorIcon from '../../assets/icons/join/join4.png';

/**
 * HomeJoinUs component - Call to action section with 4 buttons
 */
const HomeJoinUs = () => {
  const { t } = useLanguage();
  const { joinUs } = useContent();

  const actionButtons = [
    { id: 'volunteer', icon: volunteerIcon },
    { id: 'specialist', icon: specialistIcon },
    { id: 'partner', icon: partnerIcon },
    { id: 'sponsor', icon: sponsorIcon },
  ];

  return (
    <Section
      id="join-us"
      titleKey="joinUsSection.title"
      className="home-join-us-section"
    >
      <div className="join-us-container">
        <div className="join-us-grid">
          {actionButtons.map(button => {
            const title = t(`joinUsSection.${button.id}.title`);
            return (
              <div key={button.id} className="join-us-item">
                <a
                  href={joinUs[button.id]}
                  className="join-us-card"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="join-us-icon">
                    <img src={button.icon} alt={title} className="join-us-icon-img" />
                  </div>
                  <div className="join-us-content">
                    <h3 className="join-us-title">{title}</h3>
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
};

export default HomeJoinUs;
