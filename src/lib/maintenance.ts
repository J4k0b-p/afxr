/**
 * Prognozy wymian dla sekcji „Następne wymiany” (DESIGN.md §11).
 * Czyste funkcje: dane auta + dzisiejsza data → wiersze gotowe do wyświetlenia.
 *
 * Zasady:
 * - zużycie (0–1+) = max(przejechane km / interwał km, upływ czasu / interwał czasu),
 * - status: ≥ 100% → `overdue`, ≥ 80% (zostało < 20%) → `soon`, inaczej `ok`,
 * - brak danych → `empty` (wiersz zachęca do uzupełnienia).
 */

import type { Car, PartPurchase } from '@/data/types';

import {
  daysBetween,
  daysWord,
  formatDate,
  formatDayMonth,
  formatKm,
  parseDate,
  relativeDaysAgo,
  startOfToday,
} from './format';

export type MaintenanceKey = 'odometer' | 'inspection' | 'brakePads' | 'oil';
export type MaintenanceStatus = 'ok' | 'soon' | 'overdue' | 'empty';

export type MaintenanceRow = {
  key: MaintenanceKey;
  title: string;
  subtitle: string;
  /** Główna wartość po prawej (np. „~ 13 700 km”, „za 33 dni”). */
  value: string;
  /** Linia pod wartością: procent, „Wkrótce”, akcja. */
  meta: string;
  status: MaintenanceStatus;
  /** 0–1 dla paska; `null` = wiersz bez paska. */
  progress: number | null;
};

const SOON_AT = 0.8;
const AVG_MONTH_DAYS = 30.44;

function statusFor(wear: number): MaintenanceStatus {
  if (wear >= 1) return 'overdue';
  if (wear >= SOON_AT) return 'soon';
  return 'ok';
}

const pct = (v: number) => `${Math.round(Math.min(v, 1) * 100)}%`;

function odometerRow(car: Car, today: Date): MaintenanceRow {
  const base = { key: 'odometer' as const, title: 'Przebieg', progress: null };
  if (!car.odometer) {
    return { ...base, subtitle: 'Wpisz stan licznika', value: '—', meta: 'Dodaj odczyt', status: 'empty' };
  }
  return {
    ...base,
    subtitle: `Odczyt ${relativeDaysAgo(parseDate(car.odometer.readAt), today)}`,
    value: formatKm(car.odometer.km),
    meta: 'Aktualizuj',
    status: 'ok',
  };
}

function inspectionRow(car: Car, today: Date): MaintenanceRow {
  const base = { key: 'inspection' as const, title: 'Przegląd' };
  if (!car.inspection) {
    return { ...base, subtitle: 'Kiedy był ostatni?', value: '—', meta: 'Dodaj termin', status: 'empty', progress: 0 };
  }
  const last = parseDate(car.inspection.lastAt);
  const due = parseDate(car.inspection.dueAt);
  const total = Math.max(daysBetween(last, due), 1);
  const elapsed = daysBetween(last, today);
  const left = daysBetween(today, due);
  const wear = elapsed / total;
  const status = statusFor(wear);

  return {
    ...base,
    subtitle: `Termin ${formatDate(due)}`,
    value: left >= 0 ? `za ${left} ${daysWord(left)}` : `${-left} ${daysWord(left)}`,
    meta: status === 'overdue' ? 'Po terminie' : status === 'soon' ? 'Wkrótce' : `${pct(wear)} okresu`,
    status,
    progress: Math.max(0, Math.min(wear, 1)),
  };
}

