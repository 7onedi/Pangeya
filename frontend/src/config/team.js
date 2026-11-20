/**
 * Team members configuration for Pangeya Ultima
 */

// Team member photos
import team1Image from '../assets/images/team/team1.png';
import team2Image from '../assets/images/team/team2.png';
import team3Image from '../assets/images/team/team3.png';
import team4Image from '../assets/images/team/team4.png';
import team5Image from '../assets/images/team/team5.png';
import team6Image from '../assets/images/team/team6.png';
import team7Image from '../assets/images/team/team7.png';
import team8Image from '../assets/images/team/team8.png';

// Social icons
import facebookIcon from '../assets/images/icons/facebook.svg';
import instagramIcon from '../assets/images/icons/instagram.svg';
import emailIcon from '../assets/images/icons/email.svg';
import telegramIcon from '../assets/images/icons/telegram.svg';

// Helper to resolve social icon by type
export const getSocialIcon = (type) => {
  switch (type) {
    case 'facebook':
      return facebookIcon;
    case 'instagram':
      return instagramIcon;
    case 'email':
      return emailIcon;
    case 'telegram':
      return telegramIcon;
    case 'github':
      return 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
    case 'website':
      return 'https://www.svgrepo.com/show/522843/globe.svg';
    default:
      return null;
  }
};

export const teamMembers = [
  {
    id: 1,
    name: 'Ярослав Геращенко',
    position: 'Засновник, координатор, фандрейзер',
    photo: team1Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/yaroslav.gerashchenko' },
      { type: 'email', url: 'mailto:pangeyaultimadc@gmail.com' },
    ],
  },
  {
    id: 2,
    name: 'Володимир Мисак',
    position: 'Веб-розробник',
    photo: team2Image,
    socialLinks: [
      { type: 'github', url: 'https://github.com/mysak' },
      { type: 'email', url: 'mailto:vmysak@gmail.com' },
    ],
  },
  {
    id: 3,
    name: 'Марія Геращенко',
    position: 'Молодіжна працівниця, тренерка, педагогиня',
    photo: team3Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/mariia.gerashchenko' },
      { type: 'instagram', url: 'https://www.instagram.com/mariia.gerashchenko/' },
    ],
  },
  {
    id: 4,
    name: 'Алла Юхимчук',
    position: 'Молодіжна працівниця, координаторка, промо',
    photo: team4Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/profile.php?id=100018114711441' },
      { type: 'instagram', url: 'https://www.instagram.com/alla.yukhymchuk/' },
    ],
  },
  {
    id: 5,
    name: 'Женя Мартинюк',
    position: 'Засновник, музичний напрямок',
    photo: team5Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/jaiartmrtnk' },
      { type: 'instagram', url: 'https://www.instagram.com/jai_art_mrtnk/' },
    ],
  },
  {
    id: 6,
    name: 'Михайло Осипенко',
    position: 'Координатор ЕкоЦентр Стіна',
    photo: team6Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/mykhailo.osypenko' },
      { type: 'website', url: 'https://stina.pangeya.org.ua/selo-stina' },
    ],
  },
  {
    id: 7,
    name: 'Олександра Гончарук',
    position: 'Молодіжна працівниця, координаторка',
    photo: team7Image,
    socialLinks: [
      { type: 'facebook', url: 'https://www.facebook.com/aleksandra.honcharuk' },
      { type: 'instagram', url: 'https://www.instagram.com/aleksandra.honcharuk/' },
    ],
  },
  {
    id: 8,
    name: 'Ольга Ладюкова',
    position: 'Дизайнерка',
    photo: team8Image,
    socialLinks: [
      { type: 'instagram', url: 'https://www.instagram.com/olga.ladiukova/' },
      { type: 'facebook', url: 'https://www.facebook.com/olga.ladiukova' },
    ],
  },
];
