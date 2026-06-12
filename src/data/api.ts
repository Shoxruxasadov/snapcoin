import { supabase } from '../lib/supabase';
import { asPaletteKey, Coin, IdentifyResult, Profile } from './types';

function mapCoin(row: Record<string, any>, source: Coin['source']): Coin {
  return {
    id: String(row.id),
    source,
    name: row.name ?? '',
    sub: row.sub ?? '',
    year: row.year ?? '',
    valueText: row.value_text ?? '',
    valueEst: Number(row.value_est ?? 0),
    grade: row.grade ?? '',
    rarity: row.rarity ?? 'Common',
    rarityPct: Number(row.rarity_pct ?? 20),
    mintage: row.mintage ?? '',
    survival: row.survival ?? '',
    diameter: row.diameter ?? '',
    weight: row.weight ?? '',
    composition: row.composition ?? '',
    edge: row.edge ?? '',
    designer: row.designer ?? '',
    trend: row.trend ?? '',
    coinMark: row.coin_mark ?? '',
    reverseMark: row.reverse_mark ?? '',
    obverse: row.obverse ?? '',
    obLetter: row.ob_letter ?? '',
    reverse: row.reverse ?? '',
    revLetter: row.rev_letter ?? '',
    palette: asPaletteKey(row.palette ?? 'silver'),
    imageUrl: row.image_url ?? null,
    inCollection: Boolean(row.in_collection ?? false),
    pickRank: row.pick_rank ?? null,
    pickTag: row.pick_tag ?? null,
    pickCardBg: row.pick_card_bg ?? null,
    coinOfDay: Boolean(row.coin_of_day ?? false),
    countryLabel: row.country_label ?? null,
    priceLabel: row.price_label ?? null,
  };
}

export async function fetchCatalog(): Promise<Coin[]> {
  const { data, error } = await supabase.from('catalog_coins').select('*');
  if (error) throw error;
  return (data ?? []).map((row) => mapCoin(row, 'catalog'));
}

export async function fetchUserCoins(): Promise<Coin[]> {
  const { data, error } = await supabase
    .from('coins')
    .select('*')
    .order('value_est', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => mapCoin(row, 'user'));
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    email: data.email,
    displayName: data.display_name,
    premium: Boolean(data.premium),
    createdAt: data.created_at,
  };
}

export async function activatePremium(userId: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ premium: true }).eq('id', userId);
  if (error) throw error;
}

function coinInsertPayload(coin: Coin, userId: string, inCollection: boolean) {
  return {
    user_id: userId,
    name: coin.name,
    sub: coin.sub,
    year: coin.year,
    value_text: coin.valueText,
    value_est: coin.valueEst,
    grade: coin.grade,
    rarity: coin.rarity,
    rarity_pct: coin.rarityPct,
    mintage: coin.mintage,
    survival: coin.survival,
    diameter: coin.diameter,
    weight: coin.weight,
    composition: coin.composition,
    edge: coin.edge,
    designer: coin.designer,
    trend: coin.trend,
    coin_mark: coin.coinMark,
    reverse_mark: coin.reverseMark,
    obverse: coin.obverse,
    ob_letter: coin.obLetter,
    reverse: coin.reverse,
    rev_letter: coin.revLetter,
    palette: coin.palette,
    image_url: coin.imageUrl,
    in_collection: inCollection,
  };
}

/** User coin → flips in_collection; catalog coin → inserts a user copy. Returns the user row. */
export async function addCoinToCollection(coin: Coin, userId: string): Promise<Coin> {
  if (coin.source === 'user') {
    const { data, error } = await supabase
      .from('coins')
      .update({ in_collection: true })
      .eq('id', coin.id)
      .select()
      .single();
    if (error) throw error;
    return mapCoin(data, 'user');
  }
  const { data, error } = await supabase
    .from('coins')
    .insert(coinInsertPayload(coin, userId, true))
    .select()
    .single();
  if (error) throw error;
  return mapCoin(data, 'user');
}

export async function identifyCoin(imageBase64: string, mimeType = 'image/jpeg'): Promise<IdentifyResult> {
  const { data, error } = await supabase.functions.invoke('identify-coin', {
    body: { image: imageBase64, mimeType },
  });
  if (error) throw new Error(error.message ?? 'Identification failed');
  if (data?.error) throw new Error(String(data.error));
  return data as IdentifyResult;
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function uploadCoinPhoto(userId: string, imageBase64: string): Promise<string | null> {
  try {
    const path = `${userId}/${Date.now()}-${Math.round(Math.random() * 1e6)}.jpg`;
    const { error } = await supabase.storage
      .from('coin-photos')
      .upload(path, base64ToBytes(imageBase64).buffer as ArrayBuffer, { contentType: 'image/jpeg' });
    if (error) throw error;
    return supabase.storage.from('coin-photos').getPublicUrl(path).data.publicUrl;
  } catch {
    return null; // photo is a nice-to-have; the identification still saves
  }
}

/** Persists an identification: uploads the photo, inserts the coin row (not yet in collection). */
export async function saveIdentifiedCoin(
  result: IdentifyResult,
  userId: string,
  imageBase64: string,
): Promise<Coin> {
  const imageUrl = await uploadCoinPhoto(userId, imageBase64);
  const { data, error } = await supabase
    .from('coins')
    .insert({
      user_id: userId,
      name: result.name,
      sub: result.sub,
      year: result.year,
      value_text: result.value_text,
      value_est: result.value_est,
      grade: result.grade,
      rarity: result.rarity,
      rarity_pct: result.rarity_pct,
      mintage: result.mintage,
      survival: result.survival,
      diameter: result.diameter,
      weight: result.weight,
      composition: result.composition,
      edge: result.edge,
      designer: result.designer,
      trend: result.trend,
      coin_mark: result.coin_mark,
      reverse_mark: result.reverse_mark,
      obverse: result.obverse,
      ob_letter: result.ob_letter,
      reverse: result.reverse,
      rev_letter: result.rev_letter,
      palette: result.palette,
      image_url: imageUrl,
      in_collection: false,
    })
    .select()
    .single();
  if (error) throw error;
  return mapCoin(data, 'user');
}
