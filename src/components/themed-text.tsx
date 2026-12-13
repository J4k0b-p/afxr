import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { type ThemeColor } from '@/constants/theme';
import { FontFamily, Typography, type TypographyVariant } from '@/constants/typography';
import { useTheme } from '@/hooks/use-theme';

/** Warianty szablonu Expo — mapowane na nową skalę, do usunięcia razem z ekranami szablonu. */
type LegacyVariant = 'default' | 'small' | 'smallBold' | 'subtitle' | 'linkPrimary' | 'code';

export type ThemedTextProps = TextProps & {
  /** Styl ze skali typograficznej (DESIGN.md §4). Domyślnie `body`. */
  type?: TypographyVariant | LegacyVariant;
  /** Token koloru. Domyślnie zależny od wariantu (np. `label` → `textTertiary`). */
  themeColor?: ThemeColor;
};

const LEGACY: Record<LegacyVariant, TypographyVariant> = {
  default: 'body',
  small: 'callout',
  smallBold: 'subhead',
  subtitle: 'title',
  linkPrimary: 'link',
  code: 'label',
};

const DEFAULT_COLOR: Partial<Record<TypographyVariant, ThemeColor>> = {
  callout: 'textSecondary',
  caption: 'textSecondary',
  label: 'textTertiary',
  link: 'accentText',
};

export function ThemedText({
  style,
  type = 'body',
  themeColor,
  maxFontSizeMultiplier,
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();
  const variant: TypographyVariant = type in LEGACY ? LEGACY[type as LegacyVariant] : (type as TypographyVariant);
  const color = theme[themeColor ?? DEFAULT_COLOR[variant] ?? 'text'];

  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? Typography[variant].maxScale}
      style={[styles[variant], { color }, style]}
      {...rest}
    />
  );
}

/** Style tworzone raz, z tokenów — bez `maxScale`, który nie jest właściwością stylu. */
const styles = StyleSheet.create(
  Object.fromEntries(
    Object.entries(Typography).map(([key, { maxScale: _maxScale, ...textStyle }]) => [
      key,
      textStyle as TextStyle,
    ]),
  ) as Record<TypographyVariant, TextStyle>,
);

/** Do użycia poza `ThemedText` (np. TextInput, etykiety NativeTabs). */
export { FontFamily };
