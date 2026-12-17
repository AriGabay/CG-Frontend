import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../HomePage';
import { isMenuEnableService } from '../../../services/isMenuEnableService';

jest.mock('../../../hooks/useCatalog', () => ({
  useCatalog: () => ({ products: [], loading: false, error: null }),
}));
jest.mock('../../../services/isMenuEnableService', () => ({
  isMenuEnableService: { getAllMenuEnables: jest.fn() },
}));
jest.mock('../../../cmps/HolidayWelcomeModal', () => ({
  HolidayWelcomeModal: () => null,
}));
jest.mock('../../../cmps/design/QuickAddModal', () => ({
  QuickAddModal: () => null,
}));
jest.mock('../../../cmps/BasicModal/BasicModal', () => (props) => (
  <div data-testid="basic-modal">{props.contnentLineOne}</div>
));
jest.mock('../../../cmps/ImageCloud/ImageCloud', () => ({
  ImageCloud: () => null,
}));
jest.mock('react-helmet', () => ({ Helmet: () => null }));

const LOCK_TEXT = 'האתר סגור להזמנות חדשות, עד יום שבת בשעה 8:00.';

const renderHome = async () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );
  // Let the settings call settle.
  await act(async () => {});
};

beforeEach(() => {
  jest.useFakeTimers();
  // Friday 10:00 Israel time: inside the weekly lock.
  jest.setSystemTime(new Date('2026-12-18T08:00:00Z'));
});
afterEach(() => {
  jest.useRealTimers();
});

describe('weekend lock on the home page', () => {
  it('shows the lock on the weekend by default', async () => {
    isMenuEnableService.getAllMenuEnables.mockResolvedValue([
      { menuType: 'weekend', enable: true },
    ]);
    await renderHome();
    expect(screen.getByText(LOCK_TEXT)).toBeInTheDocument();
  });

  it('hides the lock when the admin cancelled it', async () => {
    isMenuEnableService.getAllMenuEnables.mockResolvedValue([
      { menuType: 'weekend', enable: true },
      { menuType: 'weekend_lock_off', enable: true },
    ]);
    await renderHome();
    expect(screen.queryByText(LOCK_TEXT)).not.toBeInTheDocument();
  });

  it('still locks when the settings call fails', async () => {
    isMenuEnableService.getAllMenuEnables.mockRejectedValue(new Error('down'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await renderHome();
    expect(screen.getByText(LOCK_TEXT)).toBeInTheDocument();
    console.error.mockRestore();
  });

  it('does not lock midweek even without the flag', async () => {
    jest.setSystemTime(new Date('2026-12-16T08:00:00Z')); // Wednesday
    isMenuEnableService.getAllMenuEnables.mockResolvedValue([
      { menuType: 'weekend', enable: true },
    ]);
    await renderHome();
    expect(screen.queryByText(LOCK_TEXT)).not.toBeInTheDocument();
  });
});
