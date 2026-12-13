/**
 * Profil właściciela aktywnego auta.
 * Założenie testowe: 1 auto = 1 profil, więc [TEST] Zmień dane przełącza też profil.
 * Dane: `src/data/seed/profile.json`. Gdy dojdzie logowanie, profil przyjdzie z sesji.
 */

import { useGarage } from '@/components/garage/garage-provider';
import seed from '@/data/seed/profile.json';
import type { Profile as ProfileData } from '@/data/types';

export type Profile = ProfileData & { initials: string };

const PROFILES = seed.profiles as ProfileData[];

const withInitials = (p: ProfileData): Profile => ({
  ...p,
  initials: `${p.firstName[0] ?? ''}${p.lastName[0] ?? ''}`.toUpperCase(),
});

export function useProfile(): Profile {
  const { car } = useGarage();
  const profile = PROFILES.find((p) => p.id === car?.ownerId) ?? PROFILES[0];
  return withInitials(profile);
}
