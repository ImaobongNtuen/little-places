import type { Region } from 'react-native-maps';

/** Rough neighbourhood centres (not venues) used to frame the map when an area is chosen. */
const AREA_CENTERS: Record<string, { latitude: number; longitude: number }> = {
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

const LAGOS = { latitude: 6.5244, longitude: 3.3792 };

export function regionForArea(area: string | null): Region {
  const centre = (area && AREA_CENTERS[area]) || LAGOS;
  const zoom = area ? 0.035 : 0.12;
  return { ...centre, latitudeDelta: zoom, longitudeDelta: zoom };
}
