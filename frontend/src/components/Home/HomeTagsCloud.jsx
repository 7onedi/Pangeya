import React from 'react';
import Section from '../shared/Section';
import { socialTags } from '../../config';
import './HomeTagsCloud.css';

/**
 * HomeTagsCloud component - displays social media hashtags in centered inline layout
 */
const HomeTagsCloud = () => {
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
