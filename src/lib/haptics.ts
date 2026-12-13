/**
 * afxr — jedyny punkt wywołań haptyki. Mapa zdarzeń: DESIGN.md §7.
 *
 * Komponenty wołają zdarzenia semantyczne (`haptics.open()`), nigdy `expo-haptics` wprost.
 * Z workletu (Reanimated/RNGH): `scheduleOnRN(haptics.threshold)`.
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Minimalny odstęp między dwoma impulsami (ms) — chroni przed „terkotaniem”. */
const THROTTLE_MS = 80;

let enabled = true;
let lastFiredAt = 0;

/** Globalny wyłącznik (ustawienia aplikacji). Persystencja: warstwa ustawień. */
export function setHapticsEnabled(value: boolean) {
  enabled = value;
}

export function isHapticsEnabled() {
  return enabled;
}

type Fire = () => Promise<void>;

/**
 * Na Androidzie `performAndroidHapticsAsync` korzysta z systemowych wzorców
 * (HapticFeedbackConstants) — są wyraźniejsze i nie wymagają uprawnienia VIBRATE.
 * `ios` to wariant domyślny (iOS + fallback).
 */
function emit(ios: Fire, android?: Haptics.AndroidHaptics) {
  if (!enabled || Platform.OS === 'web') return;

  const now = Date.now();
  if (now - lastFiredAt < THROTTLE_MS) return;
  lastFiredAt = now;

  const run: Fire =
    Platform.OS === 'android' && android ? () => Haptics.performAndroidHapticsAsync(android) : ios;

  // Haptyka nigdy nie może wywrócić UI (np. brak silnika wibracji w emulatorze).
  run().catch(() => {});
}

const { ImpactFeedbackStyle: Impact, NotificationFeedbackType: Notify, AndroidHaptics: A } =
  Haptics;

export const haptics = {
  /** Przycisk główny — na `onPressIn`. */
  tap: () => emit(() => Haptics.impactAsync(Impact.Light), A.Virtual_Key),
  /** Toggle, segmented control, zmiana zakładki, picker. */
  select: () => emit(() => Haptics.selectionAsync(), A.Segment_Tick),
  /** Drawer/sheet/modal OSIĄGNĄŁ stan otwarty. */
  open: () => emit(() => Haptics.impactAsync(Impact.Soft), A.Gesture_End),
  /** Drawer/sheet zamknięty gestem. */
  close: () => emit(() => Haptics.impactAsync(Impact.Light), A.Gesture_End),
  /** Przekroczenie progu w trakcie gestu (z histerezą po stronie wywołującego). */
  threshold: () => emit(() => Haptics.selectionAsync(), A.Segment_Frequent_Tick),
  /** Sheet zatrzasnął się na snap poincie. */
  snap: () => emit(() => Haptics.impactAsync(Impact.Rigid), A.Segment_Tick),
  /** Aktywacja long-press / menu kontekstowe. */
  longPress: () => emit(() => Haptics.impactAsync(Impact.Medium), A.Long_Press),
  /** Zapis, ukończenie. */
  success: () => emit(() => Haptics.notificationAsync(Notify.Success), A.Confirm),
  /** Akcja destrukcyjna przed potwierdzeniem. */
  warning: () => emit(() => Haptics.notificationAsync(Notify.Warning)),
  /** Błąd walidacji/operacji. */
  error: () => emit(() => Haptics.notificationAsync(Notify.Error), A.Reject),
} as const;

export type HapticEvent = keyof typeof haptics;
