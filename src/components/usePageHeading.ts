import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * For a route's <h1 tabIndex={-1}>: names the page in the tab title and,
 * after an in-app navigation, moves focus to the heading so screen readers
 * announce the new page (a client-side route change is otherwise silent).
 * Not on the first load or Back/Forward (POP), where the browser's own
 * focus handling is expected.
 */
export function usePageHeading(title: string) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    document.title = `${title} | devlinks`;
  }, [title]);

  useEffect(() => {
    if (navigationType !== 'POP') ref.current?.focus();
  }, [key, navigationType]);

  return ref;
}
