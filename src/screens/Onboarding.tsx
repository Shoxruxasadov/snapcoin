import React, { ReactNode, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COIN_GRADIENTS } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { CoinFace } from '../components/CoinFace';
import { CheckIcon } from '../components/icons';

const FEATURES = [
  '150,000+ coins from 190 countries',
  'Instant value & grade estimates',
  'Your collection, valued like a portfolio',
];

/** csPulse: scale 1 → 1.06, opacity 1 → 0.85, 5s ease-in-out infinite */
function Pulse({ delay, children, style }: { delay: number; children: ReactNode; style?: object }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
      ),
    );
  }, [delay, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + t.value * 0.06 }],
    opacity: 1 - t.value * 0.15,
  }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

export function Onboarding() {
  const insets = useSafeAreaInsets();
  const goAuth = useApp((s) => s.goAuth);
  const skipToHome = useApp((s) => s.skipToHome);

  return (
    <LinearGradient
      colors={[C.bgWarm, C.bg]}
      locations={[0, 0.6]}
      style={{ flex: 1, paddingTop: insets.top + 30, paddingHorizontal: 28, paddingBottom: Math.max(insets.bottom, 28) + 12 }}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {/* coin trio */}
        <View style={{ width: 230, height: 200, marginBottom: 34 }}>
          <Pulse delay={0} style={{ position: 'absolute', left: 6, top: 38 }}>
            <CoinFace
              size={108}
              colors={COIN_GRADIENTS.silver.colors}
              ring={6}
              ringOpacity={0.4}
              rotate={-12}
              shadow="0 14px 30px rgba(19,28,43,0.18)"
            >
              <Txt size={26} w={800} color={COIN_GRADIENTS.silver.ink}>2s</Txt>
            </CoinFace>
          </Pulse>
          <Pulse delay={800} style={{ position: 'absolute', right: 0, top: 64 }}>
            <CoinFace
              size={92}
              colors={COIN_GRADIENTS.copper.colors}
              ring={5}
              ringOpacity={0.3}
              rotate={14}
              shadow="0 14px 30px rgba(19,28,43,0.18)"
            >
              <Txt size={22} w={800} color={COIN_GRADIENTS.copper.ink}>1¢</Txt>
            </CoinFace>
          </Pulse>
          <Pulse delay={400} style={{ position: 'absolute', left: 46, top: 0 }}>
            <CoinFace
              size={138}
              colors={COIN_GRADIENTS.goldBright.colors}
              ring={7}
              shadow="0 20px 40px rgba(151,117,31,0.35)"
            >
              <Txt size={34} w={800} color="#5C4715">$1</Txt>
            </CoinFace>
          </Pulse>
        </View>

        <Txt size={34} w={800} ls={-0.8} lh={1.15} center>
          Know any coin in a snap
        </Txt>
        <Txt size={16} color={C.muted} lh={1.5} center style={{ marginTop: 14, maxWidth: 300 }}>
          Point your camera at a coin to identify it, estimate its grade, and track what your collection is worth.
        </Txt>

        <View style={{ gap: 10, marginTop: 30, width: '100%', maxWidth: 300 }}>
          {FEATURES.map((f) => (
            <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.emeraldBg, alignItems: 'center', justifyContent: 'center' }}>
                <CheckIcon />
              </View>
              <Txt size={14.5} w={600} color={C.slate}>{f}</Txt>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 14, paddingBottom: 12 }}>
        <Pressable
          onPress={goAuth}
          style={({ pressed }) => ({
            height: 56,
            borderRadius: 28,
            backgroundColor: pressed ? C.emeraldPressed : C.emerald,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(14,91,67,0.3)',
          })}
        >
          <Txt size={17} w={700} color="#FFFFFF">Get started</Txt>
        </Pressable>
        <Pressable onPress={skipToHome}>
          {({ pressed }) => (
            <Txt size={15} w={600} color={pressed ? C.muted : C.faint} center>
              I'll explore first
            </Txt>
          )}
        </Pressable>
      </View>
    </LinearGradient>
  );
}
