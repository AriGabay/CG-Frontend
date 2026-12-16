import React from 'react';

export const MAIN_CONTENT_ID = 'main-content';

/**
 * "דלג לתוכן" — the first focusable element on every page (IS 5568 / WCAG 2.4.1).
 * Hidden until keyboard focus (styles: `.gb-skip-link` in styles/design.css).
 * Focuses the App wrapper directly rather than following the hash, so
 * react-router history is left untouched.
 */
export function SkipLink() {
  const handleClick = (event) => {
    const target = document.getElementById(MAIN_CONTENT_ID);
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  return (
    <a href={`#${MAIN_CONTENT_ID}`} className="gb-skip-link" onClick={handleClick}>
      דלג לתוכן
    </a>
  );
}

export default SkipLink;
