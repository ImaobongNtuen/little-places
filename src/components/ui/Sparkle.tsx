import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, type ColorName } from '@/theme';

type Props = {
  size?: number;
  color?: ColorName;
  style?: StyleProp<ViewStyle>;
};

/** 4-point sparkle. Decorative only, hidden from screen readers. */
export function Sparkle({ size = 16, color = 'sparkleGold', style }: Props) {
  return (
    <View
      style={style}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 0C12.9 6.3 17.7 11.1 24 12 17.7 12.9 12.9 17.7 12 24 11.1 17.7 6.3 12.9 0 12 6.3 11.1 11.1 6.3 12 0Z"
          fill={colors[color]}
        />
      </Svg>
    </View>
  );
}

/** The coral + gold pair that sits beside page titles. */
export function TitleSparkles() {
  return (
    <View style={{ width: 26, height: 30 }} pointerEvents="none" accessible={false}>
      <Sparkle size={16} color="sparkleGold" style={{ position: 'absolute', left: 0, top: 10 }} />
      <Sparkle size={10} color="sparkleCoral" style={{ position: 'absolute', left: 14, top: 0 }} />
    </View>
  );
}
