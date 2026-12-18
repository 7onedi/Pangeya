import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { sections } from './sections';
import { useUnsaved } from '../lib/unsaved';

export default function AdminLayout() {
  const { logout } = useAuth();
  const { confirmLeave } = useUnsaved();
  // Не переходимо, якщо користувач відмовився залишати незбережені зміни
  const guard = (e) => {
    if (!confirmLeave()) e.preventDefault();
  };

  return (
    <div className="adm-layout">
      <aside className="adm-sidebar">
        <div className="adm-brand">Pangeya · Адмінка</div>
        <nav className="adm-nav" aria-label="Розділи">
          {sections.map((s) => (
            <NavLink
              key={s.path}
              to={`/admin/${s.path}`}
              className={({ isActive }) => (isActive ? 'adm-nav-link active' : 'adm-nav-link')}
              onClick={guard}
            >
              {s.label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-sidebar-footer">
          <Link to="/" className="adm-nav-link" onClick={guard}>
            ← На сайт
          </Link>
          <button type="button" className="secondary" onClick={(e) => (confirmLeave() ? logout() : e.preventDefault())}>
            Вийти
          </button>
        </div>
      </aside>
      <main className="adm-main">
        <Outlet />
      </main>
    </div>
  );
}
