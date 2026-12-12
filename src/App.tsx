import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { ExhibitionsPage } from '@/pages/ExhibitionsPage';
import { ExhibitionDetailPage } from '@/pages/ExhibitionDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { Umphakathi2023Page } from '@/pages/Umphakathi2023Page';
import { ArtistsPage } from '@/pages/ArtistsPage';
import { ArtistsRosterPage } from '@/pages/ArtistsRosterPage';
import { ArtistsCuratorsPage } from '@/pages/ArtistsCuratorsPage';
import { ArtistsFacilitatorsPage } from '@/pages/ArtistsFacilitatorsPage';
import { ArtistDetailPage } from '@/pages/ArtistDetailPage';
import { ArtworkPage } from '@/pages/ArtworkPage';
import { NewsPage } from '@/pages/NewsPage';
import { UnsubscribePage } from '@/pages/UnsubscribePage';
import { LoginPage } from '@/pages/LoginPage';
import { AdminPage } from '@/pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Gallery Pages + Unsubscribe */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/exhibitions" element={<ExhibitionsPage />} />
            <Route path="/exhibitions/:slug" element={<ExhibitionDetailPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/umphakathi-2023" element={<Umphakathi2023Page />} />
            <Route path="/artists" element={<ArtistsPage />} />
            <Route path="/artists/roster" element={<ArtistsRosterPage />} />
            <Route path="/artists/directory" element={<ArtistsRosterPage />} />
            <Route path="/artists/curators" element={<ArtistsCuratorsPage />} />
            <Route path="/artists/facilitators" element={<ArtistsFacilitatorsPage />} />
            <Route path="/artists/:slug" element={<ArtistDetailPage />} />
            <Route path="/shop" element={<ArtworkPage />} />
            <Route path="/artwork" element={<ArtworkPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/unsubscribe" element={<UnsubscribePage />} />
          </Route>

          {/* Gallery Owner Protected Admin Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: '0px',
              border: '1px solid #111111',
              background: '#FFFFFF',
              color: '#111111',
              fontSize: '13px',
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
