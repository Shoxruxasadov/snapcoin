// Palette lifted verbatim from the CoinSnap design handoff (light fintech identity:
// emerald for actions, brass gold reserved for coin value + premium).
export const C = {
  bg: '#F5F6F8',
  bgWarm: '#FDFBF6',
  card: '#FFFFFF',
  border: '#E4E7EC',
  borderHover: '#C9D0D9',
  divider: '#EEF0F3',
  chipBg: '#F1F3F5',
  segBg: '#E9ECF0',

  ink: '#131C2B',
  slate: '#3D4754',
  muted: '#5F6B7A',
  faint: '#98A1AE',

  emerald: '#0E5B43',
  emeraldPressed: '#0B4A36',
  emeraldBg: '#E7F2EE',
  mint: '#8FE3C0',

  gold: '#C8932B',
  goldDeep: '#9A7724',
  goldBg: '#F7EEDC',
  goldBorder: '#EBD9B4',
  goldInk: '#6B5520',
  goldPale: '#FFF9EC',

  red: '#E5484D',
} as const;

// Coin face radial gradients: [center, 55%, 100%] + ink for embossed marks
export const COIN_GRADIENTS = {
  gold: { colors: ['#F2DCA6', '#D2A748', '#9A7724'] as const, ink: '#5C4715' },
  goldBright: { colors: ['#F6E5B8', '#D2A748', '#97751F'] as const, ink: '#5C4715' },
  silver: { colors: ['#FDFDFD', '#CDD4DB', '#99A3AF'] as const, ink: '#6B7683' },
  silverDim: { colors: ['#FDFDFD', '#C5CCD4', '#8E98A4'] as const, ink: '#6B7683' },
  copper: { colors: ['#F8D9BC', '#CE8B57', '#92562B'] as const, ink: '#6E3F1D' },
  steel: { colors: ['#EDEFF1', '#B9C1C9', '#818C98'] as const, ink: '#5E6973' },
} as const;
