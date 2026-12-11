import type { Alarm } from '@/types/alarm';
import {
  formatCountdown,
  formatRepeatDays,
  formatTime12h,
  getNextTriggerDate,
  getNextUpcomingAlarm,
  to24Hour,
} from '@/utils/alarm-utils';

describe('alarm-utils', () => {
  it('formats 24-hour times to 12-hour strings', () => {
    expect(formatTime12h(0, 5)).toBe('12:05 AM');
    expect(formatTime12h(12, 0)).toBe('12:00 PM');
    expect(formatTime12h(18, 45)).toBe('06:45 PM');
  });

  it('converts 12-hour times back to 24-hour hours', () => {
    expect(to24Hour(12, 'AM')).toBe(0);
    expect(to24Hour(12, 'PM')).toBe(12);
    expect(to24Hour(7, 'PM')).toBe(19);
    expect(to24Hour(7, 'AM')).toBe(7);
  });

  it('formats repeat day summaries', () => {
    expect(formatRepeatDays([])).toBe('Once');
    expect(formatRepeatDays([1, 2, 3, 4, 5])).toBe('Weekdays');
    expect(formatRepeatDays([0, 6])).toBe('Weekends');
    expect(formatRepeatDays([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(formatRepeatDays([1, 3, 5])).toBe('Mon, Wed, Fri');
  });

  it('computes the next trigger date for one-time and repeating alarms', () => {
    const now = new Date(2026, 11, 10, 9, 0, 0); // Thursday 9:00 AM
    const laterToday: Alarm = {
      id: '1',
      hour: 10,
      minute: 30,
      label: 'Coffee',
      enabled: true,
      days: [],
      sound: 'Chime',
      snoozeMinutes: 9,
      vibrate: true,
    };
    const next1 = getNextTriggerDate(laterToday, now);
    expect(next1.getDate()).toBe(10);
    expect(next1.getHours()).toBe(10);
    expect(next1.getMinutes()).toBe(30);

    const earlierToday: Alarm = { ...laterToday, id: '2', hour: 7, minute: 0 };
    const next2 = getNextTriggerDate(earlierToday, now);
    expect(next2.getDate()).toBe(11);
    expect(next2.getHours()).toBe(7);
  });

  it('picks the soonest enabled alarm and formats countdown', () => {
    const now = new Date(2026, 11, 10, 9, 0, 0);
    const alarms: Alarm[] = [
      {
        id: 'off',
        hour: 9,
        minute: 5,
        label: 'Disabled',
        enabled: false,
        days: [],
        sound: 'Radar',
        snoozeMinutes: 5,
        vibrate: true,
      },
      {
        id: 'soon',
        hour: 10,
        minute: 15,
        label: 'Soon',
        enabled: true,
        days: [],
        sound: 'Radar',
        snoozeMinutes: 5,
        vibrate: true,
      },
    ];
    const upcoming = getNextUpcomingAlarm(alarms, now);
    expect(upcoming?.alarm.id).toBe('soon');
    expect(formatCountdown(upcoming!.msUntil)).toBe('1h 15m');
  });
});
