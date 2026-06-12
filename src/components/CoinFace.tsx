import React, { ReactNode, useId } from 'react';
import { View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

interface CoinFaceProps {
  size: number;
  colors: readonly [string, string, string];
  /** inner white highlight ring width (CSS inset 0 0 0 N rgba(255,255,255,x)) */
  ring?: number;
  ringOpacity?: number;
  /** subtle inner shading toward the bottom edge */
  shade?: boolean;
  /** outer drop shadow, CSS boxShadow string */
  shadow?: string;
  rotate?: number;
  style?: ViewStyle;
  children?: ReactNode;
}

/**
 * Placeholder coin from the design: radial-gradient(circle at 35% 30%, c0, c1 55%, c2 100%)
 * with an inset white ring highlight. Real photography drops in later.
 */
export function CoinFace({
  size,
  colors,
  ring = Math.max(2.5, size * 0.05),
  ringOpacity = 0.35,
  shade = false,
  shadow,
  rotate,
  style,
  children,
}: CoinFaceProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const r = size / 2;
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: r,
          ...(shadow ? { boxShadow: shadow } : null),
          ...(rotate ? { transform: [{ rotate: `${rotate}deg` }] } : null),
        },
        style,
      ]}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id={`face${id}`} cx="35%" cy="30%" r="90%">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="0.55" stopColor={colors[1]} />
            <Stop offset="1" stopColor={colors[2]} />
          </RadialGradient>
          <LinearGradient id={`shade${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.55" stopColor="#000000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.14} />
          </LinearGradient>
        </Defs>
        <Circle cx={r} cy={r} r={r} fill={`url(#face${id})`} />
        {shade ? <Circle cx={r} cy={r} r={r} fill={`url(#shade${id})`} /> : null}
        <Circle
          cx={r}
          cy={r}
          r={r - ring / 2}
          stroke="#FFFFFF"
          strokeOpacity={ringOpacity}
          strokeWidth={ring}
          fill="none"
        />
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}
