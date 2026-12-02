import * as Location from 'expo-location';
import { Platform } from 'react-native';

import type { Coords } from './PrefsContext';

export type Place = { area: string; coords: Coords | null };

/** A short, friendly name for a spot, e.g. "Yaba, Lagos" or "Shoreditch, London". */
export function placeName(a: Location.LocationGeocodedAddress): string | null {
  const local = a.district ?? a.subregion ?? a.name;
  const parts = [local, a.city ?? a.region].filter((p): p is string => !!p);
  const unique = parts.filter((p, i) => parts.indexOf(p) === i);
  return unique.length ? unique.join(', ') : null;
}

/**
 * Where am I right now? One-off: asks for permission at the moment of the tap, reads the position
 * once and never tracks. Returns 'denied' if the person says no.
 */
export async function placeFromPosition(): Promise<Place | 'denied'> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return 'denied';
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  let area: string | null = null;
  try {
    const [address] = await Location.reverseGeocodeAsync(coords);
    area = address ? placeName(address) : null;
  } catch {
    // The name is a nicety; the coordinates are enough to frame the map.
  }
  return { area: area ?? 'Near me', coords };
}

/**
 * A typed area ("Yaba", "Brooklyn", "Accra"). We look up its rough centre so the map can open
 * there. Android only geocodes with location permission, so there we skip the lookup unless it
 * was already granted; never ask just for this. The name alone still works everywhere.
 */
export async function placeFromText(text: string): Promise<Place> {
  const area = text.trim();
  try {
    if (Platform.OS === 'android') {
      const { granted } = await Location.getForegroundPermissionsAsync();
      if (!granted) return { area, coords: null };
    }
    const [hit] = await Location.geocodeAsync(area);
    return { area, coords: hit ? { latitude: hit.latitude, longitude: hit.longitude } : null };
  } catch {
    return { area, coords: null };
  }
}

/** What to save: the located place if the box still holds its name, else a lookup of the text. */
export async function resolvePlace(text: string, located: Place | null): Promise<Place | null> {
  const area = text.trim();
  if (!area) return null;
  if (located && located.area === area) return located;
  return placeFromText(area);
}
