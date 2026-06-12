import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { FONT, Txt } from '../theme/Txt';
import { CATEGORIES } from '../data/coins';
import { useCatalog } from '../data/hooks';
import { useApp } from '../state/store';
import { BackIcon, SearchIcon } from '../components/icons';

export function Search() {
  const insets = useSafeAreaInsets();
  const goBack = useApp((s) => s.goBack);
  const openCoin = useApp((s) => s.openCoin);
  const showToast = useApp((s) => s.showToast);
  const catalog = useCatalog();
  const [query, setQuery] = useState('');

  const submit = () => {
    const q = query.trim().toLowerCase();
    if (!q) return;
    const match = (catalog.data ?? []).find(
      (c) => c.name.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q),
    );
    if (match) openCoin(match, 'search');
    else showToast('No catalog matches yet — try scanning it');
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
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
        <View
          style={{
            flex: 1,
            height: 46,
            borderRadius: 23,
            backgroundColor: '#FFFFFF',
            borderWidth: 1.5,
            borderColor: C.emerald,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingHorizontal: 16,
          }}
        >
          <SearchIcon color={C.faint} width={15} height={15} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search 150,000+ coins…"
            placeholderTextColor={C.faint}
            selectionColor={C.emerald}
            cursorColor={C.emerald}
            returnKeyType="search"
            onSubmitEditing={submit}
            style={{ flex: 1, fontFamily: FONT[500], fontSize: 15, color: C.ink, paddingVertical: 0 }}
          />
        </View>
      </View>

      <Txt size={12} w={700} ls={0.7} upper color={C.faint} style={{ marginTop: 4, marginBottom: 10, marginHorizontal: 2 }}>
        Trending
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(catalog.data ?? []).slice(0, 5).map((coin) => (
          <Pressable
            key={coin.id}
            onPress={() => openCoin(coin, 'search')}
            style={({ pressed }) => ({
              borderRadius: 100,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: pressed ? C.emerald : C.border,
              paddingVertical: 9,
              paddingHorizontal: 16,
            })}
          >
            {({ pressed }) => (
              <Txt size={13.5} w={600} color={pressed ? C.emerald : C.slate}>{coin.name}</Txt>
            )}
          </Pressable>
        ))}
        {catalog.isLoading
          ? [0, 1, 2].map((i) => (
              <View key={i} style={{ width: 110, height: 36, borderRadius: 100, backgroundColor: C.segBg, opacity: 0.6 }} />
            ))
          : null}
      </View>

      <Txt size={12} w={700} ls={0.7} upper color={C.faint} style={{ marginTop: 24, marginBottom: 10, marginHorizontal: 2 }}>
        Browse catalog
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.label}
            onPress={() => showToast(`${cat.label} catalog — demo`)}
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: '45%',
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: pressed ? C.borderHover : C.border,
              padding: 16,
              boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
            })}
          >
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: cat.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Txt size={15} w={800} color={cat.ink}>{cat.mark}</Txt>
            </View>
            <Txt size={15} w={700} style={{ marginTop: 10 }}>{cat.label}</Txt>
            <Txt size={12.5} w={600} color={C.faint} style={{ marginTop: 2 }}>{cat.count}</Txt>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
