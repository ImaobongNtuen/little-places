import type { SeedImageKey } from './images';

/**
 * Curated "idea" posts from the official @littleplaces account, used for Explore's cold start.
 * Always shown with an "Idea" badge — never presented as posts from real people.
 */
export type IdeaPost = {
  id: string;
  activityId: string;
  label: string;
  caption: string;
  image: SeedImageKey;
};

export const OFFICIAL_HANDLE = 'littleplaces';

export const ideaPosts: IdeaPost[] = [
  {
    id: 'idea-run',
    activityId: 'morning-run',
    label: 'Go for a run',
    caption: 'Slow counts. Short counts. Showing up counts most.',
    image: 'garden',
  },
  {
    id: 'idea-sunset',
    activityId: 'sunset-walk',
    label: 'Sunset walk',
    caption: 'Forty minutes, one sunset, zero notifications.',
    image: 'beachSunset',
  },
  {
    id: 'idea-dance',
    activityId: 'dance-class',
    label: 'Dance class',
    caption: 'Two left feet are very welcome here.',
    image: 'paintSip',
  },
  {
    id: 'idea-karaoke',
    activityId: 'karaoke-night',
    label: 'Karaoke night',
    caption: 'Pick the song everyone knows the chorus to.',
    image: 'paintSip',
  },
  {
    id: 'idea-dinner',
    activityId: 'dinner-friends',
    label: 'Dinner with friends',
    caption: 'Phones in the bowl, stories on the table.',
    image: 'picnic',
  },
  {
    id: 'idea-brunch',
    activityId: 'slow-brunch',
    label: 'Brunch',
    caption: 'The slowest meal of the week, on purpose.',
    image: 'cafe',
  },
  {
    id: 'idea-picnic',
    activityId: 'picnic',
    label: 'Picnic',
    caption: 'A blanket, some snacks and a patch of shade.',
    image: 'picnic',
  },
  {
    id: 'idea-games',
    activityId: 'game-night',
    label: 'Game night',
    caption: 'Ludo rivalries have ended friendships. Proceed with care.',
    image: 'paintSip',
  },
  {
    id: 'idea-paint',
    activityId: 'paint-sip-home',
    label: 'Paint & sip',
    caption: 'Nobody needs to be good at this. That’s the point.',
    image: 'paintSip',
  },
  {
    id: 'idea-bike',
    activityId: 'bike-ride',
    label: 'Bike ride',
    caption: 'Take the long way round for once.',
    image: 'garden',
  },
  {
    id: 'idea-beach',
    activityId: 'beach-day',
    label: 'Beach day',
    caption: 'Sun, sea and absolutely no emails.',
    image: 'beachSunset',
  },
  {
    id: 'idea-cookoff',
    activityId: 'cook-off',
    label: 'Cook-off',
    caption: 'One dish, two cooks, very serious judges.',
    image: 'picnic',
  },
];

export function getIdea(id: string) {
  return ideaPosts.find((p) => p.id === id);
}