function partRow(
  key: 'brakePads' | 'oil',
  title: string,
  part: PartPurchase | undefined,
  odometerKm: number | undefined,
  today: Date,
): MaintenanceRow {
  const base = { key, title };
  if (!part || odometerKm === undefined) {
    return {
      ...base,
      subtitle: 'Dodaj zakup, policzymy wymianę',
      value: '—',
      meta: 'Dodaj zakup',
      status: 'empty',
      progress: 0,
    };
  }

  const purchased = parseDate(part.purchasedAt);
  const drivenKm = Math.max(0, odometerKm - part.odometerAtPurchase);
  const wearKm = drivenKm / part.intervalKm;
  const wearTime = part.intervalMonths
    ? daysBetween(purchased, today) / (part.intervalMonths * AVG_MONTH_DAYS)
    : 0;
  const wear = Math.max(wearKm, wearTime);
  const status = statusFor(wear);

  // Zapas w km zaokrąglamy do 100 km — prognoza, nie pomiar.
  const leftKm = Math.round((part.intervalKm - drivenKm) / 100) * 100;
  const value = leftKm > 0 ? `~${' '}${formatKm(leftKm)}` : `+${formatKm(-leftKm)}`;

  return {
    ...base,
    subtitle: `Zakup ${formatDayMonth(purchased)} · ${formatKm(part.odometerAtPurchase)}`,
    value,
    meta: status === 'overdue' ? 'Po terminie' : status === 'soon' ? 'Wkrótce' : `${pct(wear)} zużycia`,
    status,
    progress: Math.max(0, Math.min(wear, 1)),
  };
}

/* -------------------------------------------------------------------------- */
/*  Zużycie (0–1+) per pozycja — wspólne dla wierszy i wyniku kondycji         */
/* -------------------------------------------------------------------------- */

export type WearKey = 'inspection' | 'brakePads' | 'oil';
export type WearMap = Partial<Record<WearKey, number>>;

function partWear(part: PartPurchase, odometerKm: number, today: Date): number {
  const drivenKm = Math.max(0, odometerKm - part.odometerAtPurchase);
  const wearKm = drivenKm / part.intervalKm;
  const wearTime = part.intervalMonths
    ? daysBetween(parseDate(part.purchasedAt), today) / (part.intervalMonths * AVG_MONTH_DAYS)
    : 0;
  return Math.max(wearKm, wearTime);
}

/**
 * Zużycie pozycji na dany dzień. `odometerKm` pozwala liczyć prognozy
 * (przyszły przebieg); domyślnie ostatni odczyt.
 */
export function getWear(car: Car, date = new Date(), odometerKm = car.odometer?.km): WearMap {
  const today = startOfToday(date);
  const wear: WearMap = {};
  if (car.inspection) {
    const last = parseDate(car.inspection.lastAt);
    const total = Math.max(daysBetween(last, parseDate(car.inspection.dueAt)), 1);
    wear.inspection = Math.max(0, daysBetween(last, today) / total);
  }
  if (odometerKm !== undefined) {
    if (car.parts.brakePads) wear.brakePads = partWear(car.parts.brakePads, odometerKm, today);
    if (car.parts.oil) wear.oil = partWear(car.parts.oil, odometerKm, today);
  }
  return wear;
}

export function getMaintenanceRows(car: Car, now = new Date()): MaintenanceRow[] {
  const today = startOfToday(now);
  const km = car.odometer?.km;
  return [
    odometerRow(car, today),
    inspectionRow(car, today),
    partRow('brakePads', 'Klocki hamulcowe', car.parts.brakePads, km, today),
    partRow('oil', 'Olej', car.parts.oil, km, today),
  ];
}

/** Podsumowanie do nagłówka sekcji: „1 po terminie · 2 wkrótce” / „Wszystko w normie”. */
export function getMaintenanceSummary(rows: MaintenanceRow[]): { text: string; tone: MaintenanceStatus } {
  const overdue = rows.filter((r) => r.status === 'overdue').length;
  const soon = rows.filter((r) => r.status === 'soon').length;
  const empty = rows.filter((r) => r.status === 'empty').length;

  if (overdue || soon) {
    const parts = [overdue && `${overdue} po terminie`, soon && `${soon} wkrótce`].filter(Boolean);
    return { text: parts.join(' · '), tone: overdue ? 'overdue' : 'soon' };
  }
  if (empty) return { text: 'Uzupełnij', tone: 'empty' };
  return { text: 'Wszystko w normie', tone: 'ok' };
}
