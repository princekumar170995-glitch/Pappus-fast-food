import { Component, lazy, Suspense, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import './style.css';
import { AuthProvider, CartProvider, StoreProvider, useAuth } from './store';
import HomePage from './Storefront';

const AdminLoginPage = lazy(() =>
  import('./Admin').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminResetPasswordPage = lazy(() =>
  import('./Admin').then((m) => ({ default: m.AdminResetPasswordPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./Admin').then((m) => ({ default: m.AdminDashboardPage }))
);

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDF9] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-sm space-y-3">
            <h1 className="font-display text-xl font-extrabold text-[#C83226]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#57534E]">
              Pappu&apos;s Fast Food could not render this view cleanly.
            </p>
            <pre className="rounded-xl bg-[#F5EFE6] p-3 text-xs text-[#1C1917] overflow-auto">
              {this.state.errorMessage}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#C83226] text-white px-4 py-2 text-sm font-bold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF9]">
      <Loader2 className="w-7 h-7 animate-spin text-[#C83226]" />
    </div>
  );
}

function AppRoutes() {
  const { loading, isPasswordRecovery, initialCallbackActive } = useAuth();

  if (loading && initialCallbackActive) {
    return <RouteLoader />;
  }

  return (
    <HashRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route
            path="/"
            element={
              isPasswordRecovery ? (
                <Navigate to="/admin/reset-password" replace />
              ) : (
                <HomePage />
              )
            }
          />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route
            path="*"
            element={
              <Navigate
                to={isPasswordRecovery ? '/admin/reset-password' : '/'}
                replace
              />
            }
          />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
);
