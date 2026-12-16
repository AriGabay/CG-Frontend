import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MAIN_CONTENT_ID } from '../SkipLink/SkipLink';

const POLL_MS = 50;
const GIVE_UP_MS = 1000;

const isEditable = (el) => {
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable === true ||
    el.getAttribute?.('contenteditable') === 'true'
  );
};

/**
 * After an in-app route change, moves focus to the new page's <h1> (or to the
 * main content wrapper if none shows up) so screen readers announce the page.
 * Renders nothing. Ignores the first render and query-string-only changes, and
 * never steals focus from an editable field (the header search navigates while
 * the visitor is still typing).
 */
export function RouteFocus() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return undefined;
    previous.current = pathname;

    let timer;
    const startedAt = Date.now();

    const focusEl = (el) => {
      if (el.getAttribute('tabindex') === null) el.setAttribute('tabindex', '-1');
      el.setAttribute('data-route-focus', '');
      el.focus({ preventScroll: true });
    };

    const attempt = () => {
      if (isEditable(document.activeElement)) return;
      const main = document.getElementById(MAIN_CONTENT_ID);
      if (!main) return;
      const h1 = main.querySelector('h1');
      if (h1) {
        focusEl(h1);
        return;
      }
      if (Date.now() - startedAt >= GIVE_UP_MS) {
        focusEl(main);
        return;
      }
      timer = setTimeout(attempt, POLL_MS);
    };

    attempt();
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}

export default RouteFocus;
