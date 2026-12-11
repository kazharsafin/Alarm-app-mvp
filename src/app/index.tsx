import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AlarmCard } from '@/components/alarm-card';
import { AlarmEditorModal } from '@/components/alarm-editor-modal';
import { BottomTabInset, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAlarms } from '@/context/alarm-context';
import { useTheme } from '@/hooks/use-theme';
import type { Alarm, AlarmInput } from '@/types/alarm';
import {
  formatCountdown,
  getNextUpcomingAlarm,
  pad2,
  to12HourParts,
} from '@/utils/alarm-utils';

export default function AlarmsScreen() {
  const theme = useTheme();
  const {
    alarms,
    now,
    snoozedUntil,
    addAlarm,
    updateAlarm,
    deleteAlarm,
    toggleAlarm,
    triggerAlarmNow,
  } = useAlarms();

  const [editorVisible, setEditorVisible] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);

  const liveClock = useMemo(() => {
    const { time, period } = to12HourParts(now.getHours(), now.getMinutes());
    return {
      time,
      seconds: pad2(now.getSeconds()),
      period,
      dateText: now.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    };
  }, [now]);

  const nextAlarm = useMemo(() => getNextUpcomingAlarm(alarms, now), [alarms, now]);

  const openAddModal = () => {
    setEditingAlarm(null);
    setEditorVisible(true);
  };

  const openEditModal = (alarm: Alarm) => {
    setEditingAlarm(alarm);
    setEditorVisible(true);
  };

  const handleSave = (input: AlarmInput) => {
    if (editingAlarm) {
      updateAlarm(editingAlarm.id, input);
    } else {
      addAlarm(input);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Platform.OS === 'web' ? 76 : Spacing.three,
            paddingBottom: BottomTabInset + 40,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>Alarms</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {liveClock.dateText}
              </Text>
            </View>

            <Pressable
              onPress={openAddModal}
              testID="add-alarm-button"
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
              <Text style={styles.addButtonText}>+ New Alarm</Text>
            </Pressable>
          </View>

          {/* Live Clock & Next Alarm Card */}
          <View style={[styles.clockCard, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.clockRow}>
              <Text style={[styles.clockTime, { color: theme.text, fontFamily: Fonts.rounded }]}>
                {liveClock.time}
              </Text>
              <View style={styles.clockSide}>
                <Text style={styles.clockPeriod}>{liveClock.period}</Text>
                <Text style={[styles.clockSeconds, { color: theme.textSecondary }]}>
                  :{liveClock.seconds}
                </Text>
              </View>
            </View>

            {snoozedUntil ? (
              <View style={styles.statusBanner}>
                <Text style={styles.statusBannerText}>
                  Snoozed: {snoozedUntil.label} — rings in{' '}
                  {formatCountdown(Math.max(0, snoozedUntil.triggerAt - now.getTime()))}
                </Text>
              </View>
            ) : nextAlarm ? (
              <View style={styles.statusBanner}>
                <Text style={styles.statusBannerText}>
                  Next alarm in {formatCountdown(nextAlarm.msUntil)} •{' '}
                  {nextAlarm.alarm.label || 'Alarm'}
                </Text>
              </View>
            ) : (
              <Text style={[styles.noAlarmText, { color: theme.textSecondary }]}>
                All alarms are turned off
              </Text>
            )}
          </View>

          {/* Alarm List */}
          <View style={styles.listHeader}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              YOUR ALARMS ({alarms.length})
            </Text>
            <Text style={[styles.hintText, { color: theme.textSecondary }]}>
              Tap any alarm to edit
            </Text>
          </View>

          {alarms.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No alarms yet</Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                Tap &ldquo;+ New Alarm&rdquo; to schedule your first alarm.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {alarms.map((alarm) => (
                <AlarmCard
                  key={alarm.id}
                  alarm={alarm}
                  onToggle={toggleAlarm}
                  onEdit={openEditModal}
                  onDelete={deleteAlarm}
                  onTestRing={triggerAlarmNow}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <AlarmEditorModal
        visible={editorVisible}
        editingAlarm={editingAlarm}
        onClose={() => setEditorVisible(false)}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#FF9F0A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  addButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.78,
  },
  clockCard: {
    borderRadius: 24,
    padding: Spacing.four,
    alignItems: 'center',
    gap: 12,
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  clockTime: {
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -2,
  },
  clockSide: {
    justifyContent: 'center',
    gap: 2,
  },
  clockPeriod: {
    color: '#FF9F0A',
    fontSize: 18,
    fontWeight: '800',
  },
  clockSeconds: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBanner: {
    backgroundColor: 'rgba(255, 159, 10, 0.16)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  statusBannerText: {
    color: '#FF9F0A',
    fontSize: 13,
    fontWeight: '700',
  },
  noAlarmText: {
    fontSize: 13,
    fontWeight: '500',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  hintText: {
    fontSize: 12,
    fontWeight: '500',
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 20,
    padding: Spacing.four,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
