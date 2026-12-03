import { Navigate, useParams } from 'react-router-dom';
import { sections } from './sections';

// Заглушка: редактори розділів підключаються в наступних задачах
export default function SectionPage() {
  const { section } = useParams();
  const current = sections.find((s) => s.path === section);

  if (!current) return <Navigate to={`/admin/${sections[0].path}`} replace />;

  return (
    <>
      <h1>{current.label}</h1>
      <p>Редактор цього розділу ще в розробці.</p>
    </>
  );
}
