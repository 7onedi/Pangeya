import { Navigate, useParams } from 'react-router-dom';
import { sections } from './sections';
import MissionVisionEditor from './MissionVisionEditor';
import ContactsEditor from './ContactsEditor';
import JoinUsEditor from './JoinUsEditor';
import TeamEditor from './TeamEditor';
import ProjectsEditor from './ProjectsEditor';
import PartnersEditor from './PartnersEditor';
import TagsEditor from './TagsEditor';
import SideLinksEditor from './SideLinksEditor';
import GalleryEditor from './GalleryEditor';
import PetalsEditor from './PetalsEditor';
import PasswordEditor from './PasswordEditor';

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

  if (!current) return <Navigate to={`/admin/${sections[0].path}`} replace />;

  const Editor = editors[current.path];
  if (Editor) return <Editor />;

  return (
    <>
      <h1>{current.label}</h1>
      <p>Редактор цього розділу ще в розробці.</p>
    </>
  );
}
