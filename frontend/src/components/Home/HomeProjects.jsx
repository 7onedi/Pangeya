import React, { useState } from 'react';
import Section from '../shared/Section';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';
import './HomeProjects.css';

// Кнопка потрібна лише для робочого посилання (Google Drive тощо). Старі /downloads/*.pdf файлів не мають.
const hasDownload = (url) => /^https?:\/\//i.test(url || '');

/**
 * HomeProjects component - displays organization's projects in 4x2 grid with pagination
 */
const HomeProjects = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const { language } = useLanguage();
  const { projects } = useContent();

  const PROJECTS_PER_PAGE = 8;
  const totalPages = Math.ceil(projects.length / PROJECTS_PER_PAGE);

  const getCurrentPageProjects = () => {
    const startIndex = currentPage * PROJECTS_PER_PAGE;
    return projects.slice(startIndex, startIndex + PROJECTS_PER_PAGE);
  };

  const goToPage = (pageIndex) => {
    setCurrentPage(pageIndex);
  };

  const downloadText = language === 'uk' ? 'ЗАВАНТАЖИТИ' : 'DOWNLOAD';

  return (
    <Section
      id="projects"
      className="projects-section"
      titleKey="sections.projects"
      subtitleKey="sections.projectsSubtitle"
      backgroundColor="color-bg-primary"
    >
      <div className="projects-grid-container">
        <div className="projects-grid">
          {getCurrentPageProjects().map((project) => (
            <div key={project.id} className="project-card">
              <h4 className="project-title">
                {project.title[language] || project.title.uk}
              </h4>

              <div
                className="project-image"
                style={{ backgroundImage: `url(${project.image})` }}
              >
                {hasDownload(project.downloadUrl) && (
                  <a
                    href={project.downloadUrl}
                    className="download-button"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="download-text">{downloadText}</span>
                    <svg
                      className="download-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="projects-pagination">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              className={`pagination-dot ${currentPage === index ? 'active' : ''}`}
              onClick={() => goToPage(index)}
              aria-label={`Go to page ${index + 1}`}
            />
          ))}
        </div>
      )}
    </Section>
  );
};

export default HomeProjects;
