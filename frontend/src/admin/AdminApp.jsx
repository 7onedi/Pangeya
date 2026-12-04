import { Navigate, Route, Routes } from 'react-router-dom';
import './admin.css';
import { AuthProvider } from './AuthContext';
import RequireAuth from './RequireAuth';
import LoginPage from './LoginPage';
import AdminLayout from './AdminLayout';
import SectionPage from './SectionPage';
import { UnsavedProvider } from './unsaved';
import { sections } from './sections';

export default function AdminApp() {
  return (
    <AuthProvider>
      <UnsavedProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to={`/admin/${sections[0].path}`} replace />} />
          <Route path=":section" element={<SectionPage />} />
        </Route>
      </Routes>
      </UnsavedProvider>
    </AuthProvider>
  );
}
