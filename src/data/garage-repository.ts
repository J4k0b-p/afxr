/**
 * Repozytorium garażu (tymczasowy backend na JSON — AGENTS.md §5).
 * Kontrakt jak przyszłe API: wszystko zwraca Promise. Gdy dojdzie persystencja
 * (expo-sqlite/kv-store), zmieni się tylko ten plik.
 */

import seed from './seed/garage.json';
import type { Car, Garage } from './types';

const garage = seed as Garage;

export const garageRepository = {
  async get(): Promise<Garage> {
    return garage;
  },

  async getCar(id: string): Promise<Car | undefined> {
    return garage.cars.find((car) => car.id === id);
  },
};
