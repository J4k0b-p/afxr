/**
 * Formatowanie po polsku, bez zależności od Intl (stały wynik na iOS/Android/web).
 */

import type { ISODate } from '@/data/types';

const NBSP = ' ';
const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' → Date o północy czasu lokalnego. */
export function parseDate(value: ISODate): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfToday(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Pełne dni od `a` do `b` (b − a). */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

/** 48210 → „48 210 km” (twarda spacja, żeby liczba się nie łamała). */
export function formatKm(km: number): string {
  const grouped = Math.round(km)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${grouped}${NBSP}km`;
}

/** 14.01.2027 */
export function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${date.getFullYear()}`;
}

/** 12.03 */
export function formatDayMonth(date: Date): string {
  return formatDate(date).slice(0, 5);
}

/** 1 → „dzień”, reszta → „dni”. */
export function daysWord(n: number): string {
  return Math.abs(n) === 1 ? 'dzień' : 'dni';
}

/** „dzisiaj”, „wczoraj”, „3 dni temu”. */
export function relativeDaysAgo(date: Date, today: Date): string {
  const d = daysBetween(date, today);
  if (d <= 0) return 'dzisiaj';
  if (d === 1) return 'wczoraj';
  return `${d}${NBSP}${daysWord(d)} temu`;
}
