import React from 'react';
import { render, screen, act } from '@testing-library/react';

import SimpleSnackbar from '../Snackbar';
import { eventBus } from '../../../services/event-bus';

const MSG = 'לא נבחרה כמות';

describe('SimpleSnackbar announcements', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('announces an error through exactly one role=alert element', () => {
    render(<SimpleSnackbar />);
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('');
    act(() => {
      eventBus.dispatch('error', { message: MSG });
    });
    act(() => {
      jest.advanceTimersByTime(60);
    });
    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent(MSG);
  });

  it('re-announces the same message by clearing first, then setting', () => {
    render(<SimpleSnackbar />);
    act(() => {
      eventBus.dispatch('error', { message: MSG });
    });
    act(() => {
      jest.advanceTimersByTime(60);
    });
    expect(screen.getByRole('alert')).toHaveTextContent(MSG);
    act(() => {
      eventBus.dispatch('error', { message: MSG });
    });
    expect(screen.getByRole('alert')).toHaveTextContent('');
    act(() => {
      jest.advanceTimersByTime(60);
    });
    expect(screen.getByRole('alert')).toHaveTextContent(MSG);
  });

  it('keeps the visible snackbar text outside any role=alert', () => {
    render(<SimpleSnackbar />);
    act(() => {
      eventBus.dispatch('error', { message: MSG });
    });
    act(() => {
      jest.advanceTimersByTime(60);
    });
    const visible = screen
      .getAllByText(MSG)
      .find((el) => el.closest('[role="alert"]') === null);
    expect(visible).toBeTruthy();
    expect(visible.closest('[role="alert"]')).toBeNull();
  });
});
