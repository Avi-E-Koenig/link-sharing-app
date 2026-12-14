import type { ReactNode } from 'react';
import { usePageHeading } from '../components/usePageHeading.ts';
import './AuthLayout.scss';

/** Logo above a white card, centred on the page (login and create account). */
export function AuthLayout({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const heading = usePageHeading(title);
  return (
    <div className="auth">
      <header className="auth__logo">
        <img src="/images/logo-devlinks-large.svg" alt="devlinks" width="183" height="40" />
      </header>
      <main className="auth__card">
        <div className="auth__intro">
          <h1 className="auth__title" ref={heading} tabIndex={-1}>
            {title}
          </h1>
          <p>{intro}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
