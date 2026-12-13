import { useReducedMotion, type WithSpringConfig } from 'react-native-reanimated';

import { Spring, type SpringName, Timing } from '@/constants/motion';

/**
 * Presety ruchu z uwzględnieniem „Ogranicz ruch” (Reduce Motion).
 *
 * - `spring(name)` — config dla `withSpring`. Przy Reduce Motion: bez bounce i krótko.
 * - `reduced` — gdy true, komponenty powinny pomijać translacje/scale i robić sam fade.
 *
 * @example
 * const motion = useMotion();
 * x.value = withSpring(to, { ...motion.spring('bouncy'), velocity });
 */
export function useMotion() {
  const reduced = useReducedMotion();

  const spring = (name: SpringName): WithSpringConfig =>
    reduced ? { duration: Timing.fade.duration, dampingRatio: 1 } : Spring[name];

  return {
    reduced,
    spring,
    fade: Timing.fade,
  };
}
