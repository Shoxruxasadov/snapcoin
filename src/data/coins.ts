import { Coin } from './types';

export function fmtMoney(n: number): string {
  const fixed = n.toFixed(2);
  const [int, dec] = fixed.split('.');
  return '$' + int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + dec;
}

export const issuerOf = (c: Coin) => {
  const parts = c.sub.split('·');
  return (parts[1] ?? parts[0] ?? '').trim();
};

export function collectionStats(allUserCoins: Coin[]) {
  const coins = allUserCoins.filter((c) => c.inCollection);
  const sorted = [...coins].sort((a, b) => b.valueEst - a.valueEst);
  const total = coins.reduce((a, c) => a + c.valueEst, 0);
  const issuers = new Set(coins.map(issuerOf).filter(Boolean)).size;
  const years = coins.map((c) => parseInt(c.year, 10)).filter((y) => !Number.isNaN(y));
  const oldest = years.length ? Math.min(...years) : undefined;

  // Portfolio delta derived from the coins' own 12-month trends (no data → no pill).
  const trends = coins
    .map((c) => parseFloat((c.trend.match(/[+-]?\d+(\.\d+)?/) ?? [''])[0]))
    .filter((n) => !Number.isNaN(n));
  const delta = trends.length
    ? `${trends.reduce((a, b) => a + b, 0) / trends.length >= 0 ? '+' : ''}${(
        trends.reduce((a, b) => a + b, 0) / trends.length
      ).toFixed(1)}%`
    : null;

  return {
    coins: sorted,
    total,
    best: sorted[0] ?? null,
    issuers,
    oldest,
    delta,
    meta:
      `${coins.length} ${coins.length === 1 ? 'coin' : 'coins'} · ` +
      `${issuers} ${issuers === 1 ? 'issuer' : 'issuers'}`,
  };
}

export const CATEGORIES = [
  { label: 'US Coins', count: '24,300 types', mark: 'US', bg: '#E7F2EE', ink: '#0E5B43' },
  { label: 'World Coins', count: '98,100 types', mark: 'W', bg: '#EDF1F4', ink: '#5F6B7A' },
  { label: 'Ancient', count: '11,400 types', mark: 'A', bg: '#F7EEDC', ink: '#9A7724' },
  { label: 'Bullion', count: '3,900 types', mark: 'Au', bg: '#F7EEDC', ink: '#9A7724' },
  { label: 'Error coins', count: '6,200 types', mark: '!', bg: '#FBEAEA', ink: '#B3403F' },
  { label: 'Commemorative', count: '9,800 types', mark: '★', bg: '#EDF1F4', ink: '#5F6B7A' },
];
