/**
 * Canonical contact info, social links, and content data for Pangeya Ultima
 * Single source of truth — components import from here via barrel
 */

// Contact information (email typo fixed: was 'pangeyaultimaadc', correct is 'pangeyaultimadc')
export const contact = {
  email: 'pangeyaultimadc@gmail.com',
  phone: '+38 (097) 640 27 56',
  whatsappUrl: 'https://wa.me/380976402756',
  telegramUrl: 'https://t.me/pangeyaultima',
  address: { uk: '', en: '' }, // задається в адмінці
};

// Фіксовані бокові посилання (Google Photos з'явиться, коли в адмінці вкажуть посилання)
export const sideLinks = {
  googlePhotosUrl: '',
  email: 'administrator@pangeya.org.ua',
  phone: '+380976402756',
};

// Social media profiles
export const socialMedia = [
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/pangeya.ultima/',
  },
  {
    name: 'Telegram',
    url: 'https://t.me/pangeyaultima',
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/pangeya.ultima/',
  },
  {
    name: 'Flickr',
    url: 'https://www.flickr.com/photos/pangeyaultima',
  },
];

// Join Us form URLs (titles come from translations)
export const joinUs = {
  volunteer: 'https://docs.google.com/forms/d/1EZ8gguMvmAhyX4RFCik_5Gt7MLBo1DaOo1hOt7Pt6GA/edit?usp=drivesdk',
  specialist: 'https://docs.google.com/forms/d/1nxFMy1HDEIPAgbhxX0TGyAUIlaVLQ7-a8a7249Jx57Q/edit?usp=drivesdk',
  partner: 'https://docs.google.com/forms/d/e/1FAIpQLScpbSFKVx22nFFdi6SNd6RFfW9SZvtpU4Yf2RA4n15MnzKbOA/viewform?usp=sf_link',
  sponsor: 'https://docs.google.com/forms/d/e/1FAIpQLSdzbvh5htkewOGykms0TjEYdOSyMaAMNh386PgMvEFQV4HEBw/viewform?usp=sf_link',
};

// Mission statement content (bilingual)
export const missionContent = {
  en: 'Build a community of enthusiasts, revealing their leadership potential to create innovative products and positive societal transformations',
  uk: 'Побудувати спільноту ентузіастів, розкриваючи їхній лідерський потенціал для створення інноваційних продуктів і позитивних суспільних трансформацій',
};

// Vision statement content (bilingual)
export const visionContent = {
  en: 'Create an interconnected, multicultural ecosystem of creative sector programs based on leadership and human rights values',
  uk: 'Створити взаємопов\'язану, мультикультурну екосистему програм креативного сектору, засновану на цінностях лідерства та прав людини',
};

// Copyright with dynamic year
export const getCopyright = (language) => {
  const year = new Date().getFullYear();
  return language === 'uk'
    ? `\u00A9 ${year} Пангея Ультіма. Усі права захищені.`
    : `\u00A9 ${year} Pangeya Ultima. All Rights Reserved.`;
};
