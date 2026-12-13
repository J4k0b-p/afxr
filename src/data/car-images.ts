/**
 * Zdjęcia aut. JSON trzyma tylko klucz (`image`), a tu jest mapa na pliki —
 * Metro wymaga statycznych `require`.
 *
 * Pliki mają tło już w kolorze Mist (#F0F4F8), więc zlewają się z tłem ekranu
 * w trybie jasnym bez nakładania warstw (zero kosztu blendingu).
 */

import type { CarImageKey } from './types';

export const CarImages: Record<CarImageKey, number> = {
  'toyota-chr': require('@/assets/images/cars/toyota-chr.jpg'),
  'nissan-qashqai': require('@/assets/images/cars/nissan-qashqai.jpg'),
  'cupra-formentor': require('@/assets/images/cars/cupra-formentor.jpg'),
};
