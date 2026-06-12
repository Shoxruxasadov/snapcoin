import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COIN_GRADIENTS } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { collectionStats, fmtMoney } from '../data/coins';
import { useUserCoins } from '../data/hooks';
import { Coin, paletteOf } from '../data/types';
import { CollectionTab, useApp } from '../state/store';
import { CoinFace } from '../components/CoinFace';
import { CameraIcon, ExportIcon, FilterIcon, SearchIcon, SortIcon } from '../components/icons';

const TABS: { key: CollectionTab; label: string }[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'all', label: 'All coins' },
  { key: 'sets', label: 'Sets' },
];

function RoundButton({ onPress, children }: { onPress?: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: pressed && onPress ? C.borderHover : C.border,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      {children}
    </Pressable>
  );
}

function CoinThumb({ coin, size }: { coin: Coin; size: number }) {
  if (coin.imageUrl) {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', boxShadow: '0 4px 10px rgba(19,28,43,0.12)' }}>
        <Image source={{ uri: coin.imageUrl }} style={{ width: size, height: size }} contentFit="cover" />
      </View>
    );
  }
  const palette = paletteOf(coin.palette);
  return (
    <CoinFace size={size} colors={palette.colors} ring={3} ringOpacity={0.3} shadow="0 4px 10px rgba(19,28,43,0.12)">
      <Txt size={size * 0.27} w={800} color={palette.ink}>{coin.coinMark}</Txt>
    </CoinFace>
  );
}

