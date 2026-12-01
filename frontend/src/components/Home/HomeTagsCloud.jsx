import React from 'react';
import Section from '../shared/Section';
import { useContent } from '../../utils/content/ContentContext';
import './HomeTagsCloud.css';

/**
 * HomeTagsCloud component - displays social media hashtags in centered inline layout
 */
const HomeTagsCloud = () => {
  const { socialTags } = useContent();

  return (
    <Section
      id="tags"
      className="tags-section"
      titleKey="sections.tags"
    >
      <div className="tags-container">
        {socialTags.map((tag) => (
          <a
            key={tag.id}
            href={tag.url}
            target="_blank"
            rel="noopener noreferrer"
            className="tag-pill"
          >
            {tag.text}
          </a>
        ))}
      </div>
    </Section>
  );
};

export default HomeTagsCloud;
