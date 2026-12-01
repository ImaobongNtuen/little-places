import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import MapView, { type MapStyleElement } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  Button,
  IconButton,
  SearchBar,
  Tappable,
  useTabBarClearance,
  useToast,
} from '@/components/ui';
import { Dice5, List, LocateFixed, Plus } from '@/components/ui/icons';
import { activities } from '@/data/seed/activities';
import { seedImages } from '@/data/seed/images';
import { useSignUpGate } from '@/features/auth/SignUpGate';
import { usePrefs } from '@/features/onboarding/PrefsContext';
import { regionForArea } from '@/features/plan/areas';
import { usePlans } from '@/features/plan/PlansContext';
import { colors, layout, radii, shadows, spacing } from '@/theme';

/**
 * Apple Maps (iOS) shows its own real points of interest; we filter them to the fun stuff.
 * These are the map provider's labels, not Little Places recommendations — our own pins
 * will only ever be places the team has verified.
 */
const FUN_PLACES = [
  'park',
  'nationalPark',
  'beach',
  'cafe',
  'bakery',
  'foodMarket',
  'museum',
  'theater',
  'movieTheater',
  'musicVenue',
  'nightlife',
  'amusementPark',
  'aquarium',
  'zoo',
  'bowling',
  'miniGolf',
  'goKart',
  'marina',
  'landmark',
  'library',
] as const;

// Google Maps (Android): hide the dull POIs so parks, food and attractions stand out.
const ANDROID_STYLE: MapStyleElement[] = [
  { featureType: 'poi.business', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'poi.medical', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.government', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.place_of_worship', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export default function PlanMapScreen() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarClearance() - spacing.md;
  const { prefs } = usePrefs();
  const { plans } = usePlans();
  const gate = useSignUpGate();
  const toast = useToast();
  const mapRef = useRef<MapView>(null);
  const [locating, setLocating] = useState(false);
  const [showMe, setShowMe] = useState(false);

  const initialRegion = useMemo(() => regionForArea(prefs.area), [prefs.area]);
  const ideas = useMemo(
    () => activities.filter((a) => a.status === 'published' && a.setting !== 'indoor').slice(0, 6),
    [],
  );
  const upcoming = plans.filter((p) => p.status === 'planned').length;

  // Location is optional and one-off: asked only when tapped, never tracked.
  const locateOnce = async () => {
    setLocating(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        toast('No problem — pick your area in Settings instead');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setShowMe(true);
      mapRef.current?.animateToRegion(
        {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500,
      );
    } catch {
      toast('Couldn’t find you just now. Try again?');
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={styles.root}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation={showMe}
        showsCompass={false}
        toolbarEnabled={false}
        pointsOfInterestFilter={[...FUN_PLACES]}
        customMapStyle={ANDROID_STYLE}
        mapPadding={{ top: insets.top + 60, right: 0, bottom: 320, left: 0 }}
        accessibilityLabel="Map of fun places around you"
      />

      <View style={[styles.top, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.search}>
          <SearchBar placeholder="Search places and ideas" onPress={() => router.push('/search')} />
        </View>
        <IconButton
          icon={LocateFixed}
          appearance="float"
          size={46}
          active={showMe}
          accessibilityLabel={locating ? 'Finding you' : 'Show where I am (one time)'}
          onPress={locateOnce}
        />
      </View>

      <View style={[styles.sheet, shadows.float, { bottom }]}>
        <AppText variant="title" style={styles.title}>
          Plan something from here
        </AppText>
        <AppText color="textSecondary" align="center">
          Pick an idea or let us surprise you — we’ll fit in a little gem or two.
        </AppText>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.ideas}
        >
          {ideas.map((a) => (
            <Tappable
              key={a.id}
              onPress={() => router.push(`/activity/${a.id}`)}
              accessibilityLabel={a.title}
              style={styles.idea}
            >
              <Image source={seedImages[a.image]} style={styles.ideaImg} contentFit="cover" />
            </Tappable>
          ))}
        </ScrollView>

        <Button label="Surprise me" icon={Dice5} fullWidth onPress={() => router.push('/whim')} />
        <View style={styles.links}>
          <Tappable
            onPress={() => gate(() => router.push('/plan/new'))}
            accessibilityLabel="Make a plan"
            hitSlop={10}
            style={styles.link}
          >
            <Plus size={16} color={colors.primaryInk} strokeWidth={2.2} />
            <AppText variant="link" color="primaryInk">
              Make a plan
            </AppText>
          </Tappable>
          <Tappable
            onPress={() => router.push('/plans')}
            accessibilityLabel="Your plans"
            hitSlop={10}
            style={styles.link}
          >
            <List size={16} color={colors.primaryInk} strokeWidth={2.2} />
            <AppText variant="link" color="primaryInk">
              {upcoming ? `Your plans (${upcoming})` : 'Your plans'}
            </AppText>
          </Tappable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primarySoft },
  top: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  search: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: layout.tabBarInset,
    right: layout.tabBarInset,
    backgroundColor: colors.white,
    borderRadius: 28,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  title: { fontSize: 24, lineHeight: 30, textAlign: 'center' },
  ideas: { gap: spacing.xs, paddingVertical: spacing.sm },
  idea: { borderRadius: radii.card, overflow: 'hidden' },
  ideaImg: { width: 64, height: 64, borderRadius: radii.card },
  links: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: spacing.sm },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
