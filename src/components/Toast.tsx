import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { CheckBoldIcon } from './icons';

export function Toast() {
  const toast = useApp((s) => s.toast);
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 118, zIndex: 60, alignItems: 'center' }}>
      <Animated.View
        entering={FadeInUp.duration(250)}
        style={{
          backgroundColor: C.ink,
          borderRadius: 100,
          paddingVertical: 11,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          boxShadow: '0 12px 28px rgba(19,28,43,0.35)',
        }}
      >
        <CheckBoldIcon color={C.mint} width={12} height={10} />
        <Txt size={14} w={600} color="#FFFFFF">
          {toast}
        </Txt>
      </Animated.View>
    </View>
  );
}
