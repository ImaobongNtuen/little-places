import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';

import { User } from './icons';

type Props = {
  uri?: string | null;
  size?: number;
};

/** Round profile photo; guests get a soft blush circle with a person icon. */
export function Avatar({ uri, size = 40 }: Props) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[styles.ring, box]}>
      {uri ? (
        <Image source={{ uri }} style={box} contentFit="cover" transition={150} />
      ) : (
        <User size={size * 0.5} color={colors.garnetDeep} strokeWidth={1.8} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    backgroundColor: colors.blush,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
