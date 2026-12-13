/**
 * Wejście elementu przy montowaniu: fade + wjazd od dołu sprężyną (opcjonalnie scale).
 * Żeby animacja zagrała ponownie (np. po zmianie auta), zmień `key` rodzica.
 * Reduce Motion: sam fade, bez ruchu.
 */

import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { Entrance, type SpringName } from '@/constants/motion';
import { useMotion } from '@/hooks/use-motion';

type AppearProps = {
  children: ReactNode;
  /** Opóźnienie startu (ms). */
  delay?: number;
  /** Przesunięcie startowe w pt (domyślnie `Entrance.offset`). */
  offset?: number;
  /** Skala startowa (1 = bez skalowania). */
  fromScale?: number;
  spring?: SpringName;
  style?: StyleProp<ViewStyle>;
};

export function Appear({
  children,
  delay = 0,
  offset = Entrance.offset,
  fromScale = 1,
  spring = 'bouncy',
  style,
}: AppearProps) {
  const motion = useMotion();
  const reduced = motion.reduced;
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(delay, withSpring(1, motion.spring(spring)));
    // Animacja tylko przy montowaniu — ponowne odtworzenie przez zmianę `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: interpolate(p, [0, 0.6], [0, 1], Extrapolation.CLAMP),
      transform: reduced
        ? []
        : [{ translateY: (1 - p) * offset }, { scale: fromScale + (1 - fromScale) * p }],
    };
  });

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
