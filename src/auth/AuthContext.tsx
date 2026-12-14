import { useState, type ReactNode } from 'react';
import * as auth from '../data/auth.ts';
import { AuthContext } from './useAuth.ts';

/** Keeps the signed-in user in React state so routes re-render on sign-in. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(auth.currentUser);

  const withSession =
    (action: typeof auth.logIn): typeof auth.logIn =>
    async (email, password) => {
      const result = await action(email, password);
      if (result.ok) setUser(auth.currentUser());
      return result;
    };

  return (
    <AuthContext
      value={{
        user,
        createAccount: withSession(auth.createAccount),
        logIn: withSession(auth.logIn),
        logOut: () => {
          auth.logOut();
          setUser(null);
        },
      }}
    >
      {children}
    </AuthContext>
  );
}
