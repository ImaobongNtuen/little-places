import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Linking, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Avatar, Button, IconButton, Sparkle, Tappable } from '@/components/ui';
import {
  Heart,
  ImagePlus,
  Link,
  MapPin,
  Pencil,
  Settings,
  Sun,
  type LucideIcon,
} from '@/components/ui/icons';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

import { displayBioLink } from './bioLink';

type Props = {
  name: string;
  bio: string;
  bioLink: string | null;
  area: string | null;
  interests: string[];
  coverUri: string | null;
  onEditProfile: () => void;
  onChangeCover: () => void;
};

const AVATAR = 120;
const COVER = 190;
const DOTS = [colors.accent, colors.sparkleCoral, colors.sparkleGold, colors.primaryInk] as const;

/**
 * Profile header: a cover photo (or a sky with clouds until you add one), a big photo overlapping
 * it, then name, bio + link, and little tags (area + interests). No page heading.
 */
export function ProfileHero({
  name,
  bio,
  bioLink,
  area,
  interests,
  coverUri,
  onEditProfile,
  onChangeCover,
}: Props) {
  const insets = useSafeAreaInsets();
  const tags = interests.slice(0, 3);

  return (
    <View>
      <View style={[styles.cover, { height: COVER + insets.top }]}>
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
            accessibilityLabel="Your cover photo"
          />
        ) : (
          <LinearGradient
            colors={[colors.accent, colors.primarySoft]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            <View
              style={[styles.cloud, { top: insets.top + 50, left: -40, width: 150, height: 60 }]}
            />
            <View
              style={[styles.cloud, { top: insets.top + 24, right: -30, width: 130, height: 54 }]}
            />
            <View
              style={[styles.cloud, { top: insets.top + 130, left: 120, width: 110, height: 44 }]}
            />
            <Sticker
              style={{ left: 36, top: insets.top + 96, transform: [{ rotate: '-10deg' }] }}
              icon={Sun}
              tint={colors.sparkleGold}
            />
            <Sticker
              style={{ right: 40, top: insets.top + 70, transform: [{ rotate: '9deg' }] }}
              icon={Heart}
              tint={colors.sparkleCoral}
              filled
            />
            <Sparkle
              size={18}
              color="sparkleGold"
              style={{ position: 'absolute', left: '42%', top: insets.top + 40 }}
            />
            <Sparkle
              size={12}
              color="sparkleCoral"
              style={{ position: 'absolute', right: '24%', top: insets.top + 150 }}
            />
          </LinearGradient>
        )}

        <View style={[styles.settings, { top: insets.top + spacing.xs }]}>
          <IconButton
            icon={Settings}
            appearance="float"
            accessibilityLabel="Settings and privacy"
            onPress={() => router.push('/settings')}
          />
        </View>
        <Tappable
          onPress={onChangeCover}
          accessibilityLabel={coverUri ? 'Change cover photo' : 'Add a cover photo'}
          style={[styles.coverButton, shadows.card]}
        >
          <ImagePlus size={15} color={colors.text} strokeWidth={2} />
          <AppText variant="label">{coverUri ? 'Change cover' : 'Add cover'}</AppText>
        </Tappable>
      </View>

      <View style={styles.body}>
        <View style={styles.avatarRing}>
          <Avatar size={AVATAR} />
        </View>

        <AppText style={styles.name} align="center" numberOfLines={1}>
          {name}
        </AppText>

        {bio ? (
          <AppText color="textSecondary" align="center" style={styles.bio}>
            {bio}
          </AppText>
        ) : (
          <Tappable
            onPress={onEditProfile}
            accessibilityLabel="Add a bio"
            hitSlop={8}
            style={styles.inline}
          >
            <Pencil size={14} color={colors.primaryInk} strokeWidth={2} />
            <AppText variant="link" color="primaryInk">
              Add a bio
            </AppText>
          </Tappable>
        )}

        {bioLink && (
          <Tappable
            onPress={() => Linking.openURL(bioLink).catch(() => {})}
            accessibilityRole="link"
            accessibilityLabel={`Open ${displayBioLink(bioLink)}`}
            hitSlop={8}
            style={styles.inline}
          >
            <Link size={14} color={colors.primaryInk} strokeWidth={2} />
            <AppText variant="link" color="primaryInk" numberOfLines={1} style={styles.shrink}>
              {displayBioLink(bioLink)}
            </AppText>
          </Tappable>
        )}

        <View style={styles.tags}>
          <Tappable
            onPress={() => router.push('/area')}
            accessibilityLabel={area ? `Around ${area}. Change area` : 'Set your area'}
            style={styles.tag}
          >
            <MapPin size={13} color={colors.primaryInk} strokeWidth={2} />
            <AppText variant="label" numberOfLines={1} style={styles.shrink}>
              {area ?? 'Set your area'}
            </AppText>
          </Tappable>
          {tags.map((t, i) => (
            <View key={t} style={styles.tag}>
              <View style={[styles.dot, { backgroundColor: DOTS[i % DOTS.length] }]} />
              <AppText variant="label" numberOfLines={1} style={styles.shrink}>
                {t}
              </AppText>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button
            label="Edit profile"
            variant="secondary"
            size="sm"
            style={styles.flex}
            onPress={onEditProfile}
          />
          <Button
            label="Sign up"
            size="sm"
            style={styles.flex}
            onPress={() => router.push({ pathname: '/soon', params: { title: 'Sign up' } })}
          />
        </View>
      </View>
    </View>
  );
}

/** A white, slightly tilted "sticker" on the empty cover. */
function Sticker({
  style,
  icon: Icon,
  tint,
  filled = false,
}: {
  style: ViewStyle;
  icon: LucideIcon;
  tint: string;
  filled?: boolean;
}) {
  return (
    <View style={[styles.sticker, shadows.card, style]}>
      <Icon size={24} color={tint} fill={filled ? tint : 'none'} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { overflow: 'hidden', backgroundColor: colors.primarySoft },
  cloud: {
    position: 'absolute',
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    opacity: 0.35,
  },
  sticker: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: radii.card,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settings: { position: 'absolute', right: layout.screenPadding },
  coverButton: {
    position: 'absolute',
    right: layout.screenPadding,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  body: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.md,
    marginTop: -AVATAR / 2,
  },
  avatarRing: {
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.white,
    ...shadows.float,
  },
  name: {
    fontFamily: fonts.display.bold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.text,
    letterSpacing: -0.4,
  },
  bio: { maxWidth: 320 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%' },
  shrink: { flexShrink: 1 },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: 4,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 200,
  },
  dot: { width: 8, height: 8, borderRadius: radii.pill },
  actions: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'stretch', marginTop: spacing.xs },
  flex: { flex: 1 },
});
