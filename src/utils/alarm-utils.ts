import type { Alarm, Weekday } from '@/types/alarm';

export const WEEKDAY_LABELS: { day: Weekday; short: string; letter: string }[] = [
  { day: 0, short: 'Sun', letter: 'S' },
  { day: 1, short: 'Mon', letter: 'M' },
  { day: 2, short: 'Tue', letter: 'T' },
  { day: 3, short: 'Wed', letter: 'W' },
  { day: 4, short: 'Thu', letter: 'T' },
  { day: 5, short: 'Fri', letter: 'F' },
  { day: 6, short: 'Sat', letter: 'S' },
];

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function to12HourParts(hour24: number, minute: number): {
  time: string;
  period: 'AM' | 'PM';
  hour12: number;
} {
  const period: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return {
    time: `${pad2(hour12)}:${pad2(minute)}`,
    period,
    hour12,
  };
}

export function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  const normalized = hour12 % 12;
  return period === 'PM' ? normalized + 12 : normalized;
}

export function formatTime12h(hour24: number, minute: number): string {
  const { time, period } = to12HourParts(hour24, minute);
  return `${time} ${period}`;
}

export function formatRepeatDays(days: Weekday[]): string {
  if (days.length === 0) return 'Once';
  const uniqueSorted = [...new Set(days)].sort((a, b) => a - b);
  if (uniqueSorted.length === 7) return 'Every day';
  const key = uniqueSorted.join(',');
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '0,6') return 'Weekends';
  return uniqueSorted.map((d) => WEEKDAY_LABELS[d].short).join(', ');
}

export function getNextTriggerDate(alarm: Alarm, now: Date = new Date()): Date {
  const base = new Date(now);
  base.setSeconds(0, 0);

  if (alarm.days.length === 0) {
    const candidate = new Date(base);
    candidate.setHours(alarm.hour, alarm.minute, 0, 0);
    if (candidate.getTime() <= now.getTime()) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate;
  }

  const daySet = new Set(alarm.days);
  for (let offset = 0; offset <= 7; offset++) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + offset);
    candidate.setHours(alarm.hour, alarm.minute, 0, 0);
    if (
      daySet.has(candidate.getDay() as Weekday) &&
      candidate.getTime() > now.getTime()
    ) {
      return candidate;
    }
  }

  // Fallback (should not happen if days is non-empty)
  const fallback = new Date(base);
  fallback.setDate(fallback.getDate() + 1);
  fallback.setHours(alarm.hour, alarm.minute, 0, 0);
  return fallback;
}

export function getNextUpcomingAlarm(
  alarms: Alarm[],
  now: Date = new Date()
): { alarm: Alarm; triggerDate: Date; msUntil: number } | null {
  const enabled = alarms.filter((a) => a.enabled);
  if (enabled.length === 0) return null;

  let best: { alarm: Alarm; triggerDate: Date; msUntil: number } | null = null;
  for (const alarm of enabled) {
    const triggerDate = getNextTriggerDate(alarm, now);
    const msUntil = Math.max(0, triggerDate.getTime() - now.getTime());
    if (!best || msUntil < best.msUntil) {
      best = { alarm, triggerDate, msUntil };
    }
  }
  return best;
}

export function formatCountdown(ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`);
  return parts.join(' ');
}

export function sortAlarms(alarms: Alarm[]): Alarm[] {
  return [...alarms].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
}
