/**
 * Widget „Kondycja auta — prognoza” (DESIGN.md §12, wariant C).
 * Wynik dziś + wykres wyniku na 12 tygodni, jeśli nic nie zostanie wymienione,
 * ze znacznikami terminów (olej, przegląd, klocki).
 *
 * Animacja przy każdym otwarciu drawera: linia rysuje się od lewej (strokeDashoffset),
 * wypełnienie pod nią się pojawia, znaczniki wchodzą po kolei, kropka „dziś” pulsuje raz.
 */

import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { useDrawer } from '@/components/drawer/drawer-provider';
import { ThemedText } from '@/components/themed-text';
import { ChartMotion, Spring } from '@/constants/motion';
import { Radius, Space, type ThemeColors } from '@/constants/theme';
import { FontFamily } from '@/constants/typography';
import type { Car } from '@/data/types';
import { useMotion } from '@/hooks/use-motion';
import { useTheme } from '@/hooks/use-theme';
import { getHealth, getHealthForecast, getUpcomingEvents, type HealthBand } from '@/lib/health';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const WEEKS = 12;
const CHART_H = 92;
const PAD_X = 4;
const PAD_Y = 6;

function bandColor(c: ThemeColors, band: HealthBand | null) {
  if (band === 'good') return c.drawerGood;
  if (band === 'urgent') return c.drawerUrgent;
  if (band === 'attention') return c.drawerAttention;
  return c.drawerTextTertiary;
}

export function HealthForecastWidget({ car }: { car: Car }) {
  const c = useTheme();
  const health = getHealth(car);
  const color = bandColor(c, health.band);

  return (
    <View
      style={[styles.card, { backgroundColor: c.drawerSurface, borderColor: c.drawerBorder }]}
      accessible
      accessibilityLabel={
        health.score === null
          ? 'Kondycja auta: brak danych'
          : `Kondycja auta ${health.score} na 100, ${health.label}. Prognoza na ${WEEKS} tygodni.`
      }>
      <View style={styles.header}>
        <ThemedText type="numeric" style={[styles.score, { color: c.drawerText }]}>
          {health.score ?? '—'}
        </ThemedText>
        <ThemedText type="button" style={{ color }}>
          {health.label}
        </ThemedText>
      </View>
      <ThemedText type="caption" style={[styles.caption, { color: c.drawerTextSecondary }]}>
        Prognoza na {WEEKS} tygodni, gdy nic nie wymienisz
      </ThemedText>

      {health.score !== null && <ForecastChart car={car} color={color} />}
    </View>
  );
}

