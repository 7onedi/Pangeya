/**
 * Centralized config barrel — single import point for all content data
 *
 * Usage: import { teamMembers, contact, projects } from '../../config';
 */

export { contact, sideLinks, socialMedia, joinUs, missionContent, visionContent, getCopyright } from './content';
export { teamMembers, getSocialIcon } from './team';
export { projects } from './projects';
export { galleryPages } from './gallery';
export { socialTags } from './tags';
export { default as partners } from './partners';
