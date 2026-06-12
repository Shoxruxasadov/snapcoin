import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COIN_GRADIENTS } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useActivatePremium } from '../data/hooks';
import { Plan, useApp } from '../state/store';
import { CoinFace } from './CoinFace';
import { CheckIcon, CloseIcon } from './icons';

const PERKS = [
  'Unlimited identifications',
  'Precise numeric grading',
  'Live price tracking on your collection',
  'Cancel anytime from the app',
];

function PlanCard({ plan, title, sub, flex }: { plan: Plan; title: string; sub: string; flex: number }) {
  const selected = useApp((s) => s.plan === plan);
  const pickPlan = useApp((s) => s.pickPlan);
  return (
    <Pressable
      onPress={() => pickPlan(plan)}
      style={{
        flex,
        borderRadius: 18,
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: selected ? C.goldPale : '#FFFFFF',
        borderWidth: 2,
        borderColor: selected ? C.gold : C.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt size={16} w={800}>{title}</Txt>
        {selected ? (
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <CheckIcon color="#FFFFFF" width={10} height={8} />
          </View>
        ) : null}
      </View>
      <Txt size={13} w={600} color={C.faint} style={{ marginTop: 3 }}>{sub}</Txt>
    </Pressable>
  );
}

export function Paywall() {
  const insets = useSafeAreaInsets();
  const plan = useApp((s) => s.plan);
  const session = useApp((s) => s.session);
  const closePaywall = useApp((s) => s.closePaywall);
  const goAuth = useApp((s) => s.goAuth);
  const showToast = useApp((s) => s.showToast);
  const activate = useActivatePremium();

  const startPlan = () => {
    if (!session) {
      closePaywall();
      goAuth();
      showToast('Create an account to start Premium');
      return;
    }
    if (activate.isPending) return;
    activate.mutate(undefined, {
      onSuccess: () => {
        closePaywall();
        showToast(plan === 'trial' ? '7-day trial started' : 'Premium activated');
      },
      onError: (e) => showToast(e instanceof Error ? e.message : 'Could not start Premium'),
    });
  };

  return (
    <Animated.View
      entering={SlideInDown.duration(320).easing(Easing.bezier(0.2, 0.9, 0.3, 1))}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}
    >
      <LinearGradient
        colors={[C.bgWarm, C.bg]}
        locations={[0, 0.55]}
        style={{
          flex: 1,
          paddingTop: insets.top + 8,
          paddingHorizontal: 24,
          paddingBottom: Math.max(insets.bottom, 28) + 12,
        }}
      >
        <View style={{ alignItems: 'flex-end' }}>
          <Pressable
            onPress={closePaywall}
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: pressed ? '#E0E4E9' : '#EDEFF2',
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <CloseIcon color={C.muted} width={12} height={12} />
          </Pressable>
        </View>

        {/* coin trio */}
        <View style={{ alignItems: 'center', marginTop: 6 }}>
          <View style={{ width: 150, height: 96 }}>
            <CoinFace
              size={64}
              colors={COIN_GRADIENTS.silver.colors}
              ring={3.5}
              ringOpacity={0.4}
              rotate={-10}
              shadow="0 8px 18px rgba(19,28,43,0.18)"
              style={{ position: 'absolute', left: 0, top: 18 }}
            />
            <CoinFace
              size={58}
              colors={COIN_GRADIENTS.copper.colors}
              ring={3}
              ringOpacity={0.3}
              rotate={12}
              shadow="0 8px 18px rgba(19,28,43,0.18)"
              style={{ position: 'absolute', right: 0, top: 22 }}
            />
            <CoinFace
              size={82}
              colors={COIN_GRADIENTS.goldBright.colors}
              ring={4}
              shadow="0 12px 26px rgba(151,117,31,0.35)"
              style={{ position: 'absolute', left: 34, top: 0 }}
            >
              <Txt size={20} w={800} color="#5C4715">PRO</Txt>
            </CoinFace>
          </View>
        </View>

        <Txt size={27} w={800} ls={-0.5} center style={{ marginTop: 18 }}>
          Try Premium free
        </Txt>

        <View style={{ gap: 9, marginTop: 18, alignSelf: 'center', width: '100%', maxWidth: 310 }}>
          {PERKS.map((perk) => (
            <View key={perk} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.goldBg, alignItems: 'center', justifyContent: 'center' }}>
                <CheckIcon color={C.goldDeep} />
              </View>
              <Txt size={14.5} w={600} color={C.slate}>{perk}</Txt>
            </View>
          ))}
        </View>

        <View style={{ flex: 1 }} />

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <PlanCard plan="trial" title="Free" sub="7 days, then $29.99/yr" flex={1.2} />
          <PlanCard plan="monthly" title="Monthly" sub="$2.99/month" flex={1} />
        </View>

        <Txt size={13} w={600} color={C.faint} center style={{ marginTop: 14 }}>
          {plan === 'trial'
            ? 'Free for 7 days, then $29.99/year. Cancel anytime.'
            : '$2.99/month, billed monthly. Cancel anytime.'}
        </Txt>

        <Pressable
          onPress={startPlan}
          style={({ pressed }) => ({
            marginTop: 10,
            height: 56,
            borderRadius: 28,
            backgroundColor: pressed ? '#B5831F' : C.gold,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 24px rgba(200,147,43,0.35)',
          })}
        >
          <Txt size={17} w={800} color="#FFFFFF">
            {plan === 'trial' ? 'Start free trial' : 'Subscribe monthly'}
          </Txt>
        </Pressable>

        <Pressable onPress={closePaywall} style={{ marginTop: 14 }}>
          {({ pressed }) => (
            <Txt size={14.5} w={600} color={pressed ? C.muted : C.faint} center>
              Maybe later
            </Txt>
          )}
        </Pressable>
      </LinearGradient>
    </Animated.View>
  );
}
