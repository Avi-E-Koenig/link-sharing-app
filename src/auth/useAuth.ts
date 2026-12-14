import { createContext, useContext } from 'react';
import type * as auth from '../data/auth.ts';

export type AuthValue = {
  user: string | null;
  createAccount: typeof auth.createAccount;
  logIn: typeof auth.logIn;
  logOut: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth needs an AuthProvider');
  return value;
}
