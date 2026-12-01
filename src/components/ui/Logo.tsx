import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/theme';

import { AppText } from './AppText';

type MarkProps = {
  size?: number;
  /** 'brand' = garnet pin on light backgrounds; 'light' = white pin on garnet. */
  tone?: 'brand' | 'light';
  /** Drop the fine latitude lines at small sizes. */
  simple?: boolean;
};

/** The Little Places mark: a map pin with a globe in its head and a gold sparkle. */
export function LogoMark({ size = 30, tone = 'brand', simple = false }: MarkProps) {
  const pin = tone === 'brand' ? colors.garnetDeep : colors.white;
  const globe = tone === 'brand' ? colors.peach : colors.garnet;
  const stroke = simple ? 2.8 : 2.1;
  return (
    <Svg width={(size * 52) / 60} height={size} viewBox="0 0 52 60">
      <Path
        d="M26 3C15 3 6 11.8 6 22.8 6 37 23.6 54.8 24.6 55.8a2 2 0 0 0 2.8 0C28.4 54.8 46 37 46 22.8 46 11.8 37 3 26 3Z"
        fill={pin}
      />
      <Circle cx={26} cy={22.5} r={12} stroke={globe} strokeWidth={stroke} fill="none" />
      <Ellipse cx={26} cy={22.5} rx={5.2} ry={12} stroke={globe} strokeWidth={stroke} fill="none" />
      <Path
        d={simple ? 'M14 22.5h24' : 'M14 22.5h24M15.8 16.5h20.4M15.8 28.5h20.4'}
        stroke={globe}
        strokeWidth={stroke}
      />
      <Path
        d="M45 0c.35 3.3 1.7 4.65 5 5c-3.3.35-4.65 1.7-5 5c-.35-3.3-1.7-4.65-5-5c3.3-.35 4.65-1.7 5-5Z"
        fill={colors.sparkleGold}
      />
    </Svg>
  );
}

/** Header lockup: mark + "Little Places" wordmark. */
export function Logo() {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="header"
      accessibilityLabel="Little Places"
    >
      <LogoMark size={30} simple />
      <AppText variant="wordmark" color="garnetDeep">
        Little Places
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
