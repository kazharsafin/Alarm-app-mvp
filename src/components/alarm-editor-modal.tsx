import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Alarm, AlarmInput, AlarmSound, SnoozeMinutes, Weekday } from '@/types/alarm';
import { pad2, to12HourParts, to24Hour, WEEKDAY_LABELS } from '@/utils/alarm-utils';

const SOUNDS: AlarmSound[] = ['Radar', 'Beacon', 'Chime', 'Gentle'];
const SNOOZE_OPTIONS: SnoozeMinutes[] = [5, 9, 15];

interface AlarmEditorModalProps {
  visible: boolean;
  editingAlarm: Alarm | null;
  onClose: () => void;
  onSave: (input: AlarmInput) => void;
}

export function AlarmEditorModal({
  visible,
  editingAlarm,
  onClose,
  onSave,
}: AlarmEditorModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      {visible ? (
        <AlarmEditorForm
          key={editingAlarm ? editingAlarm.id : 'new'}
          editingAlarm={editingAlarm}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
}

function getInitialValues(editingAlarm: Alarm | null) {
  if (editingAlarm) {
    const parts = to12HourParts(editingAlarm.hour, editingAlarm.minute);
    return {
      hour12: parts.hour12,
      minute: editingAlarm.minute,
      period: parts.period,
      label: editingAlarm.label,
      days: editingAlarm.days,
      sound: editingAlarm.sound,
      snoozeMinutes: editingAlarm.snoozeMinutes,
      vibrate: editingAlarm.vibrate,
    };
  }
  const next = new Date(Date.now() + 60 * 1000);
  const parts = to12HourParts(next.getHours(), next.getMinutes());
  return {
    hour12: parts.hour12,
    minute: next.getMinutes(),
    period: parts.period,
    label: '',
    days: [] as Weekday[],
    sound: 'Radar' as AlarmSound,
    snoozeMinutes: 9 as SnoozeMinutes,
    vibrate: true,
  };
}

function AlarmEditorForm({
  editingAlarm,
  onClose,
  onSave,
}: Omit<AlarmEditorModalProps, 'visible'>) {
  const theme = useTheme();
  const [initial] = useState(() => getInitialValues(editingAlarm));
  const [hour12, setHour12] = useState(initial.hour12);
  const [minute, setMinute] = useState(initial.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initial.period);
  const [label, setLabel] = useState(initial.label);
  const [days, setDays] = useState<Weekday[]>(initial.days);
  const [sound, setSound] = useState<AlarmSound>(initial.sound);
  const [snoozeMinutes, setSnoozeMinutes] = useState<SnoozeMinutes>(initial.snoozeMinutes);
  const [vibrate, setVibrate] = useState(initial.vibrate);

  const stepHour = (delta: number) => {
    setHour12((prev) => ((prev - 1 + delta + 12) % 12) + 1);
  };

  const stepMinute = (delta: number) => {
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const toggleDay = (day: Weekday) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  };

  const handleSave = () => {
    onSave({
      hour: to24Hour(hour12, period),
      minute,
      label: label.trim() || 'Alarm',
      enabled: true,
      days,
      sound,
      snoozeMinutes,
      vibrate,
    });
    onClose();
  };

  return (
    <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.background }]}>
          <View style={styles.header}>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={[styles.headerAction, { color: theme.textSecondary }]}>Cancel</Text>
            </Pressable>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {editingAlarm ? 'Edit Alarm' : 'Add Alarm'}
            </Text>
            <Pressable onPress={handleSave} hitSlop={8} testID="save-alarm-button">
              <Text style={[styles.headerAction, styles.saveText]}>Save</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Time Picker */}
            <View style={[styles.pickerCard, { backgroundColor: theme.backgroundElement }]}>
              <View style={styles.timeColumn}>
                <Pressable
                  onPress={() => stepHour(1)}
                  style={[styles.stepBtn, { backgroundColor: theme.backgroundSelected }]}
                  accessibilityLabel="Increase hour">
                  <Text style={[styles.stepBtnText, { color: theme.text }]}>+</Text>
                </Pressable>
                <Text style={[styles.pickerValue, { color: theme.text, fontFamily: Fonts.rounded }]}>
                  {pad2(hour12)}
                </Text>
                <Pressable
                  onPress={() => stepHour(-1)}
                  style={[styles.stepBtn, { backgroundColor: theme.backgroundSelected }]}
                  accessibilityLabel="Decrease hour">
                  <Text style={[styles.stepBtnText, { color: theme.text }]}>-</Text>
                </Pressable>
              </View>

              <Text style={[styles.colon, { color: theme.textSecondary }]}>:</Text>

              <View style={styles.timeColumn}>
                <Pressable
                  onPress={() => stepMinute(1)}
                  style={[styles.stepBtn, { backgroundColor: theme.backgroundSelected }]}
                  accessibilityLabel="Increase minute">
                  <Text style={[styles.stepBtnText, { color: theme.text }]}>+</Text>
                </Pressable>
                <Text style={[styles.pickerValue, { color: theme.text, fontFamily: Fonts.rounded }]}>
                  {pad2(minute)}
                </Text>
                <Pressable
                  onPress={() => stepMinute(-1)}
                  style={[styles.stepBtn, { backgroundColor: theme.backgroundSelected }]}
                  accessibilityLabel="Decrease minute">
                  <Text style={[styles.stepBtnText, { color: theme.text }]}>-</Text>
                </Pressable>
              </View>

              <View style={styles.periodColumn}>
                {(['AM', 'PM'] as const).map((p) => {
                  const active = period === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPeriod(p)}
                      style={[
                        styles.periodChip,
                        {
                          backgroundColor: active ? '#FF9F0A' : theme.backgroundSelected,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.periodChipText,
                          { color: active ? '#000000' : theme.textSecondary },
                        ]}>
                        {p}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Label */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>LABEL</Text>
              <TextInput
                value={label}
                onChangeText={setLabel}
                placeholder="Morning Workout, Standup..."
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundElement,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            {/* Repeat Days */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>REPEAT</Text>
                <View style={styles.presetRow}>
                  <Pressable onPress={() => setDays([1, 2, 3, 4, 5])}>
                    <Text style={styles.presetText}>Weekdays</Text>
                  </Pressable>
                  <Pressable onPress={() => setDays([0, 1, 2, 3, 4, 5, 6])}>
                    <Text style={styles.presetText}>Every day</Text>
                  </Pressable>
                  <Pressable onPress={() => setDays([])}>
                    <Text style={styles.presetText}>Once</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.daysRow}>
                {WEEKDAY_LABELS.map(({ day, letter, short }) => {
                  const selected = days.includes(day);
                  return (
                    <Pressable
                      key={day}
                      onPress={() => toggleDay(day)}
                      accessibilityLabel={`Repeat on ${short}`}
                      style={[
                        styles.dayCircle,
                        {
                          backgroundColor: selected ? '#FF9F0A' : theme.backgroundElement,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.dayCircleText,
                          { color: selected ? '#000000' : theme.text },
                        ]}>
                        {letter}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Sound */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>SOUND</Text>
              <View style={styles.chipRow}>
                {SOUNDS.map((item) => {
                  const selected = sound === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setSound(item)}
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: selected ? '#FF9F0A' : theme.backgroundElement,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.optionChipText,
                          { color: selected ? '#000000' : theme.text },
                        ]}>
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Snooze Duration */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                SNOOZE DURATION
              </Text>
              <View style={styles.chipRow}>
                {SNOOZE_OPTIONS.map((mins) => {
                  const selected = snoozeMinutes === mins;
                  return (
                    <Pressable
                      key={mins}
                      onPress={() => setSnoozeMinutes(mins)}
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: selected ? '#FF9F0A' : theme.backgroundElement,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.optionChipText,
                          { color: selected ? '#000000' : theme.text },
                        ]}>
                        {mins} min
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Vibrate */}
            <View style={[styles.vibrateRow, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.vibrateLabel, { color: theme.text }]}>Vibrate</Text>
              <Switch
                value={vibrate}
                onValueChange={setVibrate}
                trackColor={{ false: '#555860', true: '#30D158' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </ScrollView>
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingBottom: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerAction: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveText: {
    color: '#FF9F0A',
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: 20,
  },
  pickerCard: {
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  timeColumn: {
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 48,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 22,
    fontWeight: '700',
  },
  pickerValue: {
    fontSize: 44,
    fontWeight: '700',
    minWidth: 64,
    textAlign: 'center',
  },
  colon: {
    fontSize: 38,
    fontWeight: '700',
  },
  periodColumn: {
    gap: 8,
    marginLeft: 8,
  },
  periodChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  periodChipText: {
    fontSize: 15,
    fontWeight: '700',
  },
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 12,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF9F0A',
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  optionChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  vibrateRow: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vibrateLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
