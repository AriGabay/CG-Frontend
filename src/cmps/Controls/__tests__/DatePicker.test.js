import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DatePicker from '../DatePicker';
import { getExceptions } from '../../../services/orderDatesService';

jest.mock('../../../services/orderDatesService', () => {
  const actual = jest.requireActual('../../../services/orderDatesService');
  return { ...actual, getExceptions: jest.fn() };
});

// A month two months ahead, computed at runtime so the tests never rot into
// the past (disablePast would disable every day of a hardcoded old month).
const today = new Date();
const MONTH = new Date(today.getFullYear(), today.getMonth() + 2, 1);
const pad = (n) => String(n).padStart(2, '0');
const iso = (day) =>
  `${MONTH.getFullYear()}-${pad(MONTH.getMonth() + 1)}-${pad(day)}`;
const dow = (day) =>
  new Date(MONTH.getFullYear(), MONTH.getMonth(), day).getDay();
// Day numbers of the month's Fridays (getDay() === 5), in order.
const fridays = [];
for (let d = 1; d <= 28; d++) if (dow(d) === 5) fridays.push(d);
// First day of the month that is not a Friday, and the first Monday/Tuesday pair.
const nonFriday = [1, 2, 3, 4, 5, 6, 7].find((d) => dow(d) !== 5);
const tuesday = [1, 2, 3, 4, 5, 6, 7].find((d) => dow(d) === 2);
const wednesday = tuesday + 1;
const OCTOBER = MONTH;

const openCalendar = async (exceptions) => {
  getExceptions.mockResolvedValue(exceptions);
  const { container } = render(
    <DatePicker
      name="pickUpDate"
      label="תאריך איסוף"
      value={OCTOBER}
      onChange={() => {}}
    />
  );
  // The outer wrapper is what opens the picker; the value prop pins it to the test month.
  fireEvent.click(container.firstChild);
  await waitFor(() => screen.getByRole('gridcell', { name: '15' }));
};

const cell = (day) => screen.getByRole('gridcell', { name: String(day) });

test('with no exceptions only Fridays are selectable', async () => {
  await openCalendar({ blocked: [], open: [] });
  await waitFor(() => expect(cell(fridays[0])).not.toBeDisabled()); // Friday
  expect(cell(nonFriday)).toBeDisabled(); // not a Friday
  expect(cell(fridays[1])).not.toBeDisabled(); // Friday
});

test('a Friday the admin blocked is not selectable', async () => {
  await openCalendar({ blocked: [iso(fridays[1])], open: [] });
  await waitFor(() => expect(cell(fridays[1])).toBeDisabled());
  expect(cell(fridays[0])).not.toBeDisabled(); // other Fridays unaffected
  expect(cell(fridays[2])).not.toBeDisabled();
});

test('a weekday the admin opened is selectable', async () => {
  await openCalendar({ blocked: [], open: [iso(wednesday)] });
  await waitFor(() => expect(cell(wednesday)).not.toBeDisabled()); // Wednesday
  expect(cell(tuesday)).toBeDisabled(); // Tuesday, untouched
});

test('the open button is its own button with a Hebrew name; wrapper is not a button', async () => {
  getExceptions.mockResolvedValue({ blocked: [], open: [] });
  const { container } = render(
    <DatePicker
      name="pickUpDate"
      label="תאריך איסוף"
      value={OCTOBER}
      onChange={() => {}}
    />
  );
  expect(container.firstChild).not.toHaveAttribute('role', 'button');
  expect(container.firstChild).not.toHaveAttribute('tabindex');
  const btn = screen.getByRole('button', { name: /^בחירת תאריך/ });
  expect(btn).toBeTruthy();
});

test('the open calendar has Hebrew month navigation', async () => {
  await openCalendar({ blocked: [], open: [] });
  expect(screen.getByRole('button', { name: 'חודש קודם' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'חודש הבא' })).toBeTruthy();
});
