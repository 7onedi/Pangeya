/**
 * Partners configuration for the Pangeya website
 * This file defines all partner organizations with their logos, names, and URLs
 */

// Import partner logos
import partner1 from '../assets/images/partners/partners1.png'; // VinSmart
import partner2 from '../assets/images/partners/partners2.png'; // Kvadrat
import partner3 from '../assets/images/partners/partners3.png'; // Embassy of Finland
import partner4 from '../assets/images/partners/partners4.png'; // European Solidarity Corps
import partner5 from '../assets/images/partners/partners5.png'; // Наше Поділля
import partner6 from '../assets/images/partners/partners6.png'; // Вороновицький будинок культури

// Partners data array - can be updated from CMS in the future
const partners = [
  {
    id: 1,
    name: 'VinSmart',
    logo: partner1,
    url: 'https://vinsmart.org/',
    altText: 'VinSmart logo'
  },
  {
    id: 2,
    name: 'Kvadrat',
    logo: partner2,
    url: 'https://kvadrat.org/',
    altText: 'Kvadrat logo'
  },
  {
    id: 3,
    name: 'Embassy of Finland in Ukraine',
    logo: partner3,
    url: 'https://finlandabroad.fi/web/ukr',
    altText: 'Embassy of Finland in Ukraine logo'
  },
  {
    id: 4,
    name: 'European Solidarity Corps',
    logo: partner4,
    url: 'https://youth.europa.eu/solidarity_en',
    altText: 'European Solidarity Corps logo'
  },
  {
    id: 5,
    name: 'Наше Поділля',
    logo: partner5,
    url: 'https://www.facebook.com/profile.php?id=100064662212540',
    altText: 'Наше Поділля logo'
  },
  {
    id: 6,
    name: 'Вороновицький будинок культури',
    logo: partner6,
    url: 'https://vr-rada.gov.ua/index.php/kz-voronovytskyi-budynok-kultury',
    altText: 'Вороновицький будинок культури logo'
  }
];

export default partners;