/**
 * Pasek postępu wypełniany płynnie od lewej do prawej.
 * Animuje `scaleX` (transformOrigin: left) — bez przeliczania layoutu w każdej klatce.
 */

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Entrance } from '@/constants/motion';
import { useMotion } from '@/hooks/use-motion';

type ProgressBarProps = {
  /** 0–1 */
  value: number;
  color: string;
  trackColor: string;
  delay?: number;
  height?: number;
};

export function ProgressBar({ value, color, trackColor, delay = 0, height = 4 }: ProgressBarProps) {
  const { reduced } = useMotion();
  const fill = useSharedValue(0);
  const target = Math.max(0, Math.min(value, 1));

  useEffect(() => {
    fill.value = reduced
      ? target
      : withDelay(
          delay,
          withTiming(target, { duration: Entrance.barDuration, easing: Easing.out(Easing.cubic) }),
        );
  }, [target, delay, reduced, fill]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: fill.value }],
  }));

  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: trackColor }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}>
      <Animated.View
        style={[styles.fill, { borderRadius: height / 2, backgroundColor: color }, fillStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
  },
  fill: {
    ...StyleSheet.absoluteFill,
    transformOrigin: 'left',
  },
});
