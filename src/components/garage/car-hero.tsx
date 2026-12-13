/**
 * Auto użytkownika na ekranie głównym: zdjęcie (152 pt wysokości) + nazwa.
 * W trybie ciemnym zdjęcie (tło Mist) dostaje zaokrąglenie — wygląda jak jasna „gablota”.
 */

import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { Entrance } from '@/constants/motion';
import { Radius, Space } from '@/constants/theme';
import { CarImages } from '@/data/car-images';
import type { Car } from '@/data/types';
import { useColorSchemeName } from '@/hooks/use-theme';

export const CAR_HERO_HEIGHT = 152;
const CAR_HERO_WIDTH = Math.round((CAR_HERO_HEIGHT * 16) / 9);

export function CarHero({ car }: { car: Car }) {
  const dark = useColorSchemeName() === 'dark';

  return (
    <View style={styles.root}>
      <Appear delay={Entrance.heroDelay} fromScale={Entrance.heroScale} style={styles.imageWrap}>
        <Image
          source={CarImages[car.image]}
          style={[styles.image, dark && styles.imageDark]}
          contentFit="contain"
          transition={0}
          accessibilityLabel={`${car.make} ${car.model}`}
        />
      </Appear>
      <Appear delay={Entrance.titleDelay}>
        <ThemedText type="headline" style={styles.name}>
          {car.make} {car.model}
        </ThemedText>
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    gap: Space.xs,
  },
  imageWrap: {
    height: CAR_HERO_HEIGHT,
    width: CAR_HERO_WIDTH,
  },
  image: {
    flex: 1,
  },
  imageDark: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  name: {
    textAlign: 'center',
  },
});
