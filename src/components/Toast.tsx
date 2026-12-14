import { useEffect } from 'react';
import './Toast.scss';

export type ToastKind = 'saved' | 'copied' | 'save-failed' | 'copy-failed';
/** `id` changes for each new message, so a repeated one restarts the timer. */
export type ToastMessage = { id: number; kind: ToastKind };

export const TOAST_MS = 4000;

const MESSAGES: Record<ToastKind, { icon: string; text: string }> = {
  saved: { icon: 'icon-changes-saved.svg', text: 'Your changes have been successfully saved!' },
  copied: {
    icon: 'icon-link-copied-to-clipboard.svg',
    text: 'The link has been copied to your clipboard!',
  },
  'save-failed': {
    icon: 'icon-changes-saved.svg',
    text: 'Sorry, we couldn’t save: this browser’s storage is full. Try a smaller picture.',
  },
  'copy-failed': {
    icon: 'icon-link-copied-to-clipboard.svg',
    text: 'Sorry, we couldn’t copy the link. Copy it from the address bar instead.',
  },
};

/**
 * A short message at the bottom of the screen. The live region stays in the
 * page (empty) so screen readers announce each message as it appears.
 */
export function Toast({ toast, onDone }: { toast: ToastMessage | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDone, TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  const message = toast && MESSAGES[toast.kind];

  return (
    <div className="toast-region" aria-live="polite" data-testid="toast-region">
      {message && (
        <p key={toast.id} className={`toast toast--${toast.kind}`}>
          <img className="toast__icon" src={`/images/${message.icon}`} alt="" />
          {message.text}
        </p>
      )}
    </div>
  );
}
