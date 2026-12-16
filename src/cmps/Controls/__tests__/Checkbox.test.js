import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Checkbox from '../Checkbox';

test('the checkbox is named by the terms label', () => {
  render(<Checkbox name="terms" value={false} onChange={() => {}} />);
  expect(
    screen.getByRole('checkbox', { name: 'קראתי ואני מאשר/ת את התקנון' })
  ).toBeTruthy();
});

test('toggling calls onChange with the checked value', () => {
  const onChange = jest.fn();
  render(<Checkbox name="terms" value={false} onChange={onChange} />);
  fireEvent.click(screen.getByRole('checkbox'));
  expect(onChange).toHaveBeenCalledWith({
    target: { name: 'terms', value: true },
  });
});
