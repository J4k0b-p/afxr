/**
 * Stan drawera: jedna wartość `progress` (0 = zwinięty, 1 = otwarty) napędza wszystko
 * na UI thread. Specyfikacja: DESIGN.md §6, parametry: `DrawerMotion` w motion.ts.
 */

import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { BackHandler, useWindowDimensions } from 'react-native';
import {
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  type SharedValue,
  type WithSpringConfig,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DrawerMotion, Timing } from '@/constants/motion';
import { haptics } from '@/lib/haptics';

type DrawerTarget = 0 | 1;

type DrawerContextValue = {
  /** 0 → 1, może chwilowo przekroczyć 1 (bounce / overdrag). */
  progress: SharedValue<number>;
  /** Obrót strzałki w kropli (0° → 180°). */
  iconRotation: SharedValue<number>;
  /** Szerokość panelu (pt). */
  width: number;
  /** Intencja: true od momentu decyzji o otwarciu (dla a11y i przycisku wstecz). */
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  /** Worklet: animuje do stanu docelowego z prędkością gestu (w jednostkach progresu/s). */
  animateTo: (target: DrawerTarget, velocity?: number) => void;
  /** Wywoływane z workletu gestu po decyzji o stanie. */
  setIsOpen: (value: boolean) => void;
  /** Wyłączenie gestu (np. na ekranach z poziomymi karuzelami). */
  gestureEnabled: boolean;
  setGestureEnabled: (value: boolean) => void;
};

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: ReactNode }) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(screenWidth * DrawerMotion.widthRatio, DrawerMotion.maxWidth);

  const progress = useSharedValue(0);
  const iconRotation = useSharedValue(0);
  const [isOpen, setIsOpen] = useState(false);
  const [gestureEnabled, setGestureEnabled] = useState(true);

  // Reduce Motion: bez bounce i krótko — także dla strzałki.
  const reduced = useReducedMotion();
  const flat: WithSpringConfig = { duration: Timing.fade.duration, dampingRatio: 1 };
  const openSpring = reduced ? flat : DrawerMotion.openSpring;
  const closeSpring = reduced ? flat : DrawerMotion.closeSpring;
  const iconSpring = reduced ? flat : DrawerMotion.iconSpring;
  const iconDelay = reduced ? 0 : DrawerMotion.iconDelay;

  // Haptyka w momencie zatrzaśnięcia, nie startu — „klik” zgrywa się z ruchem.
  const onSettled = (target: DrawerTarget) => {
    if (target === 1) haptics.open();
    else haptics.close();
  };

  const animateTo = (target: DrawerTarget, velocity = 0) => {
    'worklet';
    const opening = target === 1;
    progress.value = withSpring(
      target,
      { ...(opening ? openSpring : closeSpring), velocity },
      (finished) => {
        'worklet';
        if (finished) scheduleOnRN(onSettled, target);
      },
    );
    iconRotation.value = opening
      ? withDelay(iconDelay, withSpring(180, iconSpring))
      : withSpring(0, closeSpring);
  };

  const open = () => {
    setIsOpen(true);
    animateTo(1);
  };
  const close = () => {
    setIsOpen(false);
    animateTo(0);
  };
  const toggle = () => (isOpen ? close() : open());

  // Android: przycisk wstecz najpierw zamyka drawer.
  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setIsOpen(false);
      animateTo(0);
      return true;
    });
    return () => sub.remove();
  });

  return (
    <DrawerContext
      value={{
        progress,
        iconRotation,
        width,
        isOpen,
        open,
        close,
        toggle,
        animateTo,
        setIsOpen,
        gestureEnabled,
        setGestureEnabled,
      }}>
      {children}
    </DrawerContext>
  );
}

/** `const { open, close, toggle, isOpen, progress } = useDrawer();` */
export function useDrawer() {
  const ctx = use(DrawerContext);
  if (!ctx) throw new Error('useDrawer() musi być użyte wewnątrz <DrawerProvider>.');
  return ctx;
}
