import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Alarm } from '@/types/alarm';
import { formatRepeatDays, to12HourParts } from '@/utils/alarm-utils';

interface AlarmCardProps {
  alarm: Alarm;
  onToggle: (id: string) => void;
  onEdit: (alarm: Alarm) => void;
  onDelete: (id: string) => void;
  onTestRing: (alarm: Alarm) => void;
}

export function AlarmCard({
  alarm,
  onToggle,
  onEdit,
  onDelete,
  onTestRing,
}: AlarmCardProps) {
  const theme = useTheme();
  const { time, period } = to12HourParts(alarm.hour, alarm.minute);
  const repeatText = formatRepeatDays(alarm.days);

  return (
    <Pressable
      onPress={() => onEdit(alarm)}
      testID={`alarm-card-${alarm.id}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={styles.topRow}>
        <View style={styles.timeContainer}>
          <Text
            style={[
              styles.timeText,
              {
                color: alarm.enabled ? theme.text : theme.textSecondary,
                fontFamily: Fonts.rounded,
              },
            ]}>
            {time}
          </Text>
          <Text
            style={[
              styles.periodText,
              {
                color: alarm.enabled ? '#FF9F0A' : theme.textSecondary,
              },
            ]}>
            {period}
          </Text>
        </View>

        <Switch
          value={alarm.enabled}
          onValueChange={() => onToggle(alarm.id)}
          accessibilityLabel={`Toggle ${alarm.label || 'Alarm'}`}
          trackColor={{ false: '#555860', true: '#30D158' }}
          thumbColor="#FFFFFF"
        />
      </View>

      <View style={styles.metaRow}>
        <Text
          numberOfLines={1}
          style={[
            styles.labelText,
            { color: alarm.enabled ? theme.text : theme.textSecondary },
          ]}>
          {alarm.label || 'Alarm'}
        </Text>
        <Text style={[styles.dot, { color: theme.textSecondary }]}>•</Text>
        <Text style={[styles.repeatText, { color: theme.textSecondary }]}>{repeatText}</Text>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
            <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
              {alarm.sound}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
            <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
              Snooze {alarm.snoozeMinutes}m
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => onTestRing(alarm)}
            hitSlop={8}
            accessibilityLabel={`Test ring ${alarm.label || 'Alarm'}`}
            style={({ pressed }) => [
              styles.actionButton,
              styles.testButton,
              pressed && styles.actionPressed,
            ]}>
            <Text style={styles.testButtonText}>Test Ring</Text>
          </Pressable>
          <Pressable
            onPress={() => onDelete(alarm.id)}
            hitSlop={8}
            accessibilityLabel={`Delete ${alarm.label || 'Alarm'}`}
            style={({ pressed }) => [
              styles.actionButton,
              styles.deleteButton,
              pressed && styles.actionPressed,
            ]}>
            <Text style={styles.deleteButtonText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  timeText: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
  },
  periodText: {
    fontSize: 18,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },
  dot: {
    fontSize: 14,
  },
  repeatText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  actionPressed: {
    opacity: 0.7,
  },
  testButton: {
    backgroundColor: 'rgba(255, 159, 10, 0.18)',
  },
  testButtonText: {
    color: '#FF9F0A',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 69, 58, 0.16)',
  },
  deleteButtonText: {
    color: '#FF453A',
    fontSize: 12,
    fontWeight: '700',
  },
});
