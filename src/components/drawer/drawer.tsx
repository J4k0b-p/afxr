/**
 * Własny drawer „push & scale” z kroplą (DESIGN.md §6, wariant A1).
 *
 * Warstwy (od spodu): tło Ink → treść ekranu (przesuwana, skalowana, zaokrąglana) + scrim →
 * panel Ink z kroplą. W stanie zwiniętym z panelu widać tylko pasek 3 pt i kroplę.
 * Wszystko liczone z jednej wartości `progress` na UI thread.
 */

import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DrawerMotion } from '@/constants/motion';
import { Palette } from '@/constants/theme';
import { useElevation, useTheme } from '@/hooks/use-theme';
import { haptics } from '@/lib/haptics';

import { DrawerContent } from './drawer-content';
import { DrawerDrop } from './drawer-drop';
import { useDrawer } from './drawer-provider';

const clamp01 = (v: number) => {
  'worklet';
  return Math.min(Math.max(v, 0), 1);
};

/** Przeciąganie panelu (wspólne dla panelu i scrima). */
function useDrawerPan() {
  const { progress, iconRotation, width, animateTo, setIsOpen, gestureEnabled } = useDrawer();
  const startProgress = useSharedValue(0);
  const side = useSharedValue<0 | 1>(0);

  return usePanGesture({
    enabled: gestureEnabled,
    activeOffsetX: DrawerMotion.activeOffsetX,
    failOffsetY: DrawerMotion.failOffsetY,
    onActivate: () => {
      'worklet';
      startProgress.value = progress.value;
      side.value = progress.value > DrawerMotion.openThreshold ? 1 : 0;
    },
    onUpdate: (e) => {
      'worklet';
      let p = startProgress.value + e.translationX / width;
      // Opór (rubber-band) przy przeciąganiu poza stan otwarty.
      if (p > 1) {
        p = 1 + Math.min(DrawerMotion.overdragMax / width, (p - 1) * DrawerMotion.overdragResistance);
      }
      p = Math.max(p, 0);
      progress.value = p;
      iconRotation.value = clamp01(p) * 180;

      // Haptyka progu z histerezą — raz na przejście, w obie strony.
      const h = DrawerMotion.thresholdHysteresis;
      if (side.value === 0 && p > DrawerMotion.openThreshold + h) {
        side.value = 1;
        scheduleOnRN(haptics.threshold);
      } else if (side.value === 1 && p < DrawerMotion.openThreshold - h) {
        side.value = 0;
        scheduleOnRN(haptics.threshold);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const v = e.velocityX;
      const target: 0 | 1 =
        v > DrawerMotion.flingVelocity
          ? 1
          : v < -DrawerMotion.flingVelocity
            ? 0
            : progress.value > DrawerMotion.openThreshold
              ? 1
              : 0;
      scheduleOnRN(setIsOpen, target === 1);
      animateTo(target, v / width);
    },
  });
}

export function Drawer({ children }: { children: ReactNode }) {
  const c = useTheme();
  const elevation = useElevation();
  const { height: screenHeight } = useWindowDimensions();
  const { progress, width, isOpen, close } = useDrawer();

  const panelPan = useDrawerPan();
  const scrimPan = useDrawerPan();

  const closedX = -(width - DrawerMotion.edgeVisible);
  const dropTop = Math.round(screenHeight * DrawerMotion.dropAnchor - DrawerMotion.dropHeight / 2);

  const panelStyle = useAnimatedStyle(() => ({
    // Bez clampu: przy bounce panel lekko „przejeżdża” i wraca.
    transform: [{ translateX: closedX + progress.value * (width - DrawerMotion.edgeVisible) }],
  }));

  const contentStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      transform: [
        { translateX: p * width * DrawerMotion.contentShiftRatio },
        { scale: 1 - (1 - DrawerMotion.contentScale) * p },
      ],
      borderRadius: DrawerMotion.contentRadius * clamp01(p),
    };
  });

  const radiusStyle = useAnimatedStyle(() => ({
    borderRadius: DrawerMotion.contentRadius * clamp01(progress.value),
  }));

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: DrawerMotion.scrimOpacity * clamp01(progress.value),
    borderRadius: DrawerMotion.contentRadius * clamp01(progress.value),
  }));

  return (
    <View style={[styles.root, { backgroundColor: c.drawerBg }]}>
      {/* Otwarty panel (Ink) leży pod zegarem — jasny status bar tylko na ten czas. */}
      {isOpen && <StatusBar style="light" animated />}
      {/* Treść ekranu: zewnętrzny widok niesie cień, wewnętrzny przycina zaokrąglenie. */}
      <Animated.View style={[styles.fill, { boxShadow: elevation.lg }, contentStyle]}>
        <Animated.View
          style={[styles.fill, styles.clip, { backgroundColor: c.bg }, radiusStyle]}
          importantForAccessibility={isOpen ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={isOpen}>
          {children}
        </Animated.View>

        <GestureDetector gesture={scrimPan}>
          <Animated.View
            style={[styles.fill, { backgroundColor: Palette.neutral[950] }, scrimStyle]}
            pointerEvents={isOpen ? 'auto' : 'none'}>
            <Pressable
              style={styles.fill}
              accessibilityRole="button"
              accessibilityLabel="Zamknij menu"
              onPress={close}
            />
          </Animated.View>
        </GestureDetector>
      </Animated.View>

      {/* Panel + kolumna kropli. box-none: przezroczysta część nie blokuje treści. */}
      <GestureDetector gesture={panelPan}>
        <Animated.View
          style={[styles.panel, { width: width + DrawerMotion.dropWidth }, panelStyle]}
          pointerEvents="box-none">
          <View
            style={[styles.panelSurface, { width, backgroundColor: c.drawerBg }]}
            importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
            accessibilityElementsHidden={!isOpen}>
            <DrawerContent />
          </View>

          {/* Strefa „edge swipe” przy krawędzi ekranu — tylko gdy zwinięty. */}
          <View
            style={[styles.edge, { left: width }]}
            pointerEvents={isOpen ? 'none' : 'auto'}
          />

          <View style={[styles.dropColumn, { left: width - DrawerMotion.edgeVisible }]} pointerEvents="box-none">
            <DrawerDrop top={dropTop} />
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
  clip: {
    overflow: 'hidden',
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  panelSurface: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  edge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: DrawerMotion.edgeHitWidth - DrawerMotion.edgeVisible,
  },
  dropColumn: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: DrawerMotion.dropWidth,
  },
});
