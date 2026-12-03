import { Navigate, useParams } from 'react-router-dom';
import { sections } from './sections';
import MissionVisionEditor from './MissionVisionEditor';

// Редактори розділів за path з sections.js; решта поки заглушки
const editors = {
  'mission-vision': MissionVisionEditor,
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
