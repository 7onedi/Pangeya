import React from 'react';
import './HomeTeam.css';
import Section from '../shared/Section';
import Carousel from '../shared/Carousel';
import { getSocialIcon } from '../../config';
import { useContent } from '../../utils/content/ContentContext';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { localized } from '../../utils/i18n/localized';

/**
 * HomeTeam component - team members in 2 rows (4 per row); with more than 8 the columns loop as a carousel
 */
const HomeTeam = () => {
  const { teamMembers } = useContent();
  const { language } = useLanguage();
  const uk = language === 'uk';

  const renderMember = (member, clone) => {
    const name = localized(member.name, language);
    const position = localized(member.position, language);
    return (
    <div className="team-member">
      <div className="member-photo-container">
        <img src={member.photo} alt={clone ? '' : name} className="member-photo" />
      </div>
      <div className="member-info">
        <h3 className="member-name">{name}</h3>
        <p className="member-position">{position}</p>
        {member.socialLinks && member.socialLinks.length > 0 && (
          <div className="member-social-links">
            {member.socialLinks.map((link, index) => (
              <a
                key={index}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label={`${link.type} for ${name}`}
                tabIndex={clone ? -1 : undefined}
              >
                <img src={getSocialIcon(link.type)} alt={link.type} className="social-icon" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
    );
  };

  return (
    <Section id="team" titleKey="sections.team" className="team-section" backgroundColor="color-bg-tags">
      <div className="team-container">
        <Carousel
          className="team-carousel"
          items={teamMembers}
          rows={2}
          getKey={(m) => m.id}
          renderItem={renderMember}
          label={uk ? 'Команда' : 'Team'}
          prevLabel={uk ? 'Попередні учасники' : 'Previous members'}
          nextLabel={uk ? 'Наступні учасники' : 'Next members'}
        />
      </div>
    </Section>
  );
};

export default HomeTeam;
