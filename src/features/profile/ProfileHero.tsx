import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Avatar, Button, IconButton, LogoMark, Sparkle, Tappable } from '@/components/ui';
import {
  Camera,
  Heart,
  MapPin,
  Pencil,
  Settings,
  Sun,
  type LucideIcon,
} from '@/components/ui/icons';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

type Count = { value: number; label: string; onPress: () => void };

type Props = {
  name: string;
  bio: string;
  area: string | null;
  interests: string[];
  counts: Count[];
  onEditBio: () => void;
};

const AVATAR = 124;
const DOTS = [colors.accent, colors.sparkleCoral, colors.sparkleGold, colors.primaryInk] as const;

/**
 * Sky-blue profile header: soft clouds, a few playful stickers around a big photo, then name,
 * counts, bio and little tags (area + interests). Decorative bits are hidden from screen readers.
 */
export function ProfileHero({ name, bio, area, interests, counts, onEditBio }: Props) {
  const insets = useSafeAreaInsets();
  const tags = interests.slice(0, 3);

  return (
    <LinearGradient
      colors={[colors.accent, colors.primarySoft, colors.bg]}
      locations={[0, 0.55, 1]}
      style={[styles.wrap, { paddingTop: insets.top + spacing.xs }]}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        <View style={[styles.cloud, { top: insets.top + 70, left: -40, width: 150, height: 60 }]} />
        <View
          style={[styles.cloud, { top: insets.top + 40, right: -30, width: 130, height: 54 }]}
        />
        <View
          style={[styles.cloud, { top: insets.top + 190, right: 10, width: 110, height: 44 }]}
        />
      </View>

      <View style={styles.topBar}>
        <View style={styles.side} />
        <AppText style={styles.title} accessibilityRole="header">
          Profile
        </AppText>
        <View style={styles.side}>
          <IconButton
            icon={Settings}
            appearance="float"
            accessibilityLabel="Settings and privacy"
            onPress={() => router.push('/settings')}
          />
        </View>
      </View>

      <View style={styles.stage}>
        <Sticker style={{ left: 28, top: 8, transform: [{ rotate: '-12deg' }] }}>
          <LogoMark size={30} />
        </Sticker>
        <Sticker
          style={{ right: 34, top: 0, transform: [{ rotate: '10deg' }] }}
          icon={Sun}
          tint={colors.sparkleGold}
        />
        <Sticker
          style={{ left: 18, bottom: 18, transform: [{ rotate: '8deg' }] }}
          icon={Camera}
          tint={colors.primaryInk}
        />
        <Sticker
          style={{ right: 22, bottom: 26, transform: [{ rotate: '-8deg' }] }}
          icon={Heart}
          tint={colors.sparkleCoral}
          filled
        />
        <Sparkle
          size={18}
          color="sparkleGold"
          style={{ position: 'absolute', left: '36%', top: 4 }}
        />
        <Sparkle
          size={12}
          color="sparkleCoral"
          style={{ position: 'absolute', right: '30%', bottom: 6 }}
        />

        <View style={styles.avatarRing}>
          <Avatar size={AVATAR} />
        </View>
      </View>

      <AppText style={styles.name} align="center" numberOfLines={1}>
        {name}
      </AppText>

      <View style={styles.counts}>
        {counts.map((c) => (
          <Tappable
            key={c.label}
            onPress={c.onPress}
            accessibilityLabel={`${c.value} ${c.label}`}
            hitSlop={8}
          >
            <AppText color="textSecondary">
              <AppText variant="bodyStrong">{c.value}</AppText> {c.label}
            </AppText>
          </Tappable>
        ))}
      </View>

      {bio ? (
        <Tappable onPress={onEditBio} accessibilityLabel={`Bio: ${bio}. Edit`} style={styles.bio}>
          <AppText color="textSecondary" align="center">
            {bio}
          </AppText>
        </Tappable>
      ) : (
        <Tappable
          onPress={onEditBio}
          accessibilityLabel="Add a bio"
          hitSlop={8}
          style={styles.addBio}
        >
          <Pencil size={14} color={colors.primaryInk} strokeWidth={2} />
          <AppText variant="link" color="primaryInk">
            Add a bio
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
          <AppText variant="label" numberOfLines={1} style={styles.tagText}>
            {area ?? 'Set your area'}
          </AppText>
        </Tappable>
        {tags.map((t, i) => (
          <View key={t} style={styles.tag}>
            <View style={[styles.dot, { backgroundColor: DOTS[i % DOTS.length] }]} />
            <AppText variant="label" numberOfLines={1} style={styles.tagText}>
              {t}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          label={bio ? 'Edit bio' : 'Add bio'}
          variant="secondary"
          size="sm"
          style={styles.flex}
          onPress={onEditBio}
        />
        <Button
          label="Sign up"
          size="sm"
          style={styles.flex}
          onPress={() => router.push({ pathname: '/soon', params: { title: 'Sign up' } })}
        />
      </View>
    </LinearGradient>
  );
}

/** A white, slightly tilted "sticker" with an icon (or any child), like a laptop sticker. */
function Sticker({
  style,
  icon: Icon,
  tint,
  filled = false,
  children,
}: {
  style: ViewStyle;
  icon?: LucideIcon;
  tint?: string;
  filled?: boolean;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.sticker, shadows.card, style]} accessible={false} pointerEvents="none">
      {Icon ? (
        <Icon size={26} color={tint} fill={filled ? tint : 'none'} strokeWidth={2} />
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  cloud: {
    position: 'absolute',
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    opacity: 0.35,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  side: { width: 44, alignItems: 'flex-end' },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.display.bold,
    fontSize: 22,
    lineHeight: 27,
    color: colors.white,
  },
  stage: {
    alignSelf: 'stretch',
    height: AVATAR + 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.white,
    ...shadows.float,
  },
  sticker: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: radii.card,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.display.bold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.text,
    letterSpacing: -0.4,
  },
  counts: { flexDirection: 'row', gap: spacing.md },
  bio: { maxWidth: 320 },
  addBio: { flexDirection: 'row', alignItems: 'center', gap: 6 },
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
  tagText: { flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: radii.pill },
  actions: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'stretch', marginTop: spacing.xs },
  flex: { flex: 1 },
});
