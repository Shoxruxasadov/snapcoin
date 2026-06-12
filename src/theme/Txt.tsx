import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

export type FontWeight = 400 | 500 | 600 | 700 | 800;

export const FONT: Record<FontWeight, string> = {
  400: 'AlbertSans_400Regular',
  500: 'AlbertSans_500Medium',
  600: 'AlbertSans_600SemiBold',
  700: 'AlbertSans_700Bold',
  800: 'AlbertSans_800ExtraBold',
};

interface TxtProps extends TextProps {
  size?: number;
  w?: FontWeight;
  color?: string;
  /** letter-spacing in px */
  ls?: number;
  /** unitless line-height multiplier (CSS-style) */
  lh?: number;
  center?: boolean;
  upper?: boolean;
  style?: TextStyle | TextStyle[];
}

export function Txt({
  size = 14,
  w = 400,
  color = '#131C2B',
  ls,
  lh,
  center,
  upper,
  style,
  children,
  ...rest
}: TxtProps) {
  const base: TextStyle = {
    fontFamily: FONT[w],
    fontSize: size,
    color,
    ...(ls !== undefined ? { letterSpacing: ls } : null),
    ...(lh !== undefined ? { lineHeight: Math.round(lh * size) } : null),
    ...(center ? { textAlign: 'center' as const } : null),
    ...(upper ? { textTransform: 'uppercase' as const } : null),
  };
  return (
    <Text {...rest} style={[base, ...(Array.isArray(style) ? style : style ? [style] : [])]}>
      {children}
    </Text>
  );
}
