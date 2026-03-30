import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuth from './context/authStore';
import AppLayout from './layouts/AppLayout';
import Browse from './pages/Browse';
import Upload from './pages/Upload';
import Bookmarks from './pages/Bookmarks';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Auth from './pages/Auth';
import ResourceDetail from './pages/ResourceDetail';

function ProtectedRoute({ children }) {
  const { user, token, initialized } = useAuth();

  if (!initialized) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!user || !token) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}

export default function App() {
  const { init } = useAuth();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Browse />} />
          <Route path="auth" element={<Auth />} />
          <Route path="resource/:id" element={<ResourceDetail />} />

          <Route
            path="upload"
            element={
              <ProtectedRoute>
                <Upload />
              </ProtectedRoute>
            }
          />

          <Route
            path="bookmarks"
            element={
              <ProtectedRoute>
                <Bookmarks />
              </ProtectedRoute>
            }
          />

          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}