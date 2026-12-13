/**
 * Powitania w drawerze (DESIGN.md §6.5). Teksty: `src/data/seed/greetings.json`.
 * Losowanie uwzględnia porę dnia i nie powtarza poprzedniego tekstu.
 */

import seed from '@/data/seed/greetings.json';

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';
type When = DayPart | 'any';
type Greeting = { text: string; when: When[] };

const GREETINGS = seed.greetings as Greeting[];
const NAME_TOKEN = '{name}';

export function dayPart(date = new Date()): DayPart {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  if (h >= 18 && h < 22) return 'evening';
  return 'night';
}

/** Indeksy powitań pasujących do pory dnia. */
function available(part: DayPart): number[] {
  return GREETINGS.flatMap((g, i) => (g.when.includes('any') || g.when.includes(part) ? [i] : []));
}

/** Losuje indeks powitania różny od `previous` (jeśli jest z czego wybierać). */
export function pickGreeting(previous: number | null, date = new Date()): number {
  const pool = available(dayPart(date));
  const candidates = pool.length > 1 ? pool.filter((i) => i !== previous) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
}

/**
 * Tekst podzielony na części — imię osobno, żeby można je było wyróżnić kolorem.
 * „Hej, {name}!” → [{ text: 'Hej, ' }, { text: 'Anna', isName: true }, { text: '!' }]
 */
export function greetingParts(index: number, name: string): { text: string; isName?: boolean }[] {
  const template = GREETINGS[index]?.text ?? `Witaj, ${NAME_TOKEN}`;
  const [before, after = ''] = template.split(NAME_TOKEN);
  return [{ text: before }, { text: name, isName: true }, { text: after }].filter((p) => p.text);
}
