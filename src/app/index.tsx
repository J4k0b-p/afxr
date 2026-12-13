/**
 * Ekran główny „Twój garaż”: tytuł + powiadomienia, auto użytkownika,
 * sekcja „Następne wymiany”. Dane z GarageProvider (JSON → repozytorium).
 * Zmiana auta (przycisk [TEST] w drawerze) zmienia `key`, więc animacje wejścia grają od nowa.
 */

import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { CarHero } from '@/components/garage/car-hero';
import { useGarage } from '@/components/garage/garage-provider';
import { MaintenanceCard } from '@/components/garage/maintenance-card';
import { ThemedText } from '@/components/themed-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { PressScale } from '@/constants/motion';
import { Layout, Radius, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { car } = useGarage();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Space.sm, paddingBottom: insets.bottom + Space.x3 },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <ThemedText type="title" accessibilityRole="header">
          Twój garaż
        </ThemedText>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Powiadomienia"
          haptic="tap"
          scaleTo={PressScale.icon}
          hitSlop={Layout.hitSlop}
          style={[styles.iconButton, { backgroundColor: c.surface, borderColor: c.border }]}>
          <BellIcon color={c.text} />
        </PressableScale>
      </View>

      {car && (
        <View key={car.id} style={styles.body}>
          <CarHero car={car} />
          <MaintenanceCard car={car} />
        </View>
      )}
    </ScrollView>
  );
}

function BellIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8 M10 20a2 2 0 0 0 4 0"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingLeft: Layout.drawerInset,
    paddingRight: Layout.screenPadding,
    gap: Space.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Layout.minTouch,
  },
  iconButton: {
    width: Layout.minTouch,
    height: Layout.minTouch,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: Space.xxl,
  },
});
