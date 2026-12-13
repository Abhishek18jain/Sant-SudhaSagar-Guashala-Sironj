import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AdminShellSkeleton } from './components/ui/Skeletons';
import { ScrollToTop } from './components/ui/PageMeta';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminGuard } from './components/admin/AdminGuard';

// Public pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { MissionPage } from './pages/public/MissionPage';
import { SevaPage } from './pages/public/SevaPage';
import { TeamPage } from './pages/public/TeamPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { BlogListPage } from './pages/public/BlogListPage';
import { BlogDetailPage } from './pages/public/BlogDetailPage';
import { DonatePage } from './pages/public/DonatePage';
import { ContactPage } from './pages/public/ContactPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Lazy-loaded Admin bundle for optimal public bundle size & Core Web Vitals
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const AdminBlogsPage = lazy(() =>
  import('./pages/admin/AdminBlogsPage').then((m) => ({ default: m.AdminBlogsPage })),
);
const AdminBlogEditorPage = lazy(() =>
  import('./pages/admin/AdminBlogEditorPage').then((m) => ({ default: m.AdminBlogEditorPage })),
);
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage })),
);
const AdminTeamPage = lazy(() =>
  import('./pages/admin/AdminTeamPage').then((m) => ({ default: m.AdminTeamPage })),
);
const AdminContentPage = lazy(() =>
  import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage })),
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })),
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AdminFallback() {
  return <AdminShellSkeleton />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Website */}
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="mission" element={<MissionPage />} />
        <Route path="seva" element={<SevaPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="blog" element={<BlogListPage />} />
        <Route path="blog/:slug" element={<BlogDetailPage />} />
        <Route path="donate" element={<DonatePage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy" element={<PrivacyPage />} />

        {/* Legacy client-side fallback redirects */}
        <Route path="donation" element={<Navigate to="/donate" replace />} />
        <Route path="blogs" element={<Navigate to="/blog" replace />} />
        <Route path="login" element={<Navigate to="/admin/login" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin Login */}
      <Route
        path="admin/login"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminLoginPage />
          </Suspense>
        }
      />

      {/* Protected Admin Dashboard */}
      <Route path="admin" element={<AdminGuard />}>
        <Route
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminLayout />
            </Suspense>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="blogs" element={<AdminBlogsPage />} />
          <Route path="blogs/new" element={<AdminBlogEditorPage />} />
          <Route path="blogs/:id/edit" element={<AdminBlogEditorPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="team" element={<AdminTeamPage />} />
          <Route path="content" element={<AdminContentPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <AppRoutes />
            <Toaster position="bottom-right" richColors closeButton />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
