import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { supabase } from '../lib/supabase';
import { collectionStats, fmtMoney } from '../data/coins';
import { useProfile, useUserCoins } from '../data/hooks';
import { useApp } from '../state/store';
import { BackIcon, CrownIcon } from '../components/icons';

const ERROR_INK = '#B3403F';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function Profile() {
  const insets = useSafeAreaInsets();
  const goBack = useApp((s) => s.goBack);
  const signedOut = useApp((s) => s.signedOut);
  const openPaywall = useApp((s) => s.openPaywall);
  const showToast = useApp((s) => s.showToast);
  const session = useApp((s) => s.session);
  const profile = useProfile();
  const userCoins = useUserCoins();
  const queryClient = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);

  const stats = collectionStats(userCoins.data ?? []);
  const email = profile.data?.email ?? session?.user.email ?? '';
  const name = profile.data?.displayName ?? email.split('@')[0] ?? 'Collector';
  const initial = (name.trim().charAt(0) || 'C').toUpperCase();
  const since = profile.data?.createdAt ? new Date(profile.data.createdAt) : null;

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      queryClient.clear();
      signedOut();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Sign out failed');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ alignItems: 'flex-start' }}>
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
      </View>

      <View style={{ alignItems: 'center', marginTop: 18 }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: C.emerald,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 24px rgba(14,91,67,0.3)',
          }}
        >
          <Txt size={34} w={800} color="#FFFFFF">{initial}</Txt>
        </View>
        <Txt size={22} w={800} ls={-0.4} style={{ marginTop: 14 }}>{name}</Txt>
        <Txt size={14} w={600} color={C.faint} style={{ marginTop: 3 }}>{email}</Txt>
        {since ? (
          <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 3 }}>
            Collecting since {MONTHS[since.getMonth()]} {since.getFullYear()}
          </Txt>
        ) : null}
      </View>

      {/* premium status */}
      {profile.data?.premium ? (
        <View
          style={{
            marginTop: 24,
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
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <CrownIcon />
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={15} w={700} color={C.goldInk}>Premium active</Txt>
            <Txt size={12.5} w={600} color={C.goldDeep} style={{ marginTop: 2 }}>
              Unlimited IDs · precise grading · live prices
            </Txt>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={openPaywall}
          style={({ pressed }) => ({
            marginTop: 24,
            borderRadius: 16,
            backgroundColor: C.goldBg,
            borderWidth: 1,
            borderColor: pressed ? '#D2A748' : C.goldBorder,
            paddingVertical: 14,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          })}
        >
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <CrownIcon />
          </View>
          <Txt size={14} w={700} color={C.goldInk} style={{ flex: 1 }}>
            Try Premium free for 7 days
          </Txt>
        </Pressable>
      )}

      {/* stats */}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
        <View style={{ flex: 1, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.border, padding: 16 }}>
          <Txt size={24} w={800}>{stats.coins.length}</Txt>
          <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 2 }}>Coins collected</Txt>
        </View>
        <View style={{ flex: 1, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.border, padding: 16 }}>
          <Txt size={24} w={800} color={C.emerald}>{fmtMoney(stats.total)}</Txt>
          <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 2 }}>Collection value</Txt>
        </View>
      </View>

      <Pressable
        onPress={signOut}
        disabled={signingOut}
        style={({ pressed }) => ({
          marginTop: 24,
          height: 52,
          borderRadius: 26,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: pressed ? ERROR_INK : C.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: signingOut ? 0.6 : 1,
        })}
      >
        <Txt size={15.5} w={700} color={ERROR_INK}>{signingOut ? 'Signing out…' : 'Sign out'}</Txt>
      </Pressable>

      <Txt size={12} w={500} color={C.faint} center style={{ marginTop: 20 }}>
        CoinSnap 1.0.0 · synced with Supabase
      </Txt>
    </ScrollView>
  );
}
