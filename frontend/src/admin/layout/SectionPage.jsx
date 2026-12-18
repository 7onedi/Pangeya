import { Navigate, useParams } from 'react-router-dom';
import { sections } from './sections';
import MissionVisionEditor from '../editors/MissionVisionEditor';
import ContactsEditor from '../editors/ContactsEditor';
import JoinUsEditor from '../editors/JoinUsEditor';
import TeamEditor from '../editors/TeamEditor';
import ProjectsEditor from '../editors/ProjectsEditor';
import PartnersEditor from '../editors/PartnersEditor';
import TagsEditor from '../editors/TagsEditor';
import SideLinksEditor from '../editors/SideLinksEditor';
import GalleryEditor from '../editors/GalleryEditor';
import PetalsEditor from '../editors/PetalsEditor';
import PasswordEditor from '../editors/PasswordEditor';

// Редактори розділів за path з sections.js; решта поки заглушки
const editors = {
  'mission-vision': MissionVisionEditor,
  contacts: ContactsEditor,
  'side-links': SideLinksEditor,
  'join-us': JoinUsEditor,
  team: TeamEditor,
  projects: ProjectsEditor,
  partners: PartnersEditor,
  tags: TagsEditor,
  gallery: GalleryEditor,
  petals: PetalsEditor,
  password: PasswordEditor,
};

// Заглушка: редактори розділів підключаються в наступних задачах
export default function SectionPage() {
  const { section } = useParams();
  const current = sections.find((s) => s.path === section);

  if (!current) return <Navigate to={`/gazda/${sections[0].path}`} replace />;

  const Editor = editors[current.path];
  if (Editor) return <Editor />;

  return (
    <>
      <h1>{current.label}</h1>
      <p>Редактор цього розділу ще в розробці.</p>
    </>
  );
}
