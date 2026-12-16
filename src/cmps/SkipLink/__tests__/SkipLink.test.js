import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import { SkipLink } from '../SkipLink';

function Page() {
  return (
    <MemoryRouter initialEntries={['/about']}>
      <SkipLink />
      <button>first</button>
      <div id="main-content" tabIndex={-1} data-testid="main">
        <h1>כותרת</h1>
      </div>
      <Route
        render={({ location, history }) => (
          <output data-testid="loc">{location.pathname + location.search + location.hash + history.length}</output>
        )}
      />
    </MemoryRouter>
  );
}

describe('SkipLink', () => {
  it('renders a link named "דלג לתוכן" that is first in DOM/tab order', () => {
    const { container } = render(<Page />);
    const link = screen.getByRole('link', { name: 'דלג לתוכן' });
    expect(container.querySelector('a, button, input, [tabindex="0"]')).toBe(link);
  });

  it('focuses the main content on click without touching the router history', () => {
    render(<Page />);
    const before = screen.getByTestId('loc').textContent;
    const link = screen.getByRole('link', { name: 'דלג לתוכן' });
    const notPrevented = fireEvent.click(link);
    expect(notPrevented).toBe(false); // default (hash navigation) prevented
    expect(document.activeElement).toBe(screen.getByTestId('main'));
    expect(screen.getByTestId('loc').textContent).toBe(before);
  });
});
