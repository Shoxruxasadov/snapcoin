import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COIN_GRADIENTS } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { collectionStats, fmtMoney } from '../data/coins';
import { useCatalog, useProfile, useUserCoins } from '../data/hooks';
import { paletteOf } from '../data/types';
import { useApp } from '../state/store';
import { CoinFace } from '../components/CoinFace';
import { CameraIcon, CrownIcon, GradeFrameIcon, SearchIcon, TrendUpIcon } from '../components/icons';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Decorative quarter-visible ring on dark gradient cards */
function DecoRing({ size, border, style }: { size: number; border: number; style: object }) {
  return (
    <View
      style={[
        { position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: border, borderColor: 'rgba(255,255,255,0.05)' },
        style,
      ]}
    />
  );
}

function CardPlaceholder({ height, radius = 18 }: { height: number; radius?: number }) {
  return <View style={{ height, borderRadius: radius, backgroundColor: C.segBg, opacity: 0.6 }} />;
}

export function Home() {
  const insets = useSafeAreaInsets();
  const session = useApp((s) => s.session);
  const go = useApp((s) => s.go);
  const goScan = useApp((s) => s.goScan);
  const goAuth = useApp((s) => s.goAuth);
  const openCoin = useApp((s) => s.openCoin);
  const openPaywall = useApp((s) => s.openPaywall);
  const openGradingForCoin = useApp((s) => s.openGradingForCoin);
  const showToast = useApp((s) => s.showToast);

  const catalog = useCatalog();
  const userCoins = useUserCoins();
  const profile = useProfile();

  const stats = collectionStats(userCoins.data ?? []);
  const picks = (catalog.data ?? [])
    .filter((c) => c.pickRank !== null)
    .sort((a, b) => (a.pickRank ?? 0) - (b.pickRank ?? 0))
    .slice(0, 2);
  const coinOfDay = (catalog.data ?? []).find((c) => c.coinOfDay) ?? null;

  const now = new Date();
  const dateLabel = `${now.getDate()} ${MONTHS[now.getMonth()]}`;
  const initial = (profile.data?.displayName ?? profile.data?.email ?? 'C').trim().charAt(0).toUpperCase() || 'C';

  const onGrading = () => {
    if (stats.best) openGradingForCoin(stats.best);
    else {
      showToast('Scan a coin first to grade it');
      goScan();
    }
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <CoinFace size={30} colors={COIN_GRADIENTS.gold.colors} ring={2.5}>
            <Txt size={13} w={800} color="#5C4715">C</Txt>
          </CoinFace>
          <Txt size={20} w={800} ls={-0.4}>CoinSnap</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => (session ? go('profile') : goAuth())}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: session ? C.emerald : '#FFFFFF',
              borderWidth: 1,
              borderColor: session ? C.emerald : pressed ? C.borderHover : C.border,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <Txt size={15} w={800} color={session ? '#FFFFFF' : C.faint}>{session ? initial : '?'}</Txt>
          </Pressable>
          <Pressable
            onPress={() => go('search')}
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
            <SearchIcon />
          </Pressable>
        </View>
      </View>

      {/* portfolio card */}
      <Pressable
        onPress={() => go('collection')}
        style={{ borderRadius: 22, overflow: 'hidden', boxShadow: '0 10px 26px rgba(14,91,67,0.25)' }}
      >
        <LinearGradient
          colors={['#0E5B43', '#0A3F2F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: 22, paddingHorizontal: 22, paddingBottom: 18 }}
        >
          <DecoRing size={150} border={26} style={{ right: -34, top: -34 }} />
          <Txt size={12.5} w={600} ls={0.4} upper color="rgba(255,255,255,0.65)">
            Collection value
          </Txt>
          <Txt size={36} w={800} ls={-0.8} color="#FFFFFF" style={{ marginTop: 4 }}>
            {fmtMoney(stats.total)}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
            {stats.delta ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderRadius: 100,
                  paddingVertical: 5,
                  paddingHorizontal: 11,
                }}
              >
                <TrendUpIcon />
                <Txt size={13} w={700} color={C.mint}>{stats.delta}</Txt>
              </View>
            ) : null}
            <Txt size={13.5} w={500} color="rgba(255,255,255,0.7)">
              {session ? stats.meta : 'Sign in to track your collection'}
            </Txt>
          </View>
        </LinearGradient>
      </Pressable>

      {/* identify / grading */}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
        <Pressable
          onPress={goScan}
          style={({ pressed }) => ({
            flex: 1.5,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: pressed ? C.emerald : C.border,
            padding: 16,
            gap: 10,
            boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
          })}
        >
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.emeraldBg, alignItems: 'center', justifyContent: 'center' }}>
            <CameraIcon />
          </View>
          <View>
            <Txt size={16} w={700}>Identify a coin</Txt>
            <Txt size={12.5} color={C.faint} style={{ marginTop: 2 }}>Snap to ID & value</Txt>
          </View>
        </Pressable>
        <Pressable
          onPress={onGrading}
          style={({ pressed }) => ({
            flex: 1,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: pressed ? C.gold : C.border,
            padding: 16,
            gap: 10,
            boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
          })}
        >
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.goldBg, alignItems: 'center', justifyContent: 'center' }}>
            <GradeFrameIcon />
          </View>
          <View>
            <Txt size={16} w={700}>Grading</Txt>
            <Txt size={12.5} color={C.faint} style={{ marginTop: 2 }}>Condition check</Txt>
          </View>
        </Pressable>
      </View>

      {/* premium banner */}
      {!profile.data?.premium ? (
        <Pressable
          onPress={openPaywall}
          style={({ pressed }) => ({
            marginTop: 14,
            borderRadius: 16,
            backgroundColor: C.goldBg,
            borderWidth: 1,
            borderColor: pressed ? '#D2A748' : C.goldBorder,
            paddingVertical: 13,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          })}
        >
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <CrownIcon />
          </View>
          <Txt size={13.5} w={600} color={C.goldInk} lh={1.35} style={{ flex: 1 }}>
            Your free 7-day Premium is waiting — tap to claim
          </Txt>
          <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={11} w={700} color="#FFFFFF">1</Txt>
          </View>
        </Pressable>
      ) : null}

      {/* expert picks */}
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 26, marginBottom: 4, marginHorizontal: 2 }}>
        <Txt size={20} w={800} ls={-0.3}>Expert picks</Txt>
        <Txt size={13} w={600} color={C.faint}>{dateLabel}</Txt>
      </View>
      {catalog.isLoading ? (
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          <View style={{ flex: 1 }}><CardPlaceholder height={180} /></View>
          <View style={{ flex: 1 }}><CardPlaceholder height={180} /></View>
        </View>
      ) : catalog.isError ? (
        <Txt size={13.5} w={600} color={C.faint} style={{ marginTop: 10 }}>
          Couldn't load the catalog — pull to refresh later.
        </Txt>
      ) : (
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
          {picks.map((coin) => {
            const palette = paletteOf(coin.palette);
            return (
              <Pressable
                key={coin.id}
                onPress={() => openCoin(coin, 'home')}
                style={({ pressed }) => ({
                  flex: 1,
                  borderRadius: 18,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: pressed ? C.borderHover : C.border,
                  padding: 14,
                  boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
                })}
              >
                <View style={{ height: 96, borderRadius: 12, backgroundColor: coin.pickCardBg ?? '#EDF1F4', alignItems: 'center', justifyContent: 'center' }}>
                  <CoinFace size={64} colors={palette.colors} ring={3.5} shadow="0 6px 14px rgba(19,28,43,0.2)">
                    <Txt size={15} w={800} color={palette.ink}>{coin.coinMark}</Txt>
                  </CoinFace>
                </View>
                <Txt size={14.5} w={700} lh={1.25} style={{ marginTop: 10 }}>{coin.name}</Txt>
                <Txt size={12} w={600} color={C.gold} style={{ marginTop: 3 }}>{coin.pickTag}</Txt>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* coin of the day */}
      <Txt size={20} w={800} ls={-0.3} style={{ marginTop: 26, marginBottom: 10, marginHorizontal: 2 }}>
        Coin of the day
      </Txt>
      {catalog.isLoading ? (
        <CardPlaceholder height={114} radius={20} />
      ) : coinOfDay ? (
        <Pressable onPress={() => openCoin(coinOfDay, 'home')} style={{ borderRadius: 20, overflow: 'hidden' }}>
          <LinearGradient
            colors={['#2E4A41', '#1E332D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.4 }}
            style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 }}
          >
            <DecoRing size={130} border={20} style={{ right: -20, bottom: -40 }} />
            <View style={{ flex: 1 }}>
              <Txt size={12} w={600} ls={0.6} upper color="rgba(255,255,255,0.55)">
                {coinOfDay.countryLabel ?? coinOfDay.sub}
              </Txt>
              <Txt size={19} w={800} ls={-0.2} color="#FFFFFF" style={{ marginTop: 4 }}>
                {coinOfDay.name.replace(/^\d{4}\s.*?\s/, '') || coinOfDay.name}
              </Txt>
              <Txt size={13.5} w={600} color={C.mint} style={{ marginTop: 6 }}>
                {coinOfDay.priceLabel ?? coinOfDay.valueText}
              </Txt>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <CoinFace size={74} colors={paletteOf(coinOfDay.palette).colors} ring={4} ringOpacity={0.4} shadow="0 8px 18px rgba(0,0,0,0.35)" style={{ zIndex: 1 }}>
                <Txt size={17} w={800} color={paletteOf(coinOfDay.palette).ink}>{coinOfDay.coinMark}</Txt>
              </CoinFace>
              <CoinFace
                size={74}
                colors={COIN_GRADIENTS.silverDim.colors}
                ring={4}
                shadow="0 8px 18px rgba(0,0,0,0.35)"
                style={{ marginLeft: -22 }}
              >
                <Txt size={13} w={800} color={COIN_GRADIENTS.silverDim.ink}>{coinOfDay.year}</Txt>
              </CoinFace>
            </View>
          </LinearGradient>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
