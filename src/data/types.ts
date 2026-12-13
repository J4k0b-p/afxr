/**
 * Typy encji warstwy danych (AGENTS.md §5). Daty jako 'YYYY-MM-DD' (czas lokalny).
 */

export type ISODate = string;

/** Klucz zdjęcia auta — mapowany na plik w `src/data/car-images.ts`. */
export type CarImageKey = 'toyota-chr' | 'nissan-qashqai' | 'cupra-formentor';

/** Zakup części eksploatacyjnej: od niego liczymy prognozę wymiany. */
export type PartPurchase = {
  purchasedAt: ISODate;
  odometerAtPurchase: number;
  /** Interwał wymiany w km. */
  intervalKm: number;
  /** Opcjonalny interwał czasowy — liczy się to, co nastąpi pierwsze. */
  intervalMonths?: number;
};

export type Car = {
  id: string;
  /** Właściciel auta (profil). Na etapie testów: 1 auto = 1 profil. */
  ownerId: string;
  make: string;
  model: string;
  image: CarImageKey;
  odometer?: { km: number; readAt: ISODate };
  inspection?: { lastAt: ISODate; dueAt: ISODate };
  parts: {
    brakePads?: PartPurchase;
    oil?: PartPurchase;
  };
};

export type Garage = {
  activeCarId: string;
  cars: Car[];
};

export type Profile = {
  id: string;
  firstName: string;
  lastName: string;
};
