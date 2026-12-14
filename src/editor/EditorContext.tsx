import { useCallback, useReducer, useRef, useState, type ReactNode } from 'react';
import { Toast, type ToastKind, type ToastMessage } from '../components/Toast.tsx';
import { loadUserData, saveUserData, type Profile, type UserData } from '../data/userData.ts';
import { linksReducer } from './linksReducer.ts';
import { EditorContext } from './useEditor.ts';

/**
 * The signed-in user's drafts. Each tab's Save stores only its own part, so
 * an unfinished profile doesn't block saving the links (and the other way round).
 * Drafts live here, above the routes, so they survive a visit to the Preview page.
 */
export function EditorProvider({ user, children }: { user: string; children: ReactNode }) {
  const [saved, setSaved] = useState<UserData>(() => loadUserData(user));
  const [links, dispatch] = useReducer(linksReducer, saved.links);
  const [profile, setProfile] = useState<Profile>(saved.profile);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const showToast = (kind: ToastKind) => setToast((t) => ({ id: (t?.id ?? 0) + 1, kind }));
  // The latest stored data, so two saves in one tick don't undo each other
  const latest = useRef(saved);

  function store(change: Partial<UserData>): boolean {
    const next = { ...latest.current, ...change };
    if (!saveUserData(user, next)) return false;
    latest.current = next;
    setSaved(next);
    return true;
  }

  return (
    <EditorContext
      value={{
        saved,
        links,
        dispatch,
        profile,
        updateProfile: (change) => setProfile((p) => ({ ...p, ...change })),
        saveLinks: () => store({ links: links.map((l) => ({ ...l, url: l.url.trim() })) }),
        saveProfile: () =>
          store({
            profile: {
              ...profile,
              firstName: profile.firstName.trim(),
              lastName: profile.lastName.trim(),
              email: profile.email.trim(),
            },
          }),
        showToast,
      }}
    >
      {children}
      <Toast toast={toast} onDone={hideToast} />
    </EditorContext>
  );
}
