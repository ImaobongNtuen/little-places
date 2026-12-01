import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { Plus } from '@/components/ui/icons';
import { seedImages } from '@/data/seed/images';
import { colors, radii, spacing } from '@/theme';

/** Empty Memories: a fanned stack of photos, one line of encouragement, one button. */
export function EmptyMemories({ onStart }: { onStart: () => void }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.stack} accessible={false}>
        <Image source={seedImages.garden} style={[styles.card, styles.back1]} contentFit="cover" />
        <Image
          source={seedImages.beachSunset}
          style={[styles.card, styles.back2]}
          contentFit="cover"
        />
        <Image source={seedImages.picnic} style={[styles.card, styles.front]} contentFit="cover" />
      </View>
      <AppText variant="section" align="center" style={styles.title}>
        It starts with a little memory
      </AppText>
      <AppText color="textSecondary" align="center">
        Log one and we’ll start your first album. It stays private unless you share it.
      </AppText>
      <Button label="Log your first memory" icon={Plus} onPress={onStart} style={styles.button} />
    </View>
  );
}

const shadow = { boxShadow: '0px 10px 24px 0px rgba(23, 58, 94, 0.16)' };

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: spacing.xl, paddingHorizontal: spacing.md, gap: 6 },
  stack: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  card: {
    position: 'absolute',
    width: 150,
    height: 200,
    borderRadius: radii.card + 4,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.surface,
    ...shadow,
  },
  back1: { transform: [{ translateX: -48 }, { translateY: -14 }, { rotate: '-12deg' }] },
  back2: { transform: [{ translateX: 52 }, { translateY: -6 }, { rotate: '9deg' }] },
  front: { transform: [{ translateY: 22 }, { rotate: '-2deg' }] },
  title: { fontSize: 22, lineHeight: 28 },
  button: { alignSelf: 'center', marginTop: spacing.md },
});
