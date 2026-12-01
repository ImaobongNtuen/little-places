import { StyleSheet, View } from 'react-native';

import { fonts } from '@/theme';

import { AppText } from './AppText';
import { Sparkle } from './Decor';

export function Logo() {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="header"
      accessibilityLabel="Little Places"
    >
      <AppText variant="h2" style={styles.word}>
        little places
      </AppText>
      <Sparkle size={14} style={styles.sparkle} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  word: { fontFamily: fonts.heading.bold, letterSpacing: -0.3 },
  sparkle: { marginLeft: 2, marginTop: -2 },
});
