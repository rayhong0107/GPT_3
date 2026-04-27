import type { Honor, RuleMode, Suit, Tile, TileType } from './types';

const suitName: Record<'man' | 'pin' | 'sou', string> = { man: '萬', pin: '筒', sou: '索' };
const honorName: Record<Honor, string> = {
  east: '東', south: '南', west: '西', north: '北', white: '白', green: '發', red: '中'
};

export const tileTypeKey = (t: TileType): string => `${t.suit}:${t.rank ?? ''}:${t.honor ?? ''}`;
export const tileKey = (t: Tile): string => tileTypeKey(t);

function makeTile(suit: Suit, rank: number | undefined, honor: Honor | undefined, copyIndex: 0 | 1 | 2 | 3): Tile {
  const id = `${suit}-${rank ?? honor}-${copyIndex}-${Math.random().toString(36).slice(2, 8)}`;
  const displayName = suit === 'wind' || suit === 'dragon'
    ? honorName[honor!]
    : suit === 'flower'
      ? `花${rank}`
      : suit === 'season'
        ? `季${rank}`
        : `${rank}${suitName[suit as 'man' | 'pin' | 'sou']}`;
  return { id, suit, rank, honor, copyIndex, displayName };
}

export function buildWall(ruleMode: RuleMode): Tile[] {
  const tiles: Tile[] = [];
  const copies: (0 | 1 | 2 | 3)[] = [0, 1, 2, 3];
  (['man', 'pin', 'sou'] as const).forEach((suit) => {
    for (let rank = 1; rank <= 9; rank += 1) {
      copies.forEach((copyIndex) => tiles.push(makeTile(suit, rank, undefined, copyIndex)));
    }
  });
  (['east', 'south', 'west', 'north'] as const).forEach((honor) => {
    copies.forEach((copyIndex) => tiles.push(makeTile('wind', undefined, honor, copyIndex)));
  });
  (['white', 'green', 'red'] as const).forEach((honor) => {
    copies.forEach((copyIndex) => tiles.push(makeTile('dragon', undefined, honor, copyIndex)));
  });
  if (ruleMode === 'taiwanese') {
    for (let n = 1; n <= 4; n += 1) {
      tiles.push(makeTile('flower', n, undefined, 0));
      tiles.push(makeTile('season', n, undefined, 0));
    }
  }
  return tiles;
}

export function shuffleTiles<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sortTiles(hand: Tile[]): Tile[] {
  const suitOrder: Suit[] = ['man', 'pin', 'sou', 'wind', 'dragon', 'flower', 'season'];
  return [...hand].sort((a, b) => {
    const sd = suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
    if (sd !== 0) return sd;
    const ra = a.rank ?? 0;
    const rb = b.rank ?? 0;
    if (ra !== rb) return ra - rb;
    return (a.honor ?? '').localeCompare(b.honor ?? '');
  });
}
