// Bundled placeholder photos (AI-generated in Paper, compressed to <80 KB each).
// General scenes only — no real, named venues.
export const seedImages = {
  beachSunset: require('../../../assets/images/beach-sunset.jpg'),
  paintSip: require('../../../assets/images/paint-sip.jpg'),
  neighbours: require('../../../assets/images/neighbours.jpg'),
  garden: require('../../../assets/images/garden.jpg'),
  cafe: require('../../../assets/images/cafe.jpg'),
  market: require('../../../assets/images/market.jpg'),
  gallery: require('../../../assets/images/gallery.jpg'),
  picnic: require('../../../assets/images/picnic.jpg'),
  pottery: require('../../../assets/images/pottery.jpg'),
} as const;

export type SeedImageKey = keyof typeof seedImages;
