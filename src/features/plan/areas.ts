import type { Region } from 'react-native-maps';

import type { Prefs } from '@/features/onboarding/PrefsContext';

/**
 * Neighbourhood centres (not venues) for areas picked from the old Lagos-only list, so those
 * saves still frame the map. New saves carry their own coordinates.
 */
const LEGACY_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  Yaba: { latitude: 6.5095, longitude: 3.3711 },
  Surulere: { latitude: 6.5, longitude: 3.35 },
  Ikeja: { latitude: 6.6018, longitude: 3.3515 },
  'Victoria Island': { latitude: 6.4281, longitude: 3.4219 },
  Lekki: { latitude: 6.4474, longitude: 3.472 },
  Ikoyi: { latitude: 6.4549, longitude: 3.4366 },
  Ajah: { latitude: 6.4698, longitude: 3.5852 },
  Gbagada: { latitude: 6.555, longitude: 3.389 },
  Maryland: { latitude: 6.572, longitude: 3.366 },
  Festac: { latitude: 6.4667, longitude: 3.2833 },
};

/** Where the map opens with no area at all: the launch city, zoomed out. */
const DEFAULT_CENTRE = { latitude: 6.5244, longitude: 3.3792 };

export function regionForArea({ area, areaCoords }: Pick<Prefs, 'area' | 'areaCoords'>): Region {
  const centre = areaCoords ?? (area ? LEGACY_CENTERS[area] : undefined);
  if (!centre) return { ...DEFAULT_CENTRE, latitudeDelta: 0.12, longitudeDelta: 0.12 };
  return { ...centre, latitudeDelta: 0.04, longitudeDelta: 0.04 };
}
