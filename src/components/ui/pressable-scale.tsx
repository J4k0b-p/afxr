/**
 * Bazowy element dotykowy: sprężyste zmniejszenie przy wciśnięciu + opcjonalna haptyka.
 * DESIGN.md §5.2 (press feedback) i §9.
 */

import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PressScale } from '@/constants/motion';
import { useMotion } from '@/hooks/use-motion';
import { haptics, type HapticEvent } from '@/lib/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Skala po wciśnięciu, domyślnie `PressScale.button` (0.96). */
  scaleTo?: number;
  /** Zdarzenie haptyczne odpalane na `onPressIn`. */
  haptic?: HapticEvent;
};

export function PressableScale({
  style,
  scaleTo = PressScale.button,
  haptic,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const motion = useMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, animatedStyle]}
      onPressIn={(e) => {
        if (!motion.reduced) scale.value = withSpring(scaleTo, motion.spring('snappy'));
        if (haptic) haptics[haptic]();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, motion.spring('bouncy'));
        onPressOut?.(e);
      }}
    />
  );
}
