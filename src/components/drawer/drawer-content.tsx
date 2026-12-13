/**
 * Zawartość panelu: logo, powitanie, menu (na razie tylko „Start”), widgety i karta profilu na dole.
 * Przewijana — na małych ekranach (iPhone SE) całość się mieści, a profil zostaje na dole.
 * Pozycje wjeżdżają kaskadowo — sterowane progresem, więc działa to też przy przeciąganiu.
 */

import { router, usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useGarage } from '@/components/garage/garage-provider';
import { ThemedText } from '@/components/themed-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { HealthForecastWidget } from '@/components/widgets/health-forecast-widget';
import { DrawerMotion, PressScale } from '@/constants/motion';
import { Layout, Radius, Space } from '@/constants/theme';
import { FontFamily } from '@/constants/typography';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { greetingParts, pickGreeting } from '@/lib/greetings';
import { haptics } from '@/lib/haptics';

import { useDrawer } from './drawer-provider';

type MenuItem = { label: string; href: '/'; icon: string };

const MENU: MenuItem[] = [{ label: 'Start', href: '/', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' }];

export function DrawerContent() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { close, isOpen } = useDrawer();
  const profile = useProfile();
  const garage = useGarage();

  // Nowe powitanie przy każdym otwarciu. Losujemy w chwili decyzji o otwarciu —
  // panel jest jeszcze poza ekranem, a tekst ukryty przez kaskadę, więc podmiana nie miga.
  const [greeting, setGreeting] = useState(() => pickGreeting(null));
  useEffect(() => {
    if (isOpen) setGreeting((prev) => pickGreeting(prev));
  }, [isOpen]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.root,
        { paddingTop: insets.top + Space.xxl, paddingBottom: insets.bottom + Space.xxl },
      ]}
      showsVerticalScrollIndicator={false}
      bounces={false}>
      <View style={styles.top}>
        <Stagger index={0}>
          <View style={styles.brandRow}>
            <Text style={[styles.brand, { color: c.drawerText }]}>
              afxr<Text style={{ color: c.accent }}>.</Text>
            </Text>
          </View>
        </Stagger>

        <Stagger index={1}>
          <ThemedText
            type="headline"
            style={{ color: c.drawerText }}
            accessibilityRole="header"
            numberOfLines={2}>
            {greetingParts(greeting, profile.firstName).map((part, i) => (
              <Text key={i} style={part.isName ? { color: c.drawerItemActiveText } : undefined}>
                {part.text}
              </Text>
            ))}
          </ThemedText>
        </Stagger>
      </View>

      <View style={styles.menu}>
        <Stagger index={2}>
          <ThemedText type="label" style={[styles.menuLabel, { color: c.drawerTextTertiary }]}>
            Menu
          </ThemedText>
        </Stagger>

        {MENU.map((item, i) => {
          const active = pathname === item.href;
          const color = active ? c.drawerItemActiveText : c.drawerTextSecondary;
          return (
            <Stagger key={item.href} index={i + 3}>
              <PressableScale
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                haptic="select"
                scaleTo={PressScale.card}
                onPress={() => {
                  if (!active) router.navigate(item.href);
                  close();
                }}
                style={[styles.item, active && { backgroundColor: c.drawerItemActiveBg }]}>
                <Icon d={item.icon} color={color} />
                <ThemedText
                  type="subhead"
                  style={{
                    color,
                    fontFamily: active ? FontFamily.bodySemiBold : FontFamily.bodyMedium,
                  }}>
                  {item.label}
                </ThemedText>
              </PressableScale>
            </Stagger>
          );
        })}
      </View>

      {garage.car && (
        <View style={styles.widgets}>
          <Stagger index={4}>
            <View style={styles.sectionRow}>
              <ThemedText type="label" style={{ color: c.drawerTextTertiary }}>
                Widgety
              </ThemedText>
              <ThemedText type="caption" style={{ color: c.drawerTextTertiary }} numberOfLines={1}>
                {garage.car.make} {garage.car.model}
              </ThemedText>
            </View>
          </Stagger>
          <Stagger index={5}>
            <HealthForecastWidget car={garage.car} />
          </Stagger>
        </View>
      )}

      <Stagger index={6} style={styles.footer}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`${profile.firstName} ${profile.lastName}, profil i ustawienia`}
          haptic="tap"
          scaleTo={PressScale.card}
          style={[styles.profile, { backgroundColor: c.drawerSurface }]}>
          <View style={[styles.avatar, { backgroundColor: c.accent }]}>
            <Text style={[styles.avatarText, { color: c.onAccent }]}>{profile.initials}</Text>
          </View>
          <View style={styles.profileText}>
            <ThemedText type="subhead" style={{ color: c.drawerText }} numberOfLines={1}>
              {profile.firstName} {profile.lastName}
            </ThemedText>
            <ThemedText type="caption" style={{ color: c.drawerTextSecondary }}>
              Profil i ustawienia
            </ThemedText>
          </View>
        </PressableScale>

        {/* [TEST] Tymczasowe: przełącza auto na ekranie głównym (prezentacja 3 zestawów danych). */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Test: zmień dane auta"
          hitSlop={{ top: 8, bottom: 8 }}
          onPress={() => {
            haptics.select();
            garage.next();
            close();
          }}
          style={({ pressed }) => [styles.test, pressed && styles.testPressed]}>
          <Text style={[styles.testText, { color: c.drawerTextTertiary }]}>
            [TEST] Zmień dane · {garage.count ? garage.index + 1 : 0}/{garage.count}
          </Text>
        </Pressable>
      </Stagger>
    </ScrollView>
  );
}

/** Wjazd kaskadowy: −16 pt → 0 i fade, każdy element startuje trochę później. */
function Stagger({
  index,
  style: outerStyle,
  children,
}: {
  index: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { progress } = useDrawer();
  const start = DrawerMotion.itemsStart + index * DrawerMotion.itemsStep;

  const style = useAnimatedStyle(() => {
    const t = interpolate(
      progress.value,
      [start, start + DrawerMotion.itemsSpan],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return { opacity: t, transform: [{ translateX: (1 - t) * -16 }] };
  });

  return <Animated.View style={[outerStyle, style]}>{children}</Animated.View>;
}

function Icon({ d, color }: { d: string; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d={d}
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
  root: {
    flexGrow: 1,
    paddingHorizontal: Space.xxl,
    gap: Space.x3,
  },
  scroll: {
    flex: 1,
  },
  widgets: {
    gap: Space.sm,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Space.md,
    marginLeft: Space.md,
  },
  top: {
    gap: Space.xs,
  },
  brandRow: {
    height: Layout.minTouch,
    justifyContent: 'center',
  },
  brand: {
    fontFamily: FontFamily.displayBold,
    fontSize: 28,
    letterSpacing: -1.1,
  },
  menu: {
    gap: Space.xs,
  },
  menuLabel: {
    marginLeft: Space.md,
    marginBottom: Space.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md + 2,
    height: 48,
    paddingHorizontal: Space.md,
    borderRadius: Radius.md,
  },
  footer: {
    marginTop: 'auto',
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.md,
    borderRadius: Radius.md + 4,
  },
  test: {
    alignSelf: 'center',
    marginTop: Space.sm,
    paddingVertical: Space.xs,
    paddingHorizontal: Space.md,
  },
  testPressed: {
    opacity: 0.5,
  },
  testText: {
    fontFamily: FontFamily.displayMedium,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.displaySemiBold,
    fontSize: 14,
  },
  profileText: {
    flex: 1,
    gap: Space.xxs,
  },
});
