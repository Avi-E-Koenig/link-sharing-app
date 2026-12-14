import { Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext.tsx';
import { useAuth } from './auth/useAuth.ts';
import { CreateAccountPage } from './auth/CreateAccountPage.tsx';
import { LoginPage } from './auth/LoginPage.tsx';
import { EditorProvider } from './editor/EditorContext.tsx';
import { EditorLayout } from './editor/EditorLayout.tsx';
import { LinksPage } from './editor/LinksPage.tsx';
import { ProfilePage } from './editor/ProfilePage.tsx';
import { PreviewPage } from './preview/PreviewPage.tsx';
import './components/Button.scss';

/** Signed-out users go to the login screen; signed-in users get their drafts. */
function RequireUser() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <EditorProvider user={user}>
      <Outlet />
    </EditorProvider>
  );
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
          <Route element={<EditorLayout />}>
            <Route index element={<LinksPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="/preview" element={<PreviewPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
