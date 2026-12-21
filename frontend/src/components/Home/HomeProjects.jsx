import React from 'react';
import Section from '../shared/Section';
import Carousel from '../shared/Carousel';
import { useLanguage } from '../../utils/i18n/LanguageContext';
import { useContent } from '../../utils/content/ContentContext';
import { localized } from '../../utils/i18n/localized';
import './HomeProjects.css';

// Кнопка потрібна лише для робочого посилання (Google Drive тощо). Старі /downloads/*.pdf файлів не мають.
const hasLink = (url) => /^https?:\/\//i.test(url || '');

/**
 * HomeProjects component - projects in 2 rows (4 per row); with more than 8 the columns loop as an infinite slider
 */
const HomeProjects = () => {
  const { language } = useLanguage();
  const { projects } = useContent();

  const goText = language === 'uk' ? 'ПЕРЕЙТИ' : 'GO TO';

  const renderProject = (project, clone = false) => {
    // Посилання на презентацію мовою відвідувача; якщо його немає, українське (або англійське)
    const url = localized(project.downloadUrl, language);
    return (
    <div className="project-card">
      <h4 className="project-title">{project.title[language] || project.title.uk}</h4>

      <div className="project-image" style={{ backgroundImage: `url(${project.image})` }}>
        {hasLink(url) && (
          <a
            href={url}
            className="download-button"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={clone ? -1 : undefined}
          >
            <span className="download-text">{goText}</span>
            <svg className="download-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </a>
        )}
      </div>
    </div>
    );
  };

  return (
    <Section
      id="projects"
      className="projects-section"
      titleKey="sections.projects"
      subtitleKey="sections.projectsSubtitle"
      backgroundColor="color-bg-primary"
    >
      <div className="projects-grid-container">
        <Carousel
          className="projects-carousel"
          items={projects}
          rows={2}
          getKey={(p) => p.id}
          renderItem={renderProject}
          label={language === 'uk' ? 'Проєкти' : 'Projects'}
          prevLabel={language === 'uk' ? 'Попередні проєкти' : 'Previous projects'}
          nextLabel={language === 'uk' ? 'Наступні проєкти' : 'Next projects'}
        />
      </div>
    </Section>
  );
};

export default HomeProjects;
