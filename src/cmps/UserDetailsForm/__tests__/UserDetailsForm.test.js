import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { UserDetailsForm } from '../UserDetailsForm';

jest.mock('../../../services/event-bus', () => ({
  eventBus: { dispatch: jest.fn() },
}));
jest.mock('../../../services/orderDatesService', () => ({
  ...jest.requireActual('../../../services/orderDatesService'),
  getExceptions: () => Promise.resolve({ blocked: [], open: [] }),
}));

describe('UserDetailsForm submit focus', () => {
  it('focuses the first invalid field when required fields are empty', async () => {
    const checkOutTotal = jest.fn();
    render(
      <ThemeProvider theme={createTheme()}>
        <MemoryRouter>
          <UserDetailsForm checkOutTotal={checkOutTotal} />
        </MemoryRouter>
      </ThemeProvider>
    );

    // Let the mocked date exceptions resolve before interacting.
    await act(async () => {});

    fireEvent.click(screen.getByText(/שליחת הזמנה/));

    expect(checkOutTotal).not.toHaveBeenCalled();
    const first = document.querySelector('input[aria-invalid="true"]');
    expect(first).not.toBeNull();
    expect(first.name).toBe('firstName');
    expect(document.activeElement).toBe(first);
  });
});
