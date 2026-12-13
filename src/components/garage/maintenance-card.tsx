/**
 * Sekcja „Następne wymiany”: nagłówek z podsumowaniem + karta z wierszami.
 * Wiersze wjeżdżają kaskadowo, paski wypełniają się po ich pojawieniu.
 */

import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Entrance } from '@/constants/motion';
import { Radius, Space, type ThemeColors } from '@/constants/theme';
import type { Car } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import {
  getMaintenanceRows,
  getMaintenanceSummary,
  type MaintenanceKey,
  type MaintenanceRow,
  type MaintenanceStatus,
} from '@/lib/maintenance';

const ICONS: Record<MaintenanceKey, string> = {
  odometer: 'M12 14l4-4 M4 18a9 9 0 1 1 16 0',
  inspection: 'M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3z',
  brakePads:
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M5 7a9 9 0 0 1 4-3.5',
  oil: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
};

const ICON_BOX = 34;

/** Kolory wiersza wg statusu (DESIGN.md §11). */
function tone(c: ThemeColors, status: MaintenanceStatus) {
  switch (status) {
    case 'overdue':
      return { iconBg: c.dangerSoft, icon: c.dangerText, value: c.dangerText, meta: c.dangerText, bar: c.danger };
    case 'soon':
      return { iconBg: c.warningSoft, icon: c.warningText, value: c.warningText, meta: c.warningText, bar: c.warning };
    case 'empty':
      return { iconBg: c.accentSoft, icon: c.accentText, value: c.textTertiary, meta: c.accentText, bar: c.accent };
    default:
      return { iconBg: c.accentSoft, icon: c.accentText, value: c.text, meta: c.textTertiary, bar: c.accent };
  }
}

export function MaintenanceCard({ car }: { car: Car }) {
  const c = useTheme();
  const rows = getMaintenanceRows(car);
  const summary = getMaintenanceSummary(rows);
  const summaryColor =
    summary.tone === 'overdue' ? c.dangerText : summary.tone === 'soon' ? c.warningText : c.accentText;

  return (
    <View style={styles.root}>
      <Appear delay={Entrance.sectionDelay} style={styles.header}>
        <ThemedText type="label">Następne wymiany</ThemedText>
        <ThemedText type="caption" style={{ color: summaryColor }}>
          {summary.text}
        </ThemedText>
      </Appear>

      <Appear delay={Entrance.sectionDelay} offset={Entrance.offset * 1.5}>
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          {rows.map((row, i) => (
            <Row key={row.key} row={row} index={i} first={i === 0} />
          ))}
        </View>
      </Appear>
    </View>
  );
}

function Row({ row, index, first }: { row: MaintenanceRow; index: number; first: boolean }) {
  const c = useTheme();
  const t = tone(c, row.status);
  const rowDelay = Entrance.sectionDelay + Entrance.rowStep * (index + 1);

  return (
    <Appear
      delay={rowDelay}
      offset={Entrance.offset / 2}
      style={[styles.row, !first && { borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: c.surfaceMuted }]}>
      <View
        style={styles.rowMain}
        accessible
        accessibilityLabel={`${row.title}: ${row.value}, ${row.meta}. ${row.subtitle}`}>
        <View style={[styles.icon, { backgroundColor: t.iconBg }]}>
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path
              d={ICONS[row.key]}
              fill="none"
              stroke={t.icon}
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>

        <View style={styles.texts}>
          <ThemedText type="subhead" numberOfLines={1}>
            {row.title}
          </ThemedText>
          <ThemedText type="caption" themeColor="textTertiary" numberOfLines={1}>
            {row.subtitle}
          </ThemedText>
        </View>

        <View style={styles.values}>
          <ThemedText type="button" style={{ color: t.value }} numberOfLines={1}>
            {row.value}
          </ThemedText>
          <ThemedText type="caption" style={{ color: t.meta }} numberOfLines={1}>
            {row.meta}
          </ThemedText>
        </View>
      </View>

      {row.progress !== null && (
        <View style={styles.barWrap}>
          <ProgressBar
            value={row.progress}
            color={t.bar}
            trackColor={c.surfaceMuted}
            delay={rowDelay + Entrance.barDelay + Entrance.barStep * index}
          />
        </View>
      )}
    </Appear>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Space.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: Space.xs,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xxs,
  },
  row: {
    paddingVertical: Space.md + 1,
    gap: Space.sm,
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  icon: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  values: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  barWrap: {
    marginLeft: ICON_BOX + Space.md,
  },
});
