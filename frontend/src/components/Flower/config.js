/**
 * Shared configuration for Flower menu components (both FlowerMenu and CardGrid)
 */

// Icon images from icons directory
import craftIcon from '../../assets/icons/craft-ico.svg';
import tourIcon from '../../assets/icons/tour-ico.svg';
import mayLandIcon from '../../assets/icons/mary-land-ico.png';
import youthFutureIco from '../../assets/icons/youth-futureua-ico.svg';
import stinaIco from '../../assets/icons/stina-ico.svg';
import ngoIco from '../../assets/icons/ngo-ico.svg';
import studioIco from '../../assets/icons/studio-ico.png';
import sesuIco from '../../assets/icons/sesu-ico.svg';
import imageMappingIco from '../../assets/icons/imagemapping-ico.png';

// Import background images from assets folder
import craftBg from '../../assets/petals/bg/craft.png';
import tourBg from '../../assets/petals/bg/tour.png';
import marylandBg from '../../assets/petals/bg/maryland.png';
import youthBg from '../../assets/petals/bg/yf.png';
import imageMappingBg from '../../assets/petals/bg/iamgemapping.png';
import stinaBg from '../../assets/petals/bg/stina.png';
import ngoBg from '../../assets/petals/bg/ngo.png';
import studioBg from '../../assets/petals/bg/studio.png';
import sesuBg from '../../assets/petals/bg/sesu.png';

// Background image configurations with offsets for optimal positioning
// Offsets are determined to adjust for each petal's position based on its angle
const craftBackground = { src: craftBg, offsetX: 0, offsetY: -20 };
const tourBackground = { src: tourBg, offsetX: 20, offsetY: -10 };
const marylandBackground = { src: marylandBg, offsetX: 25, offsetY: 0 };
const youthBackground = { src: youthBg, offsetX: 0, offsetY: 20 };
const imageMapBackground = { src: imageMappingBg, offsetX: -20, offsetY: 20 };
const stinaBackground = { src: stinaBg, offsetX: -30, offsetY: 10 };
const developmentBackground = { src: ngoBg, offsetX: -25, offsetY: -10 };
const studioBackground = { src: studioBg, offsetX: -15, offsetY: -25 };
const sesuBackground = { src: sesuBg, offsetX: 10, offsetY: -20 };

// Base URL for your website (change this to your actual domain)
const baseUrl = 'https://pangeya.org.ua';

// Optional: Set to true to use absolute URLs, false to use relative paths
const useAbsoluteUrls = false;

// Helper function to create URLs (either absolute or relative)
const createUrl = (path) => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    // Already an absolute URL, return as is
    return path;
  }
  return useAbsoluteUrls ? `${baseUrl}${path}` : path;
};

// Shared menu items configuration for all flower menu representations (from original pangeya.org.ua)
export const menuItems = [
  { 
    text: { 
      title: 'CRAFT', 
      description: { uk: 'Інтернет-магазин крафтових виробів', en: 'Web-store of craft' },
      offset: { x: 0, y: 0 } // Default positioning
    },
    color: '#8B5328', // Updated to match COLOR_PALETTE.md 
    icon: { path: craftIcon, scale: 1.2 },
    backgroundImage: craftBackground,
    route: createUrl('/craft')
  },
  { 
    text: { 
      title: 'TOUR', 
      description: { uk: 'Туристична агенція', en: 'Travel agency' },
      offset: { x: -3, y: 10 } // Move text down slightly
    },
    color: '#E56963', // Updated to match COLOR_PALETTE.md (СТІЛ)
    icon: { path: tourIcon, scale: 1.2 },
    backgroundImage: tourBackground,
    externalUrl: 'https://www.instagram.com/uncoveringvinnytsia/'
  },
  { 
    text: { 
      title: 'MARYLAND', 
      description: { uk: 'Школа англійської мови', en: 'School of English language' },
      offset: { x: -10, y: 8 } // Move text up to compensate for long title
    },
    color: '#CD73A9', // Updated to match COLOR_PALETTE.md (ФЕСТ)
    icon: { path: mayLandIcon, scale: 1.8 },
    backgroundImage: marylandBackground,
    externalUrl: 'https://www.facebook.com/groups/MaryLandEnglishSchool'
  },
  { 
    text: { 
      title: 'YOUTHFUTUREUA', 
      description: { uk: 'Благодійний фонд для постраждалих від війни', en: 'Charitable fund for war victims' },
      offset: { x: -8, y: -10 } // Move text up due to long title
    },
    color: '#8253A0', // Updated to match COLOR_PALETTE.md (УТОПІЯ)
    icon: { path: youthFutureIco, scale: 1.5 },
    backgroundImage: youthBackground,
    route: createUrl('/youth-future')
  },
  { 
    text: { 
      title: 'IMAGEMAPPING', 
      description: { uk: 'Міжнародний проєкт для сільських територій', en: 'International rural areas project' },
      offset: { x: 0, y: -15 } // Move text up due to long title
    },
    color: '#5979B3', // Updated to match COLOR_PALETTE.md (МЕДІА)
    icon: { path: imageMappingIco, scale: 1.3 },
    backgroundImage: imageMapBackground,
    route: createUrl('/image-mapping')
  },
  { 
    text: { 
      title: 'ЕКО-ЦЕНТР СТІНА', 
      description: { uk: 'Платформа сталого розвитку', en: 'Sustainable development platform' },
      offset: { x: 10, y: -15 } // Move text up slightly
    },
    color: '#55C1DE', // Updated to match COLOR_PALETTE.md
    icon: { path: stinaIco, scale: 1.5 },
    backgroundImage: stinaBackground,
    route: createUrl('/eco-center')
  },
  { 
    text: { 
      title: 'DEVELOPMENT CENTER', 
      description: { uk: 'Молодіжна організація', en: 'Youth-oriented organization' },
      offset: { x: 10, y: 0 } // Default positioning
    },
    color: '#96D019', // Updated to match COLOR_PALETTE.md (ЕКСПЕРИМЕНТАРІУМ)
    icon: { path: ngoIco, scale: 1.75 },
    backgroundImage: developmentBackground,
    route: createUrl('/development')
  },
  { 
    text: { 
      title: 'STUDIO', 
      description: { uk: 'Медіастудія', en: 'Media production studio' },
      offset: { x: 0, y: 0 } // Default positioning
    },
    color: '#5AB174', // Updated to match COLOR_PALETTE.md (ІНКЛЮЗИВНІСТЬ)
    icon: { path: studioIco, scale: 1.3 },
    backgroundImage: studioBackground,
    route: createUrl('/studio')
  },
  { 
    text: { 
      title: 'SESU', 
      description: { uk: 'Соціальне арт-кафе', en: 'Social art cafe' },
      offset: { x: 0, y: 15 } // Move text down slightly for better positioning
    },
    color: '#EAC033', // Updated to match COLOR_PALETTE.md (ДОСЛІДЖЕННЯ)
    icon: { path: sesuIco, scale: 1.8 },
    backgroundImage: sesuBackground,
    route: createUrl('/sesu')
  },
];

// Tags moved to /config/tags.js