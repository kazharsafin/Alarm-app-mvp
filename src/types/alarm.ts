export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun ... 6 = Sat

export type AlarmSound = 'Radar' | 'Beacon' | 'Chime' | 'Gentle';

export type SnoozeMinutes = 5 | 9 | 15;

export interface Alarm {
  id: string;
  hour: number; // 0-23
  minute: number; // 0-59
  label: string;
  enabled: boolean;
  days: Weekday[]; // empty means one-time alarm
  sound: AlarmSound;
  snoozeMinutes: SnoozeMinutes;
  vibrate: boolean;
}

export type AlarmInput = Omit<Alarm, 'id'>;

export interface ActiveRing {
  alarmId: string;
  label: string;
  timeText: string;
  sound: AlarmSound;
  snoozeMinutes: SnoozeMinutes;
  vibrate: boolean;
  isTimer?: boolean;
}
