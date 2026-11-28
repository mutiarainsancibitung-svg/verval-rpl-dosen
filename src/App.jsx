import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { ToastContext, useToastState } from './hooks/useToast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useReviewerData } from './hooks/useReviewerData';
import { ToastContainer } from './components/ui/Toast';
import { ProtectedRoute } from './components/features/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ReviewerListPage } from './pages/ReviewerListPage';
import { ReviewerDetailPage } from './pages/ReviewerDetailPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ReviewerGuardLayout() {
  const { isAuthenticated, role } = useAuth();
  const reviewerData = useReviewerData();

  if (!isAuthenticated || role !== 'reviewer') {
    if (isAuthenticated && role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <LoginPage />;
  }

  return <Outlet context={reviewerData} />;
}

function AdminEntry() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || role !== 'admin') {
    return <AdminLoginPage />;
  }

  return (
    <ProtectedRoute requiredRole="admin" fallback={<AdminLoginPage />}>
      <AdminDashboardPage />
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminEntry />} />
      <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
      <Route element={<ReviewerGuardLayout />}>
        <Route path="/" element={<ReviewerListPage />} />
        <Route path="/peserta/:rowNumber" element={<ReviewerDetailPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  const toastState = useToastState();

  return (
    <ToastContext.Provider value={toastState}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
          <ToastContainer />
        </BrowserRouter>
      </AuthProvider>
    </ToastContext.Provider>
  );
}
