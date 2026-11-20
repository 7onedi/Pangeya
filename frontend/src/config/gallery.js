/**
 * Gallery configuration for Pangeya Ultima
 */

import collage1 from '../assets/images/gallery/collage1.png';
import collage2 from '../assets/images/gallery/collage2.png';
import collage3 from '../assets/images/gallery/collage3.png';
import collage4 from '../assets/images/gallery/collage4.png';
import collage5 from '../assets/images/gallery/collage5.png';
import collage6 from '../assets/images/gallery/collage6.png';
import collage7 from '../assets/images/gallery/collage7.png';
import collage8 from '../assets/images/gallery/collage8.png';

// Gallery items with grid position data
// gridArea format: "rowStart / colStart / rowEnd / colEnd"
export const galleryPages = [
  // Page 1 - matches Figma layout
  [
    { id: 1, type: 'image', src: collage1, alt: 'Concert performance', gridArea: '1 / 1 / 2 / 2' },
    { id: 2, type: 'image', src: collage2, alt: 'Pottery workshop', gridArea: '1 / 2 / 2 / 3' },
    { id: 3, type: 'image', src: collage3, alt: 'Hand gestures activity', gridArea: '1 / 3 / 2 / 4' },
    { id: 4, type: 'video', src: collage4, videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', alt: 'Outdoor activity video', gridArea: '1 / 4 / 2 / 5' },
    { id: 5, type: 'image', src: collage5, alt: 'Musician performing', gridArea: '2 / 1 / 4 / 2' },
    { id: 6, type: 'video', src: collage6, videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', alt: 'Indoor workshop video', gridArea: '2 / 2 / 3 / 3' },
    { id: 7, type: 'image', src: collage7, alt: 'Outdoor circle gathering', gridArea: '3 / 2 / 4 / 3' },
    { id: 8, type: 'video', src: collage8, videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', alt: 'Landscape with bench', gridArea: '2 / 3 / 4 / 5' },
  ],
  // Page 2
  [
    { id: 9, type: 'image', src: collage1, alt: 'Event 1', gridArea: '1 / 1 / 2 / 3' },
    { id: 10, type: 'image', src: collage2, alt: 'Event 2', gridArea: '1 / 3 / 3 / 5' },
    { id: 11, type: 'video', src: collage3, videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', alt: 'Event 3', gridArea: '2 / 1 / 4 / 2' },
    { id: 12, type: 'image', src: collage4, alt: 'Event 4', gridArea: '2 / 2 / 3 / 3' },
    { id: 13, type: 'image', src: collage5, alt: 'Event 5', gridArea: '3 / 2 / 4 / 5' },
  ],
];
