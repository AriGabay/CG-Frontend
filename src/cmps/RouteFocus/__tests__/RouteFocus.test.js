import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, useHistory } from 'react-router-dom';
import { RouteFocus } from '../RouteFocus';

let nav;
function Nav() {
  nav = useHistory();
  return null;
}

function renderApp({ withH1 = true, input = false } = {}) {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Nav />
      <RouteFocus />
      {input && <input data-testid="search" />}
      <div id="main-content" tabIndex={-1} data-testid="main">
        {withH1 && <h1>כותרת</h1>}
      </div>
    </MemoryRouter>
  );
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const go = (path) => act(() => { nav.push(path); });
const settle = () => act(() => { jest.advanceTimersByTime(1500); });

describe('RouteFocus', () => {
  it('does not move focus on the initial render', () => {
    renderApp();
    settle();
    expect(document.body).toBe(document.activeElement);
  });

  it('focuses the h1 after a pathname change', () => {
    renderApp();
    go('/about');
    settle();
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  });

  it('falls back to the main wrapper when there is no h1', () => {
    renderApp({ withH1: false });
    go('/about');
    settle();
    expect(document.activeElement).toBe(screen.getByTestId('main'));
  });

  it('does not move focus for a query-string-only change', () => {
    renderApp();
    go('/about');
    settle();
    screen.getByTestId('main').focus();
    go('/about?q=xx');
    settle();
    expect(document.activeElement).toBe(screen.getByTestId('main'));
  });

  it('leaves focus in an editable field', () => {
    renderApp({ input: true });
    screen.getByTestId('search').focus();
    go('/menu/weekend?q=xx');
    settle();
    expect(document.activeElement).toBe(screen.getByTestId('search'));
  });

  it('focuses with preventScroll', () => {
    renderApp();
    const h1 = screen.getByRole('heading', { level: 1 });
    const spy = jest.spyOn(h1, 'focus');
    go('/about');
    settle();
    expect(spy).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('finds an h1 that appears after the route change', () => {
    const { container } = renderApp({ withH1: false });
    go('/menu/weekend');
    act(() => { jest.advanceTimersByTime(200); });
    const h1 = document.createElement('h1');
    h1.textContent = 'late';
    container.querySelector('#main-content').appendChild(h1);
    settle();
    expect(document.activeElement).toBe(h1);
  });
});
