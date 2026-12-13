/**
 * Kolory aktywnego motywu (light/dark wg ustawień systemu).
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors, Elevation, type ColorSchemeName } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useColorSchemeName(): ColorSchemeName {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

/** Tokeny kolorów aktywnego motywu: `const c = useTheme(); c.accent`. */
export function useTheme() {
  return Colors[useColorSchemeName()];
}

/** Cienie (`boxShadow`) dopasowane do motywu: `style={{ boxShadow: elevation.md }}`. */
export function useElevation() {
  return Elevation[useColorSchemeName()];
}
