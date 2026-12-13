/**
 * „Kropla” — uchwyt drawera widoczny w stanie zwiniętym (DESIGN.md §6, wariant A1).
 * Kształt: 3 pt paska przechodzące w miękkie wybrzuszenie 28×124 pt.
 * Strzałka obraca się o 180° (sprężyście) i po otwarciu wskazuje „zamknij”.
 */

import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { DrawerMotion } from '@/constants/motion';
import { Layout } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { haptics } from '@/lib/haptics';

import { useDrawer } from './drawer-provider';

const W = DrawerMotion.dropWidth;
const H = DrawerMotion.dropHeight;
/** Ścieżka w układzie 34×124: x 0–3 = pasek panelu, wybrzuszenie do x = 31. */
const DROP_PATH = 'M0 0 H3 C3 30 31 32 31 62 C31 92 3 94 3 124 H0 Z';
const CHEVRON_PATH = 'M8 4.5 L13.5 10 L8 15.5';
const ICON = 20;

export function DrawerDrop({ top }: { top: number }) {
  const c = useTheme();
  const { iconRotation, toggle, isOpen } = useDrawer();

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconRotation.value}deg` }],
  }));

  return (
    <View style={[styles.drop, { top }]} pointerEvents="box-none">
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Path d={DROP_PATH} fill={c.drawerBg} />
      </Svg>

      <Animated.View style={[styles.icon, iconStyle]} pointerEvents="none">
        <Svg width={ICON} height={ICON} viewBox="0 0 20 20">
          <Path
            d={CHEVRON_PATH}
            fill="none"
            stroke={c.drawerItemActiveText}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isOpen ? 'Zamknij menu' : 'Otwórz menu'}
        accessibilityState={{ expanded: isOpen }}
        onPressIn={haptics.tap}
        onPress={toggle}
        hitSlop={{ right: Layout.minTouch - W }}
        style={styles.hit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  drop: {
    position: 'absolute',
    width: W,
    height: H,
  },
  icon: {
    position: 'absolute',
    left: 6,
    top: (H - ICON) / 2,
    width: ICON,
    height: ICON,
  },
  hit: {
    position: 'absolute',
    left: 0,
    top: (H - 52) / 2,
    width: W,
    height: 52,
  },
});
