import { Component } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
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

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error, info) {
    // Tampil di console browser (F12) untuk diagnosis.
    console.error('[RPL] Render error:', error, info?.componentStack);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || String(error || 'Kesalahan tidak diketahui'),
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#f3c4ca] rounded-2xl p-6 shadow-md space-y-3">
            <h1 className="font-display text-lg font-extrabold text-[#9f2634]">
              Terjadi kesalahan saat menampilkan halaman
            </h1>
            <p className="text-xs text-[#53677e] bg-[#fff1f2] p-3 rounded-xl font-mono break-words">
              {this.state.errorMessage}
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  window.location.href = '/';
                }}
                className="px-4 py-2 rounded-xl bg-[#173b68] text-white text-xs font-bold"
              >
                Kembali ke Daftar Peserta
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl border border-[#dce6f1] bg-white text-[#173b68] text-xs font-bold"
              >
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ReviewerOutlet() {
  const reviewerData = useReviewerData();
  return <Outlet context={reviewerData} />;
}

function ReviewerGuardLayout() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || role !== 'reviewer') {
    if (isAuthenticated && role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <LoginPage />;
  }

  return <ReviewerOutlet />;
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
  const location = useLocation();
  return (
    <AppErrorBoundary resetKey={location.pathname}>
      <Routes>
        <Route path="/admin" element={<AdminEntry />} />
        <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
        <Route element={<ReviewerGuardLayout />}>
          <Route path="/" element={<ReviewerListPage />} />
          <Route path="/peserta/:rowNumber" element={<ReviewerDetailPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppErrorBoundary>
  );
}

export default function App() {
  const toastState = useToastState();

  return (
    <AppErrorBoundary resetKey="root">
      <ToastContext.Provider value={toastState}>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </ToastContext.Provider>
    </AppErrorBoundary>
  );
}
