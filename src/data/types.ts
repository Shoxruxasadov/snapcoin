import { COIN_GRADIENTS } from '../theme/colors';

export type PaletteKey = keyof typeof COIN_GRADIENTS;

export interface Coin {
  id: string;
  source: 'user' | 'catalog';
  name: string;
  sub: string;
  year: string;
  valueText: string;
  valueEst: number;
  grade: string;
  rarity: string;
  rarityPct: number;
  mintage: string;
  survival: string;
  diameter: string;
  weight: string;
  composition: string;
  edge: string;
  designer: string;
  trend: string;
  coinMark: string;
  reverseMark: string;
  obverse: string;
  obLetter: string;
  reverse: string;
  revLetter: string;
  palette: PaletteKey;
  imageUrl: string | null;
  inCollection: boolean;
  pickRank: number | null;
  pickTag: string | null;
  pickCardBg: string | null;
  coinOfDay: boolean;
  countryLabel: string | null;
  priceLabel: string | null;
}

export interface Profile {
  id: string;
  email: string | null;
  displayName: string | null;
  premium: boolean;
  createdAt: string;
}

export interface IdentifyResult {
  identified: boolean;
  name: string;
  sub: string;
  year: string;
  value_text: string;
  value_est: number;
  grade: string;
  rarity: string;
  rarity_pct: number;
  mintage: string;
  survival: string;
  diameter: string;
  weight: string;
  composition: string;
  edge: string;
  designer: string;
  trend: string;
  coin_mark: string;
  reverse_mark: string;
  obverse: string;
  ob_letter: string;
  reverse: string;
  rev_letter: string;
  palette: string;
}

export function paletteOf(key: string) {
  return COIN_GRADIENTS[(key in COIN_GRADIENTS ? key : 'silver') as PaletteKey];
}

export function asPaletteKey(key: string): PaletteKey {
  return (key in COIN_GRADIENTS ? key : 'silver') as PaletteKey;
}
