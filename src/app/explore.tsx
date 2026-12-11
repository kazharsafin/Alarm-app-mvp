import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAlarms } from '@/context/alarm-context';
import { useTheme } from '@/hooks/use-theme';
import { pad2 } from '@/utils/alarm-utils';

const PRESETS = [
  { label: '5 sec', seconds: 5 },
  { label: '10 sec', seconds: 10 },
  { label: '30 sec', seconds: 30 },
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
];

export default function QuickTimerScreen() {
  const theme = useTheme();
  const { triggerTimerRing } = useAlarms();

  const [selectedSeconds, setSelectedSeconds] = useState(10);
  const [remainingSeconds, setRemainingSeconds] = useState(10);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          triggerTimerRing(`Quick Timer (${selectedSeconds}s)`);
          return selectedSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, selectedSeconds, triggerTimerRing]);

  const handleSelectPreset = (seconds: number) => {
    setRunning(false);
    setSelectedSeconds(seconds);
    setRemainingSeconds(seconds);
  };

  const handleToggleStart = () => {
    if (remainingSeconds <= 0) {
      setRemainingSeconds(selectedSeconds);
    }
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    setRemainingSeconds(selectedSeconds);
  };

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const progress = selectedSeconds > 0 ? remainingSeconds / selectedSeconds : 0;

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
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Quick Timer</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Start a short countdown to test the full-screen alarm ring
            </Text>
          </View>

          <View style={[styles.timerCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.countdown, { color: theme.text, fontFamily: Fonts.rounded }]}>
              {pad2(minutes)}:{pad2(seconds)}
            </Text>

            <View style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}>
              <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
            </View>

            <View style={styles.controlsRow}>
              <Pressable
                onPress={handleToggleStart}
                testID="timer-toggle-button"
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: running ? '#FF453A' : '#30D158' },
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.primaryBtnText}>{running ? 'Pause' : 'Start Timer'}</Text>
              </Pressable>

              <Pressable
                onPress={handleReset}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { backgroundColor: theme.backgroundSelected },
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.secondaryBtnText, { color: theme.text }]}>Reset</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              QUICK PRESETS
            </Text>
            <View style={styles.presetsGrid}>
              {PRESETS.map((preset) => {
                const active = selectedSeconds === preset.seconds;
                return (
                  <Pressable
                    key={preset.seconds}
                    onPress={() => handleSelectPreset(preset.seconds)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: active ? '#FF9F0A' : theme.backgroundElement,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.presetChipText,
                        { color: active ? '#000000' : theme.text },
                      ]}>
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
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
    gap: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  timerCard: {
    borderRadius: 24,
    padding: Spacing.four,
    alignItems: 'center',
    gap: 20,
  },
  countdown: {
    fontSize: 64,
    fontWeight: '800',
    letterSpacing: -2,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF9F0A',
    borderRadius: 999,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryBtn: {
    paddingHorizontal: 22,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  presetChipText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
