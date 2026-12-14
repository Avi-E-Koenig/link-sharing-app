import { Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext.tsx';
import { useAuth } from './auth/useAuth.ts';
import { CreateAccountPage } from './auth/CreateAccountPage.tsx';
import { LoginPage } from './auth/LoginPage.tsx';
import './components/Button.scss';

/** Signed-out users go to the login screen. */
function RequireUser() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Signed-in users skip the login and create-account screens. */
function RequireGuest() {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<RequireGuest />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/create-account" element={<CreateAccountPage />} />
        </Route>
        <Route element={<RequireUser />}>
          <Route
            index
            element={
              <main>
                <h1>Customize your links</h1>
              </main>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
