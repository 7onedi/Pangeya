import { Navigate, Route, Routes } from 'react-router-dom';
import './admin.css';
import { AuthProvider } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import LoginPage from './auth/LoginPage';
import AdminLayout from './layout/AdminLayout';
import SectionPage from './layout/SectionPage';
import { UnsavedProvider } from './lib/unsaved';
import { sections } from './layout/sections';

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
          <Route index element={<Navigate to={`/gazda/${sections[0].path}`} replace />} />
          <Route path=":section" element={<SectionPage />} />
        </Route>
      </Routes>
      </UnsavedProvider>
    </AuthProvider>
  );
}
