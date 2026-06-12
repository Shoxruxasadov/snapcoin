import React from 'react';
import { Pressable, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { CameraIcon, CollectionTabIcon, HomeTabIcon } from './icons';

const ACTIVE_FILL = 'rgba(14,91,67,0.12)';

export function TabBar() {
  const insets = useSafeAreaInsets();
  const screen = useApp((s) => s.screen);
  const goHome = useApp((s) => s.go);
  const goScan = useApp((s) => s.goScan);

  const homeActive = screen === 'home';
  const collActive = screen === 'collection';

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <BlurView intensity={40} tint="light" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View
        style={{
          backgroundColor: 'rgba(255,255,255,0.86)',
          borderTopWidth: 1,
          borderTopColor: '#EAECEF',
          paddingTop: 10,
          paddingHorizontal: 28,
          paddingBottom: Math.max(insets.bottom, 16) + 4,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable onPress={() => goHome('home')} style={{ alignItems: 'center', gap: 4, width: 72 }}>
          <HomeTabIcon color={homeActive ? C.emerald : C.faint} fill={homeActive ? ACTIVE_FILL : 'none'} />
          <Txt size={11} w={700} color={homeActive ? C.emerald : C.faint}>
            Home
          </Txt>
        </Pressable>
        <Pressable
          onPress={goScan}
          style={({ pressed }) => ({
            width: 62,
            height: 62,
            borderRadius: 31,
            backgroundColor: pressed ? C.emeraldPressed : C.emerald,
            boxShadow: '0 10px 22px rgba(14,91,67,0.4)',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -28,
          })}
        >
          <CameraIcon color="#FFFFFF" width={26} height={23} />
        </Pressable>
        <Pressable onPress={() => goHome('collection')} style={{ alignItems: 'center', gap: 4, width: 72 }}>
          <CollectionTabIcon color={collActive ? C.emerald : C.faint} fill={collActive ? ACTIVE_FILL : 'none'} />
          <Txt size={11} w={700} color={collActive ? C.emerald : C.faint}>
            Collection
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}
