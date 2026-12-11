import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { ActiveRing, Alarm, AlarmInput, Weekday } from '@/types/alarm';
import { formatTime12h, sortAlarms } from '@/utils/alarm-utils';

const INITIAL_ALARMS: Alarm[] = [
  {
    id: 'alarm-1',
    hour: 6,
    minute: 30,
    label: 'Morning Run',
    enabled: true,
    days: [1, 2, 3, 4, 5],
    sound: 'Gentle',
    snoozeMinutes: 9,
    vibrate: true,
  },
  {
    id: 'alarm-2',
    hour: 8,
    minute: 0,
    label: 'Daily Standup',
    enabled: true,
    days: [1, 2, 3, 4, 5],
    sound: 'Radar',
    snoozeMinutes: 5,
    vibrate: true,
  },
  {
    id: 'alarm-3',
    hour: 22,
    minute: 30,
    label: 'Wind Down',
    enabled: false,
    days: [0, 1, 2, 3, 4, 5, 6],
    sound: 'Chime',
    snoozeMinutes: 15,
    vibrate: false,
  },
];

interface SnoozeEntry {
  alarmId: string;
  label: string;
  sound: Alarm['sound'];
  snoozeMinutes: Alarm['snoozeMinutes'];
  vibrate: boolean;
  triggerAt: number;
}

interface AlarmContextValue {
  alarms: Alarm[];
  now: Date;
  activeRing: ActiveRing | null;
  snoozedUntil: { label: string; triggerAt: number } | null;
  addAlarm: (input: AlarmInput) => void;
  updateAlarm: (id: string, input: AlarmInput) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  triggerAlarmNow: (alarm: Alarm) => void;
  triggerTimerRing: (label?: string) => void;
  dismissRing: () => void;
  snoozeRing: () => void;
}

const AlarmContext = createContext<AlarmContextValue | null>(null);

export function AlarmProvider({ children }: { children: React.ReactNode }) {
  const [alarms, setAlarms] = useState<Alarm[]>(() => sortAlarms(INITIAL_ALARMS));
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeRing, setActiveRing] = useState<ActiveRing | null>(null);
  const [snoozeEntry, setSnoozeEntry] = useState<SnoozeEntry | null>(null);
  const lastTriggeredMinuteRef = useRef<string | null>(null);

  const stateRef = useRef({ alarms, activeRing, snoozeEntry });

  useEffect(() => {
    stateRef.current = { alarms, activeRing, snoozeEntry };
  }, [alarms, activeRing, snoozeEntry]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = new Date();
      setNow(current);

      const {
        alarms: currentAlarms,
        activeRing: currentRing,
        snoozeEntry: currentSnooze,
      } = stateRef.current;

      if (currentRing) return;

      if (currentSnooze && current.getTime() >= currentSnooze.triggerAt) {
        setActiveRing({
          alarmId: currentSnooze.alarmId,
          label: `${currentSnooze.label} (Snoozed)`,
          timeText: formatTime12h(current.getHours(), current.getMinutes()),
          sound: currentSnooze.sound,
          snoozeMinutes: currentSnooze.snoozeMinutes,
          vibrate: currentSnooze.vibrate,
        });
        setSnoozeEntry(null);
        return;
      }

      const minuteKey = `${current.getFullYear()}-${current.getMonth()}-${current.getDate()}-${current.getHours()}-${current.getMinutes()}`;
      if (lastTriggeredMinuteRef.current === minuteKey) return;

      const currentHour = current.getHours();
      const currentMinute = current.getMinutes();
      const currentDay = current.getDay() as Weekday;

      const matched = currentAlarms.find(
        (a) =>
          a.enabled &&
          a.hour === currentHour &&
          a.minute === currentMinute &&
          (a.days.length === 0 || a.days.includes(currentDay))
      );

      if (matched) {
        lastTriggeredMinuteRef.current = minuteKey;
        setActiveRing({
          alarmId: matched.id,
          label: matched.label || 'Alarm',
          timeText: formatTime12h(matched.hour, matched.minute),
          sound: matched.sound,
          snoozeMinutes: matched.snoozeMinutes,
          vibrate: matched.vibrate,
        });
        if (matched.days.length === 0) {
          setAlarms((prev) =>
            prev.map((item) => (item.id === matched.id ? { ...item, enabled: false } : item))
          );
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addAlarm = useCallback((input: AlarmInput) => {
    const newAlarm: Alarm = {
      ...input,
      id: `alarm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setAlarms((prev) => sortAlarms([...prev, newAlarm]));
  }, []);

  const updateAlarm = useCallback((id: string, input: AlarmInput) => {
    setAlarms((prev) =>
      sortAlarms(prev.map((alarm) => (alarm.id === id ? { ...input, id } : alarm)))
    );
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setAlarms((prev) => prev.filter((alarm) => alarm.id !== id));
    setSnoozeEntry((prev) => (prev?.alarmId === id ? null : prev));
  }, []);

  const toggleAlarm = useCallback((id: string) => {
    setAlarms((prev) =>
      prev.map((alarm) => (alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm))
    );
  }, []);

  const triggerAlarmNow = useCallback((alarm: Alarm) => {
    setActiveRing({
      alarmId: alarm.id,
      label: alarm.label || 'Alarm',
      timeText: formatTime12h(alarm.hour, alarm.minute),
      sound: alarm.sound,
      snoozeMinutes: alarm.snoozeMinutes,
      vibrate: alarm.vibrate,
    });
  }, []);

  const triggerTimerRing = useCallback((label = 'Quick Timer') => {
    const current = new Date();
    setActiveRing({
      alarmId: `timer-${Date.now()}`,
      label,
      timeText: formatTime12h(current.getHours(), current.getMinutes()),
      sound: 'Beacon',
      snoozeMinutes: 5,
      vibrate: true,
      isTimer: true,
    });
  }, []);

  const dismissRing = useCallback(() => {
    setActiveRing(null);
  }, []);

  const snoozeRing = useCallback(() => {
    if (!activeRing) return;
    const triggerAt = Date.now() + activeRing.snoozeMinutes * 60 * 1000;
    setSnoozeEntry({
      alarmId: activeRing.alarmId,
      label: activeRing.label.replace(/\s*\(Snoozed\)$/, ''),
      sound: activeRing.sound,
      snoozeMinutes: activeRing.snoozeMinutes,
      vibrate: activeRing.vibrate,
      triggerAt,
    });
    setActiveRing(null);
  }, [activeRing]);

  const snoozedUntil = useMemo(
    () => (snoozeEntry ? { label: snoozeEntry.label, triggerAt: snoozeEntry.triggerAt } : null),
    [snoozeEntry]
  );

  const value = useMemo<AlarmContextValue>(
    () => ({
      alarms,
      now,
      activeRing,
      snoozedUntil,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      triggerAlarmNow,
      triggerTimerRing,
      dismissRing,
      snoozeRing,
    }),
    [
      alarms,
      now,
      activeRing,
      snoozedUntil,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      triggerAlarmNow,
      triggerTimerRing,
      dismissRing,
      snoozeRing,
    ]
  );

  return <AlarmContext.Provider value={value}>{children}</AlarmContext.Provider>;
}

export function useAlarms(): AlarmContextValue {
  const ctx = useContext(AlarmContext);
  if (!ctx) {
    throw new Error('useAlarms must be used inside AlarmProvider');
  }
  return ctx;
}
