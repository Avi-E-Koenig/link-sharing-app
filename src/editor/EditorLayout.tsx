import { Outlet } from 'react-router';
import { EditorHeader } from './EditorHeader.tsx';
import { PhoneMockup } from './PhoneMockup.tsx';
import './EditorLayout.scss';

/** Header above the phone mockup (desktop) and the current tab's card. */
export function EditorLayout() {
  return (
    <div className="editor">
      <EditorHeader />
      <main className="editor__main">
        <div className="editor__mockup">
          <PhoneMockup />
        </div>
        <div className="editor__card">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
