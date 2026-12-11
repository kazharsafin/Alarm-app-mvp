import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';

import { Fonts } from '@/constants/theme';
import { useAlarms } from '@/context/alarm-context';
import type { AlarmSound } from '@/types/alarm';

const SOUND_FREQUENCIES: Record<AlarmSound, number[]> = {
  Radar: [880, 880, 1175],
  Beacon: [660, 880],
  Chime: [523, 659, 784],
  Gentle: [440, 554],
};

function playWebBeep(sound: AlarmSound) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = SOUND_FREQUENCIES[sound];
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = sound === 'Gentle' || sound === 'Chime' ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + index * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + index * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + index * 0.22);
      osc.stop(ctx.currentTime + index * 0.22 + 0.21);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore autoplay errors when audio context is blocked
  }
}

export function RingingOverlay() {
  const { activeRing, dismissRing, snoozeRing } = useAlarms();
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!activeRing) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    if (Platform.OS !== 'web' && activeRing.vibrate) {
      Vibration.vibrate([0, 500, 400], true);
    }

    playWebBeep(activeRing.sound);
    const beepTimer = setInterval(() => {
      playWebBeep(activeRing.sound);
    }, 1600);

    return () => {
      animation.stop();
      clearInterval(beepTimer);
      if (Platform.OS !== 'web') {
        Vibration.cancel();
      }
    };
  }, [activeRing, pulse]);

  if (!activeRing) return null;

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen">
      <View style={styles.container} testID="ringing-overlay">
        <View style={styles.topBadge}>
          <Text style={styles.topBadgeText}>
            {activeRing.isTimer ? 'TIMER COMPLETE' : `ALARM • ${activeRing.sound.toUpperCase()}`}
          </Text>
        </View>

        <View style={styles.center}>
          <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulse }] }]}>
            <View style={styles.innerCircle}>
              <Text style={[styles.timeText, { fontFamily: Fonts.rounded }]}>
                {activeRing.timeText}
              </Text>
            </View>
          </Animated.View>

          <Text style={styles.labelText}>{activeRing.label}</Text>
          <Text style={styles.subText}>Tap Dismiss to stop or Snooze to remind later</Text>
        </View>

        <View style={styles.actions}>
          {!activeRing.isTimer && (
            <Pressable
              onPress={snoozeRing}
              testID="snooze-button"
              style={({ pressed }) => [
                styles.button,
                styles.snoozeButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.snoozeButtonText}>
                Snooze ({activeRing.snoozeMinutes} min)
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={dismissRing}
            testID="dismiss-button"
            style={({ pressed }) => [
              styles.button,
              styles.dismissButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.dismissButtonText}>Dismiss</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E12',
    paddingHorizontal: 28,
    paddingVertical: 64,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 159, 10, 0.18)',
  },
  topBadgeText: {
    color: '#FF9F0A',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  center: {
    alignItems: 'center',
    gap: 24,
  },
  pulseRing: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 159, 10, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 204,
    height: 204,
    borderRadius: 102,
    backgroundColor: '#1A1C23',
    borderWidth: 3,
    borderColor: '#FF9F0A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
  },
  labelText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  subText: {
    color: '#9BA1A6',
    fontSize: 14,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 380,
    gap: 14,
  },
  button: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  snoozeButton: {
    backgroundColor: '#FF9F0A',
  },
  snoozeButtonText: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '800',
  },
  dismissButton: {
    backgroundColor: '#262932',
    borderWidth: 1,
    borderColor: '#3A3E4B',
  },
  dismissButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
