import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Drawer } from '@/components/drawer/drawer';
import { DrawerProvider } from '@/components/drawer/drawer-provider';
import { GarageProvider } from '@/components/garage/garage-provider';
import { Colors } from '@/constants/theme';
import { FontAssets } from '@/constants/typography';
import { useColorSchemeName } from '@/hooks/use-theme';

SplashScreen.preventAutoHideAsync();

/** Motywy nawigacji zbudowane z naszych tokenów (tła ekranów, nagłówki, obramowania). */
const NavigationThemes: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.light.accent,
      background: Colors.light.bg,
      card: Colors.light.surface,
      text: Colors.light.text,
      border: Colors.light.border,
      notification: Colors.light.accent,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: Colors.dark.accent,
      background: Colors.dark.bg,
      card: Colors.dark.surface,
      text: Colors.dark.text,
      border: Colors.dark.border,
      notification: Colors.dark.accent,
    },
  },
};

export default function RootLayout() {
  const scheme = useColorSchemeName();
  // Splash zostaje, dopóki fonty się nie wczytają. Błąd ładowania → fonty systemowe.
  const [fontsLoaded, fontError] = useFonts(FontAssets);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={NavigationThemes[scheme]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <GarageProvider>
          <DrawerProvider>
            <Drawer>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: Colors[scheme].bg },
                }}
              />
            </Drawer>
          </DrawerProvider>
        </GarageProvider>
        <AnimatedSplashOverlay />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
