import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import HomePage from './pages/HomePage';

const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AdminResetPasswordPage = lazy(() => import('./pages/AdminResetPasswordPage'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF9]">
      <Loader2 className="w-7 h-7 animate-spin text-[#C83226]" />
    </div>
  );
}

function AppRoutes() {
  const { loading, isPasswordRecovery, initialCallbackActive } = useAuth();

  // Hold HashRouter mounting until Supabase finishes parsing #access_token=...&type=recovery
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

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
