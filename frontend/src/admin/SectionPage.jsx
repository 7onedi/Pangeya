import { Navigate, useParams } from 'react-router-dom';
import { sections } from './sections';
import MissionVisionEditor from './MissionVisionEditor';
import ContactsEditor from './ContactsEditor';
import JoinUsEditor from './JoinUsEditor';

// Редактори розділів за path з sections.js; решта поки заглушки
const editors = {
  'mission-vision': MissionVisionEditor,
  contacts: ContactsEditor,
  'join-us': JoinUsEditor,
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