function ForecastChart({ car, color }: { car: Car; color: string }) {
  const c = useTheme();
  const { isOpen } = useDrawer();
  const { reduced } = useMotion();
  const [width, setWidth] = useState(0);

  const points = getHealthForecast(car, WEEKS);
  const events = getUpcomingEvents(car, WEEKS);

  const draw = useSharedValue(reduced ? 1 : 0);
  const markers = useSharedValue(reduced ? 1 : 0);
  const dot = useSharedValue(reduced ? 4 : 0);

  // Każde otwarcie drawera = animacja od nowa (panel jest wtedy jeszcze ukryty).
  useEffect(() => {
    if (!isOpen) return;
    if (reduced) {
      draw.value = 1;
      markers.value = 1;
      dot.value = 4;
      return;
    }
    draw.value = 0;
    markers.value = 0;
    dot.value = 0;
    draw.value = withDelay(
      ChartMotion.lineDelay,
      withTiming(1, { duration: ChartMotion.lineDuration, easing: Easing.out(Easing.cubic) }),
    );
    markers.value = withDelay(
      ChartMotion.lineDelay + ChartMotion.markerDelay,
      withTiming(events.length || 1, { duration: ChartMotion.markerStep * Math.max(events.length, 1) }),
    );
    dot.value = withDelay(
      ChartMotion.lineDelay,
      withSequence(withSpring(6, Spring.snappy), withSpring(4, Spring.bouncy)),
    );
  }, [isOpen, reduced, car.id, events.length, draw, markers, dot]);

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  // Geometria
  const x = (i: number) => PAD_X + (i * (width - 2 * PAD_X)) / WEEKS;
  const y = (v: number) => CHART_H - PAD_Y - (v / 100) * (CHART_H - 2 * PAD_Y);
  const xDays = (days: number) => x(days / 7);

  const linePath = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${x(WEEKS).toFixed(1)} ${CHART_H} L${x(0).toFixed(1)} ${CHART_H} Z`;
  const length = points.reduce(
    (sum, v, i) => (i ? sum + Math.hypot(x(i) - x(i - 1), y(v) - y(points[i - 1])) : 0),
    0,
  );

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - draw.value) }));
  const areaProps = useAnimatedProps(() => ({ opacity: draw.value }));
  const dotProps = useAnimatedProps(() => ({ r: dot.value }));

  return (
    <View>
      <View style={styles.chart} onLayout={onLayout}>
        {width > 0 && (
          <Svg width={width} height={CHART_H}>
            {/* Progi: 70 = dobra kondycja, 40 = pilne */}
            <Line x1={0} x2={width} y1={y(70)} y2={y(70)} stroke={c.drawerGood} strokeOpacity={0.35} strokeDasharray="4 4" />
            <Line x1={0} x2={width} y1={y(40)} y2={y(40)} stroke={c.drawerUrgent} strokeOpacity={0.35} strokeDasharray="4 4" />

            {events.map((ev, i) => (
              <Marker
                key={ev.key}
                index={i}
                progress={markers}
                x={xDays(ev.days)}
                label={ev.label}
                // Bliskie znaczniki: etykiety na dwóch wysokościach, żeby się nie nakładały.
                labelY={i % 2 === 0 ? 13 : 25}
                color={c.drawerTextSecondary}
                lineColor={c.drawerTextTertiary}
                width={width}
              />
            ))}

            <AnimatedPath d={areaPath} fill={color} fillOpacity={0.12} animatedProps={areaProps} />
            <AnimatedPath
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={`${length} ${length}`}
              animatedProps={lineProps}
            />
            <AnimatedCircle
              cx={x(0)}
              cy={y(points[0])}
              fill={color}
              stroke={c.drawerBg}
              strokeWidth={2}
              animatedProps={dotProps}
            />
          </Svg>
        )}
      </View>

      <View style={styles.axis}>
        {['dziś', `${WEEKS / 2} tyg.`, `${WEEKS} tyg.`].map((label) => (
          <ThemedText key={label} type="caption" style={[styles.axisLabel, { color: c.drawerTextTertiary }]}>
            {label}
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

function Marker({
  index,
  progress,
  x,
  label,
  labelY,
  color,
  lineColor,
  width,
}: {
  index: number;
  progress: SharedValue<number>;
  x: number;
  label: string;
  labelY: number;
  color: string;
  lineColor: string;
  width: number;
}) {
  const props = useAnimatedProps(() => ({
    opacity: Math.min(Math.max(progress.value - index, 0), 1),
  }));
  // Etykieta przy prawej krawędzi przechodzi na lewą stronę linii.
  const flip = x > width - 52;

  return (
    <AnimatedG animatedProps={props}>
      <Line x1={x} x2={x} y1={4} y2={CHART_H} stroke={lineColor} strokeWidth={1} strokeDasharray="2 3" />
      <SvgText
        x={flip ? x - 3 : x + 3}
        y={labelY}
        fontSize={10}
        fontFamily={FontFamily.bodyMedium}
        fill={color}
        textAnchor={flip ? 'end' : 'start'}>
        {label}
      </SvgText>
    </AnimatedG>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md + 4,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: Space.lg,
    gap: Space.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Space.sm,
  },
  score: {
    fontSize: 30,
    lineHeight: 34,
  },
  caption: {
    marginBottom: Space.sm,
  },
  chart: {
    height: CHART_H,
  },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Space.xs,
  },
  axisLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
});
