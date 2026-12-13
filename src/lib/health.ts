/**
 * Kondycja auta (0–100) — dane dla widgetu w drawerze (DESIGN.md §12).
 *
 * Wynik pozycji z zużycia `w`:
 *   w < 0.8      → 100 − 40·w         (łagodny spadek: 100 → 68)
 *   0.8 ≤ w < 1  → 68 · (1 − w) / 0.2 (szybki spadek: 68 → 0)
 *   w ≥ 1        → 0                  (po terminie)
 * Wynik auta = średnia z dostępnych pozycji (przegląd, klocki, olej).
 * Progi: ≥ 70 dobra · 40–69 wymaga uwagi · < 40 pilne.
 */

import type { Car } from '@/data/types';

import { daysBetween, parseDate, startOfToday } from './format';
import { getWear, type WearKey, type WearMap } from './maintenance';

export type HealthBand = 'good' | 'attention' | 'urgent';

export type HealthItem = { key: WearKey; label: string; score: number; wear: number };

export type Health = {
  /** 0–100 lub `null`, gdy brak danych do oceny. */
  score: number | null;
  band: HealthBand | null;
  label: string;
  items: HealthItem[];
  /** Pozycja z najniższym wynikiem — „najpilniejsza”. */
  worst: HealthItem | null;
};

const LABELS: Record<WearKey, string> = {
  inspection: 'Przegląd',
  brakePads: 'Klocki hamulcowe',
  oil: 'Olej',
};

const BAND_LABEL: Record<HealthBand, string> = {
  good: 'Dobra kondycja',
  attention: 'Wymaga uwagi',
  urgent: 'Pilne',
};

/** Domyślne tempo jazdy, gdy nie da się go policzyć z danych (km/dzień). */
const FALLBACK_KM_PER_DAY = 40;

export function itemScore(wear: number): number {
  if (wear >= 1) return 0;
  if (wear < 0.8) return 100 - 40 * wear;
  return (68 * (1 - wear)) / 0.2;
}

export function bandFor(score: number): HealthBand {
  if (score >= 70) return 'good';
  if (score >= 40) return 'attention';
  return 'urgent';
}

function scoreFromWear(wear: WearMap): Pick<Health, 'score' | 'items'> {
  const items = (Object.keys(wear) as WearKey[]).map((key) => ({
    key,
    label: LABELS[key],
    wear: wear[key]!,
    score: Math.round(itemScore(wear[key]!)),
  }));
  if (!items.length) return { score: null, items };
  const avg = items.reduce((sum, i) => sum + itemScore(i.wear), 0) / items.length;
  return { score: Math.round(avg), items };
}

export function getHealth(car: Car, now = new Date()): Health {
  const { score, items } = scoreFromWear(getWear(car, now));
  if (score === null) {
    return { score: null, band: null, label: 'Uzupełnij dane', items, worst: null };
  }
  const band = bandFor(score);
  const worst = items.reduce((a, b) => (b.score < a.score ? b : a), items[0]);
  return { score, band, label: BAND_LABEL[band], items, worst };
}

/**
 * Średnie tempo jazdy (km/dzień): z przebiegu od zakupu klocków lub oleju do ostatniego odczytu.
 */
export function kmPerDay(car: Car): number {
  const odo = car.odometer;
  const part = car.parts.brakePads ?? car.parts.oil;
  if (!odo || !part) return FALLBACK_KM_PER_DAY;
  const days = daysBetween(parseDate(part.purchasedAt), parseDate(odo.readAt));
  const km = odo.km - part.odometerAtPurchase;
  return days > 0 && km > 0 ? km / days : FALLBACK_KM_PER_DAY;
}

/**
 * Prognoza wyniku, jeśli nic nie zostanie wymienione: punkt co tydzień, `weeks` tygodni naprzód.
 * Pierwszy punkt = dziś.
 */
export function getHealthForecast(car: Car, weeks = 12, now = new Date()): number[] {
  const rate = kmPerDay(car);
  const baseKm = car.odometer?.km;
  return Array.from({ length: weeks + 1 }, (_, w) => {
    const date = new Date(now.getTime() + w * 7 * 24 * 60 * 60 * 1000);
    const km = baseKm === undefined ? undefined : baseKm + rate * 7 * w;
    return scoreFromWear(getWear(car, date, km)).score ?? 0;
  });
}

export type HealthEvent = { key: WearKey; label: string; days: number };

const SHORT: Record<WearKey, string> = { inspection: 'przegląd', brakePads: 'klocki', oil: 'olej' };

/**
 * Terminy, które miną w horyzoncie prognozy (dni od dziś) — znaczniki na wykresie.
 * Pozycje już po terminie pomijamy (są widoczne w wyniku jako 0).
 */
export function getUpcomingEvents(car: Car, weeks = 12, now = new Date()): HealthEvent[] {
  const horizon = weeks * 7;
  const today = startOfToday(now);
  const rate = kmPerDay(car);
  const odo = car.odometer?.km;
  const events: HealthEvent[] = [];

  if (car.inspection) {
    const days = daysBetween(today, parseDate(car.inspection.dueAt));
    if (days > 0 && days <= horizon) events.push({ key: 'inspection', label: SHORT.inspection, days });
  }

  (['brakePads', 'oil'] as const).forEach((key) => {
    const part = car.parts[key];
    if (!part || odo === undefined) return;
    const kmLeft = part.odometerAtPurchase + part.intervalKm - odo;
    const byKm = kmLeft / rate;
    const byTime = part.intervalMonths
      ? part.intervalMonths * 30.44 - daysBetween(parseDate(part.purchasedAt), today)
      : Infinity;
    const days = Math.round(Math.min(byKm, byTime));
    if (days > 0 && days <= horizon) events.push({ key, label: SHORT[key], days });
  });

  return events.sort((a, b) => a.days - b.days);
}
