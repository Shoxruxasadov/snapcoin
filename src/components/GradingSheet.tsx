import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { LockIcon } from './icons';

const SHEET_EASING = Easing.bezier(0.2, 0.9, 0.3, 1);

function ScoreBar({ label, verdict, verdictColor, pct, colors }: {
  label: string;
  verdict: string;
  verdictColor: string;
  pct: number;
  colors: [string, string];
}) {
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 }}>
        <Txt size={13.5} w={700} color={C.slate}>{label}</Txt>
        <Txt size={13.5} w={700} color={verdictColor}>{verdict}</Txt>
      </View>
      <View style={{ height: 7, borderRadius: 100, backgroundColor: C.divider, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', borderRadius: 100, overflow: 'hidden' }}>
          <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

export function GradingSheet() {
  const insets = useSafeAreaInsets();
  const coin = useApp((s) => s.currentCoin);
  const closeGrading = useApp((s) => s.closeGrading);
  const openPaywallFromGrading = useApp((s) => s.openPaywallFromGrading);

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 }}>
      <Animated.View entering={FadeIn.duration(200)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Pressable onPress={closeGrading} style={{ flex: 1, backgroundColor: 'rgba(19,28,43,0.45)' }} />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(320).easing(SHEET_EASING)}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingTop: 14,
          paddingHorizontal: 22,
          paddingBottom: Math.max(insets.bottom, 32) + 12,
        }}
      >
        <View style={{ width: 40, height: 4.5, borderRadius: 100, backgroundColor: '#DCE1E7', alignSelf: 'center', marginBottom: 18 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt size={21} w={800} ls={-0.3}>Grade estimate</Txt>
          <View style={{ backgroundColor: C.emeraldBg, borderRadius: 100, paddingVertical: 6, paddingHorizontal: 14 }}>
            <Txt size={15} w={800} color={C.emerald}>{coin?.grade ?? '—'}</Txt>
          </View>
        </View>
        <Txt size={13.5} w={500} color={C.faint} style={{ marginTop: 4 }}>
          From your photos · about-uncirculated range
        </Txt>
        <View style={{ gap: 14, marginTop: 22 }}>
          <ScoreBar label="Strike" verdict="Sharp" verdictColor={C.emerald} pct={82} colors={['#0E5B43', '#2E8B6B']} />
          <ScoreBar label="Luster" verdict="Strong" verdictColor={C.emerald} pct={71} colors={['#0E5B43', '#2E8B6B']} />
          <ScoreBar label="Surface" verdict="Minor marks" verdictColor={C.gold} pct={58} colors={['#C8932B', '#E5C982']} />
        </View>
        <View
          style={{
            marginTop: 22,
            borderRadius: 16,
            backgroundColor: C.goldBg,
            borderWidth: 1,
            borderColor: C.goldBorder,
            paddingVertical: 14,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <LockIcon />
          <Txt size={13} w={600} color={C.goldInk} lh={1.4} style={{ flex: 1 }}>
            Precise numeric grading (MS-60 to MS-70) is a Premium feature
          </Txt>
        </View>
        <Pressable
          onPress={openPaywallFromGrading}
          style={({ pressed }) => ({
            marginTop: 14,
            height: 54,
            borderRadius: 27,
            backgroundColor: pressed ? '#1F2C40' : C.ink,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Txt size={16} w={700} color="#FFFFFF">Unlock precise grading</Txt>
        </Pressable>
      </Animated.View>
    </View>
  );
}
