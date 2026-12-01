import React, { useState } from 'react';
import './HomeTeam.css';
import Section from '../shared/Section';
import { getSocialIcon } from '../../config';
import { useContent } from '../../utils/content/ContentContext';

/**
 * HomeTeam component - displays team members in 4x2 grid with white pagination
 * Aligned with Figma design specifications for team-main layout
 */
const HomeTeam = () => {
  const { teamMembers } = useContent();
  const [activePage, setActivePage] = useState(0);

  // Figma design specifications: 4x2 grid = 8 team members per page
  const MEMBERS_PER_PAGE = 8;
  const totalPages = Math.ceil(teamMembers.length / MEMBERS_PER_PAGE);
  const displayedTeam = teamMembers.slice(activePage * MEMBERS_PER_PAGE, (activePage + 1) * MEMBERS_PER_PAGE);

  const handlePageChange = (index) => {
    setActivePage(index);
  };

  return (
    <Section
      id="team"
      titleKey="sections.team"
      className="team-section"
      backgroundColor="color-bg-tags"
    >
      <div className="team-container">
        <div className="team-grid">
          {displayedTeam.map((member) => (
            <div key={member.id} className="team-member">
              <div className="member-photo-container">
                <img
                  src={member.photo}
                  alt={member.name}
                  className="member-photo"
                />
              </div>
              <div className="member-info">
                <h3 className="member-name">{member.name}</h3>
                <p className="member-position">{member.position}</p>
                {member.socialLinks && member.socialLinks.length > 0 && (
                  <div className="member-social-links">
                    {member.socialLinks.map((link, index) => (
                      <a
                        key={index}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-link"
                        aria-label={`${link.type} for ${member.name}`}
                      >
                        <img
                          src={getSocialIcon(link.type)}
                          alt={link.type}
                          className="social-icon"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="team-pagination">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                className={`pagination-dot ${activePage === index ? 'active' : ''}`}
                onClick={() => handlePageChange(index)}
                aria-label={`Page ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
};

export default HomeTeam;
