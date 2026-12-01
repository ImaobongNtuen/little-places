import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, type ColorName } from '@/theme';

type SparkleProps = {
  size?: number;
  color?: ColorName;
  style?: StyleProp<ViewStyle>;
};

/** 4-point sparkle. Decorative only, hidden from screen readers. */
export function Sparkle({ size = 18, color = 'garnet', style }: SparkleProps) {
  return (
    <View
      style={style}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 0C12.9 6.3 17.7 11.1 24 12C17.7 12.9 12.9 17.7 12 24C11.1 17.7 6.3 12.9 0 12C6.3 11.1 11.1 6.3 12 0Z"
          fill={colors[color]}
        />
      </Svg>
    </View>
  );
}

type CloudCircleProps = {
  size: number;
  color?: ColorName;
  style?: StyleProp<ViewStyle>;
};

/** Soft background circle placed behind hero cards and illustrations. */
export function CloudCircle({ size, color = 'cloud', style }: CloudCircleProps) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[color] },
        style,
      ]}
    />
  );
}
