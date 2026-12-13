/**
 * afxr — typografia (wariant B: Space Grotesk + Inter).
 * Źródło prawdy: DESIGN.md §4.
 *
 * Ważne (Android): przy fontach własnych `fontWeight` NIE wybiera pliku z wagą.
 * Każda waga to osobna rodzina (`fontFamily`), dlatego style poniżej zawsze ustawiają
 * konkretną rodzinę, a nie `fontWeight`.
 */

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import type { TextStyle } from 'react-native';

/** Nazwy rodzin — klucze mapy przekazywanej do `useFonts`. */
export const FontFamily = {
  displayMedium: 'SpaceGrotesk-Medium',
  displaySemiBold: 'SpaceGrotesk-SemiBold',
  displayBold: 'SpaceGrotesk-Bold',
  bodyRegular: 'Inter-Regular',
  bodyMedium: 'Inter-Medium',
  bodySemiBold: 'Inter-SemiBold',
} as const;

/**
 * Pliki fontów. Importy per waga (subpath) — do bundla trafiają tylko te 6 plików,
 * a nie cała rodzina.
 */
export const FontAssets = {
  [FontFamily.displayMedium]: SpaceGrotesk_500Medium,
  [FontFamily.displaySemiBold]: SpaceGrotesk_600SemiBold,
  [FontFamily.displayBold]: SpaceGrotesk_700Bold,
  [FontFamily.bodyRegular]: Inter_400Regular,
  [FontFamily.bodyMedium]: Inter_500Medium,
  [FontFamily.bodySemiBold]: Inter_600SemiBold,
} as const;

type TypeStyle = Pick<
  TextStyle,
  'fontFamily' | 'fontSize' | 'lineHeight' | 'letterSpacing' | 'textTransform' | 'fontVariant'
> & {
  /** Limit skalowania Dynamic Type dla danego stylu. */
  maxScale: number;
};

/**
 * Skala typograficzna. letterSpacing w pt (RN nie zna `em`): wartość = rozmiar × tracking.
 * Space Grotesk → nagłówki, liczby, etykiety. Inter → cały tekst ciągły i UI.
 */
export const Typography = {
  /** Powitanie / hero ekranu. 40/42, SG 600, −0.035em */
  display: {
    fontFamily: FontFamily.displaySemiBold,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -1.4,
    maxScale: 1.2,
  },
  /** Tytuł ekranu. 28/32, SG 600, −0.03em */
  title: {
    fontFamily: FontFamily.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.84,
    maxScale: 1.3,
  },
  /** Nagłówek sekcji / empty state. 22/28, SG 600, −0.025em */
  headline: {
    fontFamily: FontFamily.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.55,
    maxScale: 1.4,
  },
  /** Tytuł karty / wiersza listy. 17/22, Inter 600 */
  subhead: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
    maxScale: 1.6,
  },
  /** Tekst ciągły. 17/24, Inter 400 */
  body: {
    fontFamily: FontFamily.bodyRegular,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: -0.2,
    maxScale: 1.8,
  },
  /** Tekst pomocniczy, opisy. 15/22, Inter 400 */
  callout: {
    fontFamily: FontFamily.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: -0.1,
    maxScale: 1.8,
  },
  /** Podpisy pod liczbami, metadane. 13/18, Inter 500 */
  caption: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
    maxScale: 1.6,
  },
  /** Etykieta sekcji / overline (WERSALIKI). 12/16, SG 500, +0.08em */
  label: {
    fontFamily: FontFamily.displayMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.96,
    textTransform: 'uppercase',
    maxScale: 1.4,
  },
  /** Liczby w statystykach. 26/30, SG 500, cyfry tabelaryczne */
  numeric: {
    fontFamily: FontFamily.displayMedium,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    maxScale: 1.3,
  },
  /** Etykieta przycisku. 16/20, SG 600 */
  button: {
    fontFamily: FontFamily.displaySemiBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    maxScale: 1.4,
  },
  /** Link tekstowy. 15/20, Inter 500 */
  link: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.1,
    maxScale: 1.6,
  },
} as const satisfies Record<string, TypeStyle>;

export type TypographyVariant = keyof typeof Typography;
