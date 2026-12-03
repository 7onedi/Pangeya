import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { sections } from './sections';

export default function AdminLayout() {
  const { logout } = useAuth();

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
            >
              {s.label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-sidebar-footer">
          <Link to="/" className="adm-nav-link">
            ← На сайт
          </Link>
          <button type="button" className="secondary" onClick={logout}>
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
