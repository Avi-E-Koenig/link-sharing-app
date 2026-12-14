import { createContext, useContext, type Dispatch } from 'react';
import type { ToastKind } from '../components/Toast.tsx';
import type { Link, Profile, UserData } from '../data/userData.ts';
import type { LinksAction } from './linksReducer.ts';

export type EditorValue = {
  /** what Save last stored (the Preview page shows this) */
  saved: UserData;
  /** the links being edited */
  links: Link[];
  dispatch: Dispatch<LinksAction>;
  /** the profile being edited */
  profile: Profile;
  updateProfile: (change: Partial<Profile>) => void;
  /** Store the links draft; false when the browser refuses. */
  saveLinks: () => boolean;
  /** Store the profile draft; false when the browser refuses. */
  saveProfile: () => boolean;
  /** Show a message at the bottom of the screen. */
  showToast: (kind: ToastKind) => void;
};

export const EditorContext = createContext<EditorValue | null>(null);

export function useEditor(): EditorValue {
  const value = useContext(EditorContext);
  if (!value) throw new Error('useEditor needs an EditorProvider');
  return value;
}
