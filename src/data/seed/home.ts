import type { Challenge, Collection, PlaceCategory } from './types';

export const challenges: Challenge[] = [
  {
    id: 'say-hi',
    title: 'Say hi to a neighbour you’ve never met',
    subtitle: 'Small, brave and a little bit lovely.',
    image: 'neighbours',
  },
  {
    id: 'new-route',
    title: 'Take a different route home',
    subtitle: 'Same destination, new scenery.',
    image: 'market',
  },
  {
    id: 'phone-free-hour',
    title: 'Spend one hour without your phone',
    subtitle: 'It’ll still be there. Promise.',
    image: 'garden',
  },
  {
    id: 'try-new-food',
    title: 'Order something you can’t pronounce',
    subtitle: 'Point at the menu with confidence.',
    image: 'cafe',
  },
  {
    id: 'make-something',
    title: 'Make something with your hands',
    subtitle: 'A doodle counts. So does a sandwich.',
    image: 'pottery',
  },
  {
    id: 'watch-sunset',
    title: 'Watch a whole sunset',
    subtitle: 'From the first orange to the last pink.',
    image: 'beachSunset',
  },
];

export const collections: Collection[] = [
  {
    id: 'saturday-well-spent',
    name: 'A Saturday well spent',
    tone: 'garnet',
    image: 'picnic',
    activityIds: ['slow-brunch', 'market-wander', 'picnic', 'sunset-walk'],
  },
  {
    id: 'creative-afternoons',
    name: 'Creative afternoons',
    tone: 'blush',
    image: 'pottery',
    activityIds: ['pottery-try', 'paint-sip-home', 'photo-walk', 'gallery-afternoon'],
  },
  {
    id: 'when-bored',
    name: 'Things to do when you’re bored',
    tone: 'garnet',
    image: 'paintSip',
    activityIds: ['game-night', 'new-recipe', 'photo-walk', 'karaoke-night'],
  },
  {
    id: 'adventures-for-one',
    name: 'Little adventures for one',
    tone: 'blush',
    image: 'cafe',
    activityIds: ['cafe-journal', 'library-afternoon', 'morning-run', 'garden-stroll'],
  },
  {
    id: 'get-out',
    name: 'Get out of the house',
    tone: 'garnet',
    image: 'garden',
    activityIds: ['bike-ride', 'garden-stroll', 'market-wander', 'beach-day'],
  },
  {
    id: 'without-spending',
    name: 'Things to do without spending much',
    tone: 'blush',
    image: 'neighbours',
    activityIds: ['sunset-walk', 'game-night', 'book-swap', 'sunrise-stretch'],
  },
  {
    id: 'weekend-of-firsts',
    name: 'A weekend of firsts',
    tone: 'garnet',
    image: 'beachSunset',
    activityIds: ['dance-class', 'pottery-try', 'new-recipe', 'rooftop-stars'],
  },
];

/** "Explore somewhere" tiles. They open verified places only (none yet → friendly empty state). */
export const placeCategories: PlaceCategory[] = [
  { id: 'gardens', label: 'Gardens', image: 'garden' },
  { id: 'cafes', label: 'Cafés', image: 'cafe' },
  { id: 'markets', label: 'Markets', image: 'market' },
  { id: 'museums', label: 'Museums', image: 'gallery' },
];
