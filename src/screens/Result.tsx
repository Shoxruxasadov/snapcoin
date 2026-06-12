import React, { ReactNode, useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Line, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useAddToCollection, useUserCoins } from '../data/hooks';
import { paletteOf } from '../data/types';
import { useApp } from '../state/store';
import { CoinFace } from '../components/CoinFace';
import {
  BackIcon,
  CameraIcon,
  CheckBoldIcon,
  ChevronRightIcon,
  DotsIcon,
  GradeFrameIcon,
  PencilIcon,
  PlusIcon,
  TrendUpIcon,
} from '../components/icons';

const CHART_LINE = 'M0 92 C30 88 52 84 78 80 C104 76 122 66 150 62 C178 58 200 52 232 44 C262 37 292 30 320 24';
const CHART_FILL = `${CHART_LINE} L320 110 L0 110 Z`;
const CHART_YEARS = ['2021', '2022', '2023', '2024', '2025', '2026'];

function Card({ delay, children, style }: { delay: number; children: ReactNode; style?: object }) {
  return (
    <Animated.View
      entering={FadeInUp.duration(400).delay(delay)}
      style={[
        {
          marginTop: 12,
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: C.border,
          padding: 18,
          boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ borderRadius: 14, backgroundColor: C.bg, paddingVertical: 12, paddingHorizontal: 14 }}>
      <Txt size={15.5} w={800}>{value || '—'}</Txt>
      <Txt size={12} w={600} color={C.faint} style={{ marginTop: 2 }}>{label}</Txt>
    </View>
  );
}

function DesignSide({ side, text, lettering }: { side: string; text: string; lettering: string }) {
  return (
    <View>
      <Txt size={12} w={700} ls={0.6} upper color={C.gold}>{side}</Txt>
      <Txt size={14} color={C.slate} lh={1.55} style={{ marginTop: 5 }}>{text}</Txt>
      <Txt size={12.5} w={700} color={C.faint} ls={0.3} style={{ marginTop: 5 }}>{lettering}</Txt>
    </View>
  );
}

export function Result() {
  const insets = useSafeAreaInsets();
  const coin = useApp((s) => s.currentCoin);
  const session = useApp((s) => s.session);
  const goBack = useApp((s) => s.goBack);
  const goAuth = useApp((s) => s.goAuth);
  const goScan = useApp((s) => s.goScan);
  const openGrading = useApp((s) => s.openGrading);
  const showToast = useApp((s) => s.showToast);
  const userCoins = useUserCoins();
  const addMutation = useAddToCollection();

  useEffect(() => {
    if (!coin) goBack();
  }, [coin, goBack]);

  if (!coin) return null;

  const palette = paletteOf(coin.palette);
  const collected =
    coin.source === 'user'
      ? coin.inCollection
      : (userCoins.data ?? []).some((c) => c.inCollection && c.name === coin.name);

  const onAdd = () => {
    if (!session) {
      showToast('Sign in to build your collection');
      goAuth();
      return;
    }
    if (!addMutation.isPending) addMutation.mutate(coin);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Pressable
            onPress={goBack}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: pressed ? C.borderHover : C.border,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <BackIcon />
          </Pressable>
          <Txt size={12} w={700} ls={0.7} upper color={C.faint}>Identification result</Txt>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <DotsIcon />
          </View>
        </View>

        {/* coin hero */}
        <Card delay={0} style={{ marginTop: 0, borderRadius: 22, paddingTop: 26, paddingHorizontal: 20, paddingBottom: 20, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row' }}>
            {coin.imageUrl ? (
              <View
                style={{
                  width: 118,
                  height: 118,
                  borderRadius: 59,
                  overflow: 'hidden',
                  zIndex: 1,
                  boxShadow: '0 10px 24px rgba(19,28,43,0.16)',
                }}
              >
                <Image source={{ uri: coin.imageUrl }} style={{ width: 118, height: 118 }} contentFit="cover" />
              </View>
            ) : (
              <CoinFace size={118} colors={palette.colors} ring={6} ringOpacity={0.3} shade shadow="0 10px 24px rgba(19,28,43,0.16)" style={{ zIndex: 1 }}>
                <Txt size={26} w={800} color={palette.ink}>{coin.coinMark}</Txt>
                <Txt size={12} w={700} color={palette.ink} style={{ opacity: 0.75, marginTop: 1 }}>{coin.year}</Txt>
              </CoinFace>
            )}
            <CoinFace size={118} colors={palette.colors} ring={6} ringOpacity={0.25} shade shadow="0 10px 24px rgba(19,28,43,0.16)" style={{ marginLeft: -26 }}>
              <Txt size={11} w={700} color={palette.ink} center lh={1.4} style={{ opacity: 0.8, paddingHorizontal: 16 }}>
                {coin.reverseMark}
              </Txt>
            </CoinFace>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 16 }}>
            <Txt size={21} w={800} ls={-0.3} center>{coin.name}</Txt>
            <PencilIcon />
          </View>
          <Txt size={14} w={600} color={C.faint} style={{ marginTop: 3 }}>{coin.sub}</Txt>
          <Txt size={30} w={800} ls={-0.6} color={C.emerald} style={{ marginTop: 14 }}>{coin.valueText}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 }}>
            <View style={{ backgroundColor: C.emeraldBg, borderRadius: 100, paddingVertical: 4, paddingHorizontal: 11 }}>
              <Txt size={12.5} w={700} color={C.emerald}>Est. grade {coin.grade}</Txt>
            </View>
            <View style={{ backgroundColor: C.chipBg, borderRadius: 100, paddingVertical: 4, paddingHorizontal: 11 }}>
              <Txt size={12.5} w={700} color={C.muted}>{coin.rarity}</Txt>
            </View>
          </View>
        </Card>

        {/* precise grade upsell */}
        <Animated.View entering={FadeInUp.duration(400).delay(50)} style={{ marginTop: 12 }}>
          <Pressable onPress={openGrading} style={{ borderRadius: 18, overflow: 'hidden' }}>
            <LinearGradient
              colors={['#C8932B', '#E5C982', '#0E5B43']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.18 }}
              style={{ padding: 1.5 }}
            >
              <View style={{ borderRadius: 16.5, backgroundColor: '#FFFFFF', paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 13 }}>
                <CoinFace size={40} colors={['#F6E5B8', '#D2A748', '#97751F']} ring={3}>
                  <GradeFrameIcon color="#FFFFFF" width={16} height={16} />
                </CoinFace>
                <View style={{ flex: 1 }}>
                  <Txt size={15.5} w={700}>Get precise grade</Txt>
                  <Txt size={13} w={500} color={C.faint} style={{ marginTop: 1 }}>See how condition affects price</Txt>
                </View>
                <ChevronRightIcon />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* rarity */}
        <Card delay={100} style={{ paddingBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={16.5} w={800}>Rarity</Txt>
            <Txt size={13} w={700} color={C.gold}>{coin.rarity}</Txt>
          </View>
          <View style={{ marginTop: 18 }}>
            <View style={{ height: 8, borderRadius: 100, overflow: 'hidden' }}>
              <LinearGradient
                colors={['#DCE1E7', '#E5C982', '#C8932B']}
                locations={[0, 0.6, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </View>
            <View
              style={{
                position: 'absolute',
                left: `${Math.min(97, Math.max(3, coin.rarityPct))}%`,
                top: 4,
                marginLeft: -7,
                marginTop: -7,
                width: 14,
                height: 14,
                borderRadius: 4,
                backgroundColor: C.ink,
                transform: [{ rotate: '45deg' }],
                boxShadow: '0 0 0 3.5px #FFFFFF, 0 2px 8px rgba(19,28,43,0.4)',
              }}
            />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}>
            <Txt size={11.5} w={600} color={C.faint}>Very common</Txt>
            <Txt size={11.5} w={600} color={C.faint}>Ultra rare</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
            <View style={{ flex: 1, borderRadius: 14, backgroundColor: C.bg, paddingVertical: 12, paddingHorizontal: 14 }}>
              <Txt size={18} w={800} ls={-0.3}>{coin.mintage || '—'}</Txt>
              <Txt size={12} w={600} color={C.faint} style={{ marginTop: 2 }}>Mintage</Txt>
            </View>
            <View style={{ flex: 1, borderRadius: 14, backgroundColor: C.bg, paddingVertical: 12, paddingHorizontal: 14 }}>
              <Txt size={18} w={800} ls={-0.3}>{coin.survival || '—'}</Txt>
              <Txt size={12} w={600} color={C.faint} style={{ marginTop: 2 }}>Est. survivors</Txt>
            </View>
          </View>
        </Card>

        {/* price history */}
        <Card delay={150}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={16.5} w={800}>Price history</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <TrendUpIcon color={C.emerald} />
              <Txt size={13} w={700} color={C.emerald}>{coin.trend}</Txt>
            </View>
          </View>
          <View style={{ marginTop: 12, aspectRatio: 320 / 110 }}>
            <Svg width="100%" height="100%" viewBox="0 0 320 110">
              <Defs>
                <SvgLinearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={C.emerald} stopOpacity={0.18} />
                  <Stop offset="1" stopColor={C.emerald} stopOpacity={0} />
                </SvgLinearGradient>
              </Defs>
              <Line x1={0} y1={28} x2={320} y2={28} stroke={C.divider} strokeWidth={1} />
              <Line x1={0} y1={58} x2={320} y2={58} stroke={C.divider} strokeWidth={1} />
              <Line x1={0} y1={88} x2={320} y2={88} stroke={C.divider} strokeWidth={1} />
              <Path d={CHART_FILL} fill="url(#chartFill)" />
              <Path d={CHART_LINE} fill="none" stroke={C.emerald} strokeWidth={2.5} strokeLinecap="round" />
              <Circle cx={320} cy={24} r={4.5} fill={C.emerald} stroke="#FFFFFF" strokeWidth={2} />
            </Svg>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            {CHART_YEARS.map((y) => (
              <Txt key={y} size={11.5} w={600} color={C.faint}>{y}</Txt>
            ))}
          </View>
        </Card>

        {/* physical features */}
        <Card delay={200}>
          <Txt size={16.5} w={800} style={{ marginBottom: 14 }}>Physical features</Txt>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1, gap: 10 }}>
              <StatTile value={coin.diameter} label="Diameter" />
              <StatTile value={coin.composition} label="Composition" />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              <StatTile value={coin.weight} label="Weight" />
              <StatTile value={coin.edge} label="Edge" />
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 13,
              paddingHorizontal: 2,
              paddingBottom: 2,
              marginTop: 6,
              borderTopWidth: 1,
              borderTopColor: C.divider,
            }}
          >
            <Txt size={13.5} w={600} color={C.faint}>Designer</Txt>
            <Txt size={13.5} w={700}>{coin.designer || '—'}</Txt>
          </View>
        </Card>

        {/* coin design */}
        <Card delay={250}>
          <Txt size={16.5} w={800} style={{ marginBottom: 12 }}>Coin design</Txt>
          <View style={{ gap: 14 }}>
            <DesignSide side="Obverse" text={coin.obverse} lettering={coin.obLetter} />
            <View style={{ borderTopWidth: 1, borderTopColor: C.divider, paddingTop: 14 }}>
              <DesignSide side="Reverse" text={coin.reverse} lettering={coin.revLetter} />
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* action bar */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <LinearGradient
          colors={['rgba(245,246,248,0)', C.bg]}
          locations={[0, 0.36]}
          style={{
            paddingTop: 14,
            paddingHorizontal: 20,
            paddingBottom: Math.max(insets.bottom, 28) + 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Pressable
            onPress={goScan}
            style={({ pressed }) => ({
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: pressed ? C.borderHover : C.border,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <CameraIcon color={C.slate} width={20} height={18} />
          </Pressable>
          {collected ? (
            <View
              style={{
                flex: 1,
                height: 54,
                borderRadius: 27,
                backgroundColor: C.emeraldBg,
                borderWidth: 1.5,
                borderColor: C.emerald,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
              }}
            >
              <CheckBoldIcon />
              <Txt size={16.5} w={700} color={C.emerald}>In collection</Txt>
            </View>
          ) : (
            <Pressable
              onPress={onAdd}
              disabled={addMutation.isPending}
              style={({ pressed }) => ({
                flex: 1,
                height: 54,
                borderRadius: 27,
                backgroundColor: pressed ? C.emeraldPressed : C.emerald,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                boxShadow: '0 8px 20px rgba(14,91,67,0.3)',
                opacity: addMutation.isPending ? 0.7 : 1,
              })}
            >
              <PlusIcon />
              <Txt size={16.5} w={700} color="#FFFFFF">
                {addMutation.isPending ? 'Adding…' : 'Add to collection'}
              </Txt>
            </Pressable>
          )}
        </LinearGradient>
      </View>
    </View>
  );
}
