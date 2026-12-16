import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../HomePage';

jest.mock('../../../hooks/useCatalog', () => ({
  useCatalog: () => ({ products: [], loading: false, error: null }),
}));
jest.mock('../../../services/isMenuEnableService', () => ({
  isMenuEnableService: { getAllMenuEnables: () => Promise.resolve([]) },
}));
jest.mock('../../../cmps/HolidayWelcomeModal', () => ({
  HolidayWelcomeModal: () => null,
}));
jest.mock('../../../cmps/design/QuickAddModal', () => ({
  QuickAddModal: () => null,
}));
jest.mock('../../../cmps/BasicModal/BasicModal', () => () => null);
jest.mock('../../../cmps/ImageCloud/ImageCloud', () => ({
  ImageCloud: () => null,
}));
jest.mock('react-helmet', () => ({ Helmet: () => null }));

const setReducedMotion = (matches) => {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
  }));
};

const renderHome = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

// The hero is the element that holds the animated children.
const heroOf = (container) => container.querySelector('.gbAnim').parentElement;
const isPaused = (hero) => /paused/.test(hero.className);

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers();
  delete window.matchMedia;
});
afterEach(() => {
  jest.useRealTimers();
  delete window.matchMedia;
});

describe('hero motion control', () => {
  it('starts playing with a pause button', async () => {
    const { container } = renderHome();
    const btn = screen.getByRole('button', { name: 'עצירת האנימציה' });
    // The name carries the state, so aria-pressed would contradict it.
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.getAttribute('type')).toBe('button');
    expect(isPaused(heroOf(container))).toBe(false);
  });

  it('auto-pauses after 5 seconds', () => {
    const { container } = renderHome();
    act(() => {
      jest.advanceTimersByTime(4999);
    });
    expect(isPaused(heroOf(container))).toBe(false);
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(isPaused(heroOf(container))).toBe(true);
    const btn = screen.getByRole('button', { name: 'הפעלת האנימציה' });
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
  });

  it('resumes on click and does not auto-pause again', () => {
    const { container } = renderHome();
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'הפעלת האנימציה' }));
    expect(isPaused(heroOf(container))).toBe(false);
    act(() => {
      jest.advanceTimersByTime(20000);
    });
    expect(isPaused(heroOf(container))).toBe(false);
    expect(
      screen.getByRole('button', { name: 'עצירת האנימציה' })
    ).toBeTruthy();
  });

  it('a manual pause before 5s cancels the timer so a later resume sticks', () => {
    const { container } = renderHome();
    fireEvent.click(screen.getByRole('button', { name: 'עצירת האנימציה' }));
    expect(isPaused(heroOf(container))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'הפעלת האנימציה' }));
    act(() => {
      jest.advanceTimersByTime(10000);
    });
    expect(isPaused(heroOf(container))).toBe(false);
  });

  it('gives the steam bars a class so they can be hidden when paused', () => {
    const { container } = renderHome();
    expect(container.querySelectorAll('[class*="steam"]').length).toBe(2);
  });

  it('under reduced motion starts paused and renders no toggle', () => {
    setReducedMotion(true);
    const { container } = renderHome();
    expect(isPaused(heroOf(container))).toBe(true);
    expect(
      screen.queryByRole('button', { name: /האנימציה/ })
    ).toBeNull();
  });

  it('starts paused when a pause was stored, offering play', () => {
    window.localStorage.setItem('gb-hero-motion', 'paused');
    const { container } = renderHome();
    expect(isPaused(heroOf(container))).toBe(true);
    expect(
      screen.getByRole('button', { name: 'הפעלת האנימציה' })
    ).toBeTruthy();
  });

  it('pressing pause stores the key', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: 'עצירת האנימציה' }));
    expect(window.localStorage.getItem('gb-hero-motion')).toBe('paused');
  });

  it('pressing play clears the key and behaves as usual', () => {
    window.localStorage.setItem('gb-hero-motion', 'paused');
    const { container } = renderHome();
    fireEvent.click(screen.getByRole('button', { name: 'הפעלת האנימציה' }));
    expect(window.localStorage.getItem('gb-hero-motion')).toBeNull();
    expect(isPaused(heroOf(container))).toBe(false);
  });

  it('the auto-stop does not store the key', () => {
    const { container } = renderHome();
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(isPaused(heroOf(container))).toBe(true);
    expect(window.localStorage.getItem('gb-hero-motion')).toBeNull();
  });
});
