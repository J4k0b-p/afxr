/**
 * afxr — tokeny kolorów, odstępów, promieni i cieni.
 * Źródło prawdy: DESIGN.md §2–§3. Nie hardkoduj kolorów w komponentach — używaj `useTheme()`.
 */

import '@/global.css';

import { Platform } from 'react-native';

/* -------------------------------------------------------------------------- */
/*  Palety bazowe (surowe skale). W komponentach używaj tokenów semantycznych. */
/* -------------------------------------------------------------------------- */

export const Palette = {
  white: '#FFFFFF',
  neutral: {
    50: '#F0F4F8', // primary · Mist
    100: '#E3E9F0',
    200: '#CDD6E1',
    300: '#AAB7C6',
    400: '#8494A8',
    500: '#5B6C82',
    600: '#4A596C',
    700: '#354253',
    800: '#253141',
    900: '#1A2432', // secondary · Ink
    950: '#0E141C',
  },
  accent: {
    50: '#FFF4EC',
    100: '#FFE4D1',
    200: '#FDC6A0',
    300: '#FAA46B',
    400: '#F5843B',
    500: '#F16813', // accent · Ember
    600: '#D4540A',
    700: '#AF4209',
    800: '#8A350D',
    900: '#6F2D0F',
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  Tokeny semantyczne                                                         */
/* -------------------------------------------------------------------------- */

const lightTokens = {
  // Powierzchnie
  bg: Palette.neutral[50],
  surface: Palette.white,
  surfaceMuted: Palette.neutral[100],
  border: '#D5DDE7',
  borderStrong: Palette.neutral[200],
  scrim: 'rgba(14, 20, 28, 0.40)',

  // Tekst
  text: Palette.neutral[900],
  textSecondary: Palette.neutral[600],
  textTertiary: Palette.neutral[500],
  textInverse: Palette.neutral[50],

  // Akcent
  accent: Palette.accent[500],
  accentPressed: Palette.accent[600],
  accentSoft: '#FFE9D9',
  accentText: Palette.accent[700], // tekst/linki w kolorze akcentu na jasnym tle (5.3:1)
  onAccent: Palette.neutral[900], // tekst NA akcencie (5.0:1) — nigdy biały (3.1:1)

  // Semantyczne: `x` = ikony/wypełnienia, `xSoft` = tło chipa, `xText` = tekst na `xSoft`
  success: '#178A5C',
  successSoft: '#E3F4EC',
  successText: '#12704A',
  warning: '#D99A00',
  warningSoft: '#FBF1D9',
  warningText: '#8A6407',
  danger: '#D93036',
  dangerSoft: '#FCE4E5',
  dangerText: '#C02A30',
  info: '#2F6FB0',
  infoSoft: '#E2ECF7',
  infoText: '#285F98',

  // Drawer (panel boczny w kolorze Ink)
  drawerBg: Palette.neutral[900],
  drawerText: Palette.neutral[50],
  drawerTextSecondary: Palette.neutral[300],
  drawerTextTertiary: '#93A2B5',
  drawerItemActiveBg: 'rgba(241, 104, 19, 0.16)',
  drawerItemActiveText: Palette.accent[400],
  drawerSurface: 'rgba(240, 244, 248, 0.06)',
  drawerBorder: 'rgba(240, 244, 248, 0.08)',
  drawerGridLine: 'rgba(240, 244, 248, 0.10)',
  // Stany kondycji na tle Ink — warianty jasne (jak w palecie dark), w obu motywach.
  drawerGood: '#3CC48A',
  drawerAttention: '#F2C14E',
  drawerUrgent: '#FF6B6E',

  /** @deprecated aliasy szablonu Expo — usunąć razem z ekranami szablonu */
  background: Palette.neutral[50],
  /** @deprecated */
  backgroundElement: Palette.white,
  /** @deprecated */
  backgroundSelected: Palette.neutral[100],
};

/** Kształt motywu — dark musi mieć dokładnie te same klucze co light. */
export type ThemeColors = Record<keyof typeof lightTokens, string>;

const light: ThemeColors = lightTokens;

const dark: ThemeColors = {
  bg: Palette.neutral[950],
  surface: Palette.neutral[900],
  surfaceMuted: '#243042',
  border: '#2E3B4E',
  borderStrong: Palette.neutral[700],
  scrim: 'rgba(0, 0, 0, 0.55)',

  text: Palette.neutral[50],
  textSecondary: Palette.neutral[300],
  textTertiary: '#93A2B5', // jaśniej niż neutral-400, by przejść 4.5:1 także na surfaceMuted
  textInverse: Palette.neutral[900],

  accent: Palette.accent[500],
  accentPressed: Palette.accent[400],
  accentSoft: '#3A2418',
  accentText: Palette.accent[400],
  onAccent: Palette.neutral[900],

  success: '#3CC48A',
  successSoft: '#12301F',
  successText: '#3CC48A',
  warning: '#F2C14E',
  warningSoft: '#33280B',
  warningText: '#F2C14E',
  danger: '#FF6B6E',
  dangerSoft: '#3A1A1C',
  dangerText: '#FF8A8C',
  info: '#6AA8E8',
  infoSoft: '#142A40',
  infoText: '#6AA8E8',

  // Drawer (panel boczny w kolorze Ink)
  drawerBg: '#243042', // Ink znika na tle #0E141C — w dark o ton jaśniej
  drawerText: Palette.neutral[50],
  drawerTextSecondary: Palette.neutral[300],
  drawerTextTertiary: '#93A2B5',
  drawerItemActiveBg: 'rgba(241, 104, 19, 0.16)',
  drawerItemActiveText: Palette.accent[400],
  drawerSurface: 'rgba(240, 244, 248, 0.06)',
  drawerBorder: 'rgba(240, 244, 248, 0.08)',
  drawerGridLine: 'rgba(240, 244, 248, 0.10)',
  // Stany kondycji na tle Ink — warianty jasne (jak w palecie dark), w obu motywach.
  drawerGood: '#3CC48A',
  drawerAttention: '#F2C14E',
  drawerUrgent: '#FF6B6E',

  background: Palette.neutral[950],
  backgroundElement: Palette.neutral[900],
  backgroundSelected: '#243042',
};

export const Colors = { light, dark } as const;

export type ThemeColor = keyof ThemeColors;
export type ColorSchemeName = keyof typeof Colors;

/* -------------------------------------------------------------------------- */
/*  Odstępy, promienie, layout                                                 */
/* -------------------------------------------------------------------------- */

/** Jedyne dozwolone wartości odstępów (pt). */
export const Space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  x3: 32,
  x4: 48,
  x5: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999,
} as const;

export const Layout = {
  /** Poziomy margines ekranu. */
  screenPadding: Space.xl,
  /** Minimalne pole dotyku (iOS HIG / Material). */
  minTouch: 44,
  /** Max szerokość treści na tablecie/web. */
  maxContentWidth: 640,
  /** Lewy margines treści na ekranach z drawerem — miejsce na kroplę (31 pt) + oddech. */
  drawerInset: Space.x3 + Space.xs,
  /** Domyślny hitSlop dla małych ikon. */
  hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
} as const;

/* -------------------------------------------------------------------------- */
/*  Cienie (RN `boxShadow`). W dark mode cienie są prawie niewidoczne —       */
/*  separację daje `border`, dlatego wartości dark są słabsze.                 */
/* -------------------------------------------------------------------------- */

export const Elevation = {
  light: {
    none: undefined,
    sm: '0px 1px 2px rgba(26, 36, 50, 0.06), 0px 2px 8px rgba(26, 36, 50, 0.04)',
    md: '0px 2px 4px rgba(26, 36, 50, 0.06), 0px 8px 24px rgba(26, 36, 50, 0.08)',
    lg: '0px 4px 8px rgba(26, 36, 50, 0.08), 0px 24px 48px rgba(26, 36, 50, 0.16)',
  },
  dark: {
    none: undefined,
    sm: '0px 1px 2px rgba(0, 0, 0, 0.30)',
    md: '0px 4px 16px rgba(0, 0, 0, 0.35)',
    lg: '0px 16px 40px rgba(0, 0, 0, 0.50)',
  },
} as const;

export type ElevationLevel = keyof typeof Elevation.light;

/* -------------------------------------------------------------------------- */
/*  Legacy — używane jeszcze przez ekrany szablonu Expo                        */
/* -------------------------------------------------------------------------- */

/** @deprecated używaj `Space`. Zostaje do czasu usunięcia ekranów szablonu. */
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** @deprecated systemowe kroje szablonu; aplikacja używa `Typography` z `@/constants/typography`. */
export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/** @deprecated szablon: wysokość natywnego tab bara. */
export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
/** @deprecated używaj `Layout.maxContentWidth`. */
export const MaxContentWidth = 800;
