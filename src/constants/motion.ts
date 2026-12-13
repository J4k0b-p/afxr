/**
 * afxr — tokeny ruchu (Reanimated 4).
 * Źródło prawdy: DESIGN.md §5–§6. Komponenty NIE definiują własnych springów.
 *
 * Springi opisujemy przez `duration` (czas percepcyjny, ms) + `dampingRatio`
 * (<1 = bounce, 1 = bez przestrzału). Rzeczywisty czas ≈ 1.5 × duration.
 * Po puszczeniu gestu dokładaj prędkość: `withSpring(to, { ...Spring.bouncy, velocity })`.
 */

import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

export const Spring = {
  /** Szybki, ledwo wyczuwalny overshoot — press/release, toggle, chipy. */
  snappy: { duration: 300, dampingRatio: 0.85 },
  /** Wyraźna sprężystość — otwarcie drawera, wejście kart, sheet/modal in. */
  bouncy: { duration: 480, dampingRatio: 0.68 },
  /** 1–2 odbicia — wyłącznie momenty sukcesu (checkmark, ukończenie). */
  playful: { duration: 600, dampingRatio: 0.55 },
  /** Bez bounce, zdecydowany — zamknięcie drawera, dismiss, wyjście. */
  settle: { duration: 380, dampingRatio: 1 },
} as const satisfies Record<string, WithSpringConfig>;

export type SpringName = keyof typeof Spring;

export const Timing = {
  /** Opacity, kolory, cross-fade. Też fallback dla Reduce Motion. */
  fade: { duration: 180, easing: Easing.out(Easing.quad) },
  /** Shimmer skeletonu (jedna faza pętli). */
  shimmer: { duration: 1200, easing: Easing.inOut(Easing.ease) },
} as const satisfies Record<string, WithTimingConfig>;

/** Skala elementu wciśniętego. */
export const PressScale = {
  button: 0.96,
  card: 0.98,
  icon: 0.9,
} as const;

/** Opóźnienia kaskadowe (ms). */
export const Stagger = {
  list: 30,
  listMaxItems: 8,
  drawerItems: 25,
} as const;

/** Specyfikacja drawera — DESIGN.md §6.2. Używana przez `src/components/drawer/*`. */
export const DrawerMotion = {
  maxWidth: 340,
  widthRatio: 0.78,
  /** Przesunięcie treści względem szerokości panelu. */
  contentShiftRatio: 0.86,
  contentScale: 0.92,
  contentRadius: 32,
  scrimOpacity: 0.25,
  edgeHitWidth: 24,
  /** Prędkość (pt/s), powyżej której decyduje kierunek rzutu, a nie pozycja. */
  flingVelocity: 500,
  /** Próg progresu dla otwarcia po puszczeniu. */
  openThreshold: 0.5,
  /** Histereza haptyki progu. */
  thresholdHysteresis: 0.05,
  /** Opór przeciągania poza stan otwarty. */
  overdragResistance: 0.15,
  overdragMax: 24,
  activeOffsetX: [-10, 10] as [number, number],
  failOffsetY: [-12, 12] as [number, number],
  /**
   * Springi drawera są wolniejsze od globalnych presetów (~25%): panel to duży obiekt,
   * a ruch ma być czytelny. Charakter bez zmian — otwarcie z bounce, zamknięcie bez.
   */
  openSpring: { duration: 600, dampingRatio: 0.72 } satisfies WithSpringConfig,
  closeSpring: { duration: 460, dampingRatio: 1 } satisfies WithSpringConfig,
  /** Widoczny pasek panelu w stanie zwiniętym (pt). */
  edgeVisible: 3,
  /** Kropla: szerokość (z paskiem) i wysokość (pt), środek na 1/4 wysokości ekranu. */
  dropWidth: 34,
  dropHeight: 124,
  dropAnchor: 0.25,
  /** Strzałka w kropli: obrót 0→180° (sprężyście), start 80 ms po panelu. */
  iconSpring: { duration: 720, dampingRatio: 0.6 } satisfies WithSpringConfig,
  iconDelay: 80,
  /** Kaskada pozycji menu sterowana progresem: start i odstęp (w jednostkach progresu). */
  itemsStart: 0.15,
  itemsStep: 0.05,
  itemsSpan: 0.55,
} as const;

/**
 * Wejście treści ekranu (DESIGN.md §11): elementy wjeżdżają od dołu ze sprężyną,
 * paski postępu wypełniają się od lewej po pojawieniu się wiersza.
 */
export const Entrance = {
  /** Przesunięcie startowe (pt). */
  offset: 16,
  /** Startowa skala zdjęcia auta. */
  heroScale: 0.94,
  /** Opóźnienia bloków ekranu (ms). */
  heroDelay: 0,
  titleDelay: 70,
  sectionDelay: 140,
  /** Odstęp między wierszami listy (ms). */
  rowStep: 60,
  /** Pasek startuje po wierszu + ten czas (ms). */
  barDelay: 220,
  barStep: 80,
  barDuration: 900,
} as const;

/** Widget prognozy kondycji w drawerze (DESIGN.md §12). */
export const ChartMotion = {
  /** Start rysowania linii po decyzji o otwarciu drawera (ms). */
  lineDelay: 260,
  lineDuration: 1000,
  /** Znaczniki terminów: start po linii + odstęp (ms). */
  markerDelay: 700,
  markerStep: 140,
} as const;
