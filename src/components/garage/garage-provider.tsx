/**
 * Stan garażu: lista aut z repozytorium + aktywne auto.
 * `next()` przełącza auta — używane przez przycisk [TEST] w drawerze.
 */

import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { garageRepository } from '@/data/garage-repository';
import type { Car } from '@/data/types';

type GarageContextValue = {
  status: 'loading' | 'ready' | 'error';
  car: Car | undefined;
  index: number;
  count: number;
  /** Następne auto (zapętla się). */
  next: () => void;
};

const GarageContext = createContext<GarageContextValue | null>(null);

export function GarageProvider({ children }: { children: ReactNode }) {
  const [cars, setCars] = useState<Car[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<GarageContextValue['status']>('loading');

  useEffect(() => {
    let alive = true;
    garageRepository
      .get()
      .then((garage) => {
        if (!alive) return;
        setCars(garage.cars);
        setIndex(Math.max(0, garage.cars.findIndex((c) => c.id === garage.activeCarId)));
        setStatus('ready');
      })
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, []);

  const next = () => setIndex((i) => (cars.length ? (i + 1) % cars.length : 0));

  return (
    <GarageContext value={{ status, car: cars[index], index, count: cars.length, next }}>
      {children}
    </GarageContext>
  );
}

export function useGarage() {
  const ctx = use(GarageContext);
  if (!ctx) throw new Error('useGarage() musi być użyte wewnątrz <GarageProvider>.');
  return ctx;
}
