import { getRuleConfig } from './rules';
import { tileKey } from './tiles';
import type { RuleMode, Tile, WinAnalysis } from './types';

const isSimple = (t: Tile): boolean => ['man', 'pin', 'sou'].includes(t.suit) && (t.rank ?? 0) >= 2 && (t.rank ?? 0) <= 8;

function toCounts(tiles: Tile[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const t of tiles) m.set(tileKey(t), (m.get(tileKey(t)) ?? 0) + 1);
  return m;
}

function parseKey(key: string): { suit: string; rank?: number } {
  const [suit, rank] = key.split(':');
  return { suit, rank: rank ? Number(rank) : undefined };
}

function canFormMelds(counts: Map<string, number>, remainingMelds: number): boolean {
  if (remainingMelds === 0) return [...counts.values()].every((v) => v === 0);
  const first = [...counts.entries()].find(([, n]) => n > 0);
  if (!first) return true;
  const [k, n] = first;
  if (n >= 3) {
    counts.set(k, n - 3);
    if (canFormMelds(counts, remainingMelds - 1)) return true;
    counts.set(k, n);
  }
  const p = parseKey(k);
  if (['man', 'pin', 'sou'].includes(p.suit) && p.rank && p.rank <= 7) {
    const k2 = `${p.suit}:${p.rank + 1}:`;
    const k3 = `${p.suit}:${p.rank + 2}:`;
    const n2 = counts.get(k2) ?? 0;
    const n3 = counts.get(k3) ?? 0;
    if (n2 > 0 && n3 > 0) {
      counts.set(k, n - 1);
      counts.set(k2, n2 - 1);
      counts.set(k3, n3 - 1);
      if (canFormMelds(counts, remainingMelds - 1)) return true;
      counts.set(k, n);
      counts.set(k2, n2);
      counts.set(k3, n3);
    }
  }
  return false;
}

function isSevenPairs(tiles: Tile[]): boolean {
  if (tiles.length !== 14) return false;
  const counts = [...toCounts(tiles).values()];
  return counts.length === 7 && counts.every((n) => n === 2);
}

export function analyzeWin(tiles: Tile[], ruleMode: RuleMode): WinAnalysis {
  const cfg = getRuleConfig(ruleMode);
  const expected = cfg.initialHand + 1;
  if (tiles.length !== expected) return { canWin: false, reasons: [`手牌張數需為 ${expected}`] };

  if (ruleMode === 'riichi' && isSevenPairs(tiles)) {
    return { canWin: true, pattern: '七對子', reasons: ['七對子成立'] };
  }

  const counts = toCounts(tiles);
  for (const [k, n] of counts.entries()) {
    if (n >= 2) {
      counts.set(k, n - 2);
      if (canFormMelds(counts, cfg.meldCount)) {
        return { canWin: true, pattern: '標準胡牌', reasons: ['面子手成立'] };
      }
      counts.set(k, n);
    }
  }
  return { canWin: false, reasons: ['尚未滿足胡牌牌型'] };
}

export function hasPon(hand: Tile[], target: Tile): boolean {
  return hand.filter((t) => tileKey(t) === tileKey(target)).length >= 2;
}

export function hasKan(hand: Tile[], target: Tile): boolean {
  return hand.filter((t) => tileKey(t) === tileKey(target)).length >= 3;
}

export function isTanyao(hand: Tile[]): boolean {
  return hand.every((t) => isSimple(t));
}
