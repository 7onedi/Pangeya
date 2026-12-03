import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import HomePage from './components/Home/HomePage';
import { ContentProvider } from './utils/content/ContentContext';

// Адмінка вантажиться окремим чанком і не потрапляє в публічний бандл
const AdminApp = lazy(() => import('./admin/AdminApp'));

// CRA бере basePath з "homepage" у package.json (/v2) — і в dev, і в build
function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <div className="App">
        <Routes>
          <Route
            path="/"
            element={
              <ContentProvider>
                <HomePage />
              </ContentProvider>
            }
          />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={null}>
                <AdminApp />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
