import { describe, expect, it, jest } from '@jest/globals';
import type { LocationGeocodedAddress } from 'expo-location';

import { regionForArea } from '@/features/plan/areas';

import { placeName } from './place';

jest.mock('expo-location', () => ({}));

const address = (a: Partial<LocationGeocodedAddress>) =>
  ({
    city: null,
    district: null,
    streetNumber: null,
    street: null,
    region: null,
    subregion: null,
    country: null,
    postalCode: null,
    name: null,
    isoCountryCode: null,
    timezone: null,
    formattedAddress: null,
    ...a,
  }) as LocationGeocodedAddress;

describe('placeName', () => {
  it('joins the neighbourhood and the city', () => {
    expect(placeName(address({ district: 'Shoreditch', city: 'London' }))).toBe(
      'Shoreditch, London',
    );
  });

  it('does not repeat a name', () => {
    expect(placeName(address({ subregion: 'Accra', city: 'Accra' }))).toBe('Accra');
  });

  it('gives up politely when there is nothing to go on', () => {
    expect(placeName(address({}))).toBeNull();
  });
});

describe('regionForArea', () => {
  it('opens the map on saved coordinates, anywhere in the world', () => {
    const r = regionForArea({
      area: 'Brooklyn',
      areaCoords: { latitude: 40.68, longitude: -73.94 },
    });
    expect(r.latitude).toBe(40.68);
    expect(r.longitude).toBe(-73.94);
  });

  it('still frames areas saved from the old list', () => {
    expect(regionForArea({ area: 'Yaba' }).latitude).toBeCloseTo(6.51, 2);
  });

  it('zooms out when there is no area', () => {
    expect(regionForArea({ area: null }).latitudeDelta).toBeGreaterThan(0.1);
  });
});