function EmptyCollection({ signedIn }: { signedIn: boolean }) {
  const goScan = useApp((s) => s.goScan);
  const goAuth = useApp((s) => s.goAuth);
  return (
    <View style={{ alignItems: 'center', paddingTop: 52, paddingHorizontal: 30, paddingBottom: 30 }}>
      <View style={{ width: 96, height: 84 }}>
        <View
          style={{
            position: 'absolute',
            left: 14,
            top: 10,
            width: 56,
            height: 68,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: C.borderHover,
            backgroundColor: '#FFFFFF',
            transform: [{ rotate: '-8deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: 28,
            top: 4,
            width: 56,
            height: 68,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: C.borderHover,
            backgroundColor: '#FFFFFF',
            transform: [{ rotate: '6deg' }],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CoinFace size={26} colors={COIN_GRADIENTS.gold.colors} ring={0} />
        </View>
      </View>
      <Txt size={17} w={800} style={{ marginTop: 20 }}>
        {signedIn ? 'No coins yet' : 'Sign in to start collecting'}
      </Txt>
      <Txt size={14} w={500} color={C.faint} lh={1.5} center style={{ marginTop: 6, maxWidth: 250 }}>
        {signedIn
          ? 'Scan your first coin to start tracking your collection and its value.'
          : 'Your identified coins and their market value sync to your account.'}
      </Txt>
      <Pressable
        onPress={signedIn ? goScan : goAuth}
        style={({ pressed }) => ({
          marginTop: 18,
          height: 46,
          borderRadius: 23,
          backgroundColor: pressed ? C.emeraldPressed : C.emerald,
          paddingHorizontal: 26,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        })}
      >
        {signedIn ? <CameraIcon color="#FFFFFF" width={17} height={15} /> : null}
        <Txt size={15} w={700} color="#FFFFFF">{signedIn ? 'Scan a coin' : 'Sign in'}</Txt>
      </Pressable>
    </View>
  );
}

export function Collection() {
  const insets = useSafeAreaInsets();
  const session = useApp((s) => s.session);
  const tab = useApp((s) => s.collectionTab);
  const setTab = useApp((s) => s.setCollectionTab);
  const go = useApp((s) => s.go);
  const openCoin = useApp((s) => s.openCoin);
  const showToast = useApp((s) => s.showToast);

  const userCoins = useUserCoins();
  const stats = collectionStats(userCoins.data ?? []);
  const empty = !session || (!userCoins.isLoading && stats.coins.length === 0);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <Txt size={26} w={800} ls={-0.5}>Collection</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <RoundButton onPress={() => go('search')}>
            <SearchIcon width={15} height={15} />
          </RoundButton>
          <RoundButton>
            <ExportIcon />
          </RoundButton>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 8 }}>
        <Txt size={34} w={800} ls={-0.7} color={C.emerald}>{fmtMoney(stats.total)}</Txt>
        {stats.delta ? (
          <View style={{ backgroundColor: C.emeraldBg, borderRadius: 100, paddingVertical: 3, paddingHorizontal: 10 }}>
            <Txt size={13.5} w={700} color={C.emerald}>{stats.delta}</Txt>
          </View>
        ) : null}
      </View>
      <Txt size={13} w={600} color={C.faint} style={{ marginTop: 3 }}>
        {stats.meta} · estimated market value
      </Txt>

      {/* tabs */}
      <View style={{ flexDirection: 'row', backgroundColor: C.segBg, borderRadius: 100, padding: 4, marginTop: 18 }}>
        {TABS.map(({ key, label }) => {
          const active = tab === key;
          return (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={{
                flex: 1,
                height: 36,
                borderRadius: 100,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: active ? '#FFFFFF' : 'transparent',
                ...(active ? { boxShadow: '0 2px 6px rgba(16,24,40,0.1)' } : null),
              }}
            >
              <Txt size={14} w={700} color={active ? C.ink : '#7A8595'}>{label}</Txt>
            </Pressable>
          );
        })}
      </View>

      {/* SUMMARY */}
      {tab === 'summary' ? (
        empty ? (
          <EmptyCollection signedIn={!!session} />
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
              {[
                { value: String(stats.coins.length), label: 'Coins' },
                { value: String(stats.issuers), label: 'Issuers' },
                { value: stats.oldest !== undefined ? String(stats.oldest) : '—', label: 'Oldest' },
              ].map(({ value, label }) => (
                <View key={label} style={{ flex: 1, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.border, padding: 16 }}>
                  <Txt size={24} w={800}>{value}</Txt>
                  <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 2 }}>{label}</Txt>
                </View>
              ))}
            </View>
            {stats.best ? (
              <>
                <Txt size={17} w={800} style={{ marginTop: 22, marginBottom: 10, marginHorizontal: 2 }}>Your best coin</Txt>
                <Pressable
                  onPress={() => openCoin(stats.best!, 'collection')}
                  style={({ pressed }) => ({
                    borderRadius: 20,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1,
                    borderColor: pressed ? C.borderHover : C.border,
                    padding: 20,
                    alignItems: 'center',
                    boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
                  })}
                >
                  <View style={{ flexDirection: 'row' }}>
                    <View style={{ zIndex: 1 }}>
                      <CoinThumb coin={stats.best} size={88} />
                    </View>
                    <CoinFace
                      size={88}
                      colors={paletteOf(stats.best.palette).colors}
                      ring={4.5}
                      ringOpacity={0.25}
                      shadow="0 8px 18px rgba(19,28,43,0.15)"
                      style={{ marginLeft: -20 }}
                    />
                  </View>
                  <Txt size={16.5} w={800} style={{ marginTop: 12 }}>{stats.best.name}</Txt>
                  <Txt size={13.5} w={700} color={C.emerald} style={{ marginTop: 3 }}>{stats.best.valueText}</Txt>
                  <View style={{ marginTop: 10, backgroundColor: C.goldBg, borderRadius: 100, paddingVertical: 5, paddingHorizontal: 13 }}>
                    <Txt size={12} w={700} color={C.goldDeep}>Highest value · {stats.best.grade}</Txt>
                  </View>
                </Pressable>
              </>
            ) : null}
          </>
        )
      ) : null}

      {/* ALL COINS */}
      {tab === 'all' ? (
        empty ? (
          <EmptyCollection signedIn={!!session} />
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 16, marginBottom: 10, marginHorizontal: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <FilterIcon />
                <Txt size={13.5} w={700} color={C.slate}>Filter</Txt>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <SortIcon />
                <Txt size={13.5} w={700} color={C.slate}>Sort: Value</Txt>
              </View>
            </View>
            <View style={{ gap: 10 }}>
              {stats.coins.map((coin) => (
                <Pressable
                  key={coin.id}
                  onPress={() => openCoin(coin, 'collection')}
                  style={({ pressed }) => ({
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1,
                    borderColor: pressed ? C.borderHover : C.border,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
                  })}
                >
                  <CoinThumb coin={coin} size={52} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Txt size={15} w={700}>{coin.name}</Txt>
                    <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 2 }}>
                      {coin.grade} · {coin.sub}
                    </Txt>
                  </View>
                  <Txt size={15} w={800} color={C.emerald}>{coin.valueText}</Txt>
                </Pressable>
              ))}
            </View>
          </>
        )
      ) : null}

      {/* SETS */}
      {tab === 'sets' ? (
        <View style={{ alignItems: 'center', paddingTop: 52, paddingHorizontal: 30, paddingBottom: 30 }}>
          <View style={{ width: 96, height: 84 }}>
            <View
              style={{
                position: 'absolute',
                left: 14,
                top: 10,
                width: 56,
                height: 68,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: C.borderHover,
                backgroundColor: '#FFFFFF',
                transform: [{ rotate: '-8deg' }],
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: 28,
                top: 4,
                width: 56,
                height: 68,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: C.borderHover,
                backgroundColor: '#FFFFFF',
                transform: [{ rotate: '6deg' }],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CoinFace size={26} colors={COIN_GRADIENTS.gold.colors} ring={0} />
            </View>
          </View>
          <Txt size={17} w={800} style={{ marginTop: 20 }}>No sets yet</Txt>
          <Txt size={14} w={500} color={C.faint} lh={1.5} center style={{ marginTop: 6, maxWidth: 240 }}>
            Group coins by country, era, or theme to track sets you're completing.
          </Txt>
          <Pressable
            onPress={() => showToast('Sets are next on the roadmap')}
            style={({ pressed }) => ({
              marginTop: 18,
              height: 46,
              borderRadius: 23,
              backgroundColor: pressed ? C.emeraldPressed : C.emerald,
              paddingHorizontal: 26,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <Txt size={15} w={700} color="#FFFFFF">+ New set</Txt>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}
