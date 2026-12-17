import {
  WEEKEND_LOCK_OFF_FLAG,
  isWeekendLockCancelled,
  isWeekendLockWindow,
} from '../weekendLock';

// Israel is UTC+2 in winter, so 16:00Z is 18:00 in Jerusalem.
describe('isWeekendLockWindow', () => {
  it.each([
    ['Wednesday 23:00', '2026-12-16T21:00:00Z', false],
    ['Thursday 17:59', '2026-12-17T15:59:00Z', false],
    ['Thursday 18:00', '2026-12-17T16:00:00Z', true],
    ['Friday 10:00', '2026-12-18T08:00:00Z', true],
    ['Saturday 22:00', '2026-12-19T20:00:00Z', true],
    ['Sunday 04:59', '2026-12-20T02:59:00Z', true],
    ['Sunday 05:00', '2026-12-20T03:00:00Z', false],
  ])('%s Israel time -> %s', (_label, iso, expected) => {
    expect(isWeekendLockWindow(new Date(iso))).toBe(expected);
  });
});

describe('isWeekendLockCancelled', () => {
  it('is off when the flag is absent or false', () => {
    expect(isWeekendLockCancelled({})).toBe(false);
    expect(isWeekendLockCancelled(undefined)).toBe(false);
    expect(isWeekendLockCancelled({ [WEEKEND_LOCK_OFF_FLAG]: false })).toBe(
      false
    );
  });
  it('is on when the admin set the flag', () => {
    expect(isWeekendLockCancelled({ [WEEKEND_LOCK_OFF_FLAG]: true })).toBe(
      true
    );
  });
});
