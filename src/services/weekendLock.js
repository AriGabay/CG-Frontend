import { getDay, setHours, setMinutes } from 'date-fns';
import { utcToZonedTime } from 'date-fns-tz';

/**
 * The weekly ordering lock: from Thursday 18:00 to Sunday 05:00
 * (Asia/Jerusalem) the site takes no new orders and shows a lock notice.
 *
 * The admin can cancel it from the admin panel (נעילת תפריט). The switch is a
 * row in the same isMenuEnable table the menu switches use, so it needs no
 * schema or backend change. Absent or off means the lock works as usual; it
 * stays cancelled until the admin turns it back on.
 */
export const WEEKEND_LOCK_OFF_FLAG = 'weekend_lock_off';

export const isWeekendLockCancelled = (menuEnables) =>
  !!menuEnables?.[WEEKEND_LOCK_OFF_FLAG];

const isTimeAfter = (date, hours, minutes) =>
  date >= setMinutes(setHours(date, hours), minutes);

const isTimeBefore = (date, hours, minutes) =>
  date < setMinutes(setHours(date, hours), minutes);

/** Whether `now` falls inside the weekly lock window, in Israel time. */
export function isWeekendLockWindow(now = new Date()) {
  const nowInIsrael = utcToZonedTime(now, 'Asia/Jerusalem');
  const day = getDay(nowInIsrael);
  if (day === 4 && isTimeAfter(nowInIsrael, 18, 0)) return true;
  if (day >= 5) return true;
  if (day === 0 && isTimeBefore(nowInIsrael, 5, 0)) return true;
  return false;
}
