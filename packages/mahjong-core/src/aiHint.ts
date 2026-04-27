import { analyzeWin, hasKan, hasPon } from './handAnalyzer';
import { tileKey } from './tiles';
import type { MahjongGameState, RuleMode, Tile } from './types';

export function getLegalActions(state: MahjongGameState, playerId: string): string[] {
  const p = state.players.find((x) => x.playerId === playerId);
  if (!p) return [];
  const actions: string[] = [];
  if (state.players[state.currentTurn].playerId === playerId) {
    actions.push('discardTile');
    if (p.hand.length % 3 === 1 && state.wall.length > 0) actions.push('drawTile');
    if (analyzeWin(p.hand, state.ruleMode).canWin) actions.push('tsumo');
  } else if (state.lastDiscard) {
    if (hasPon(p.hand, state.lastDiscard.tile)) actions.push('callPon');
    if (hasKan(p.hand, state.lastDiscard.tile)) actions.push('callKan');
    if (analyzeWin([...p.hand, state.lastDiscard.tile], state.ruleMode).canWin) actions.push('callRon');
  }
  return actions;
}

function scoreDiscardCandidate(hand: Tile[], tile: Tile): number {
  const same = hand.filter((t) => tileKey(t) === tileKey(tile)).length;
  if (same >= 2) return 100;
  if (tile.suit === 'wind' || tile.suit === 'dragon') return 5;
  if ((tile.rank ?? 0) === 1 || (tile.rank ?? 0) === 9) return 20;
  const neighbor = hand.some((t) => t.suit === tile.suit && Math.abs((t.rank ?? 0) - (tile.rank ?? 0)) === 1);
  return neighbor ? 80 : 30;
}

export function suggestDiscards(hand: Tile[], _ruleMode: RuleMode): Tile[] {
  return [...hand].sort((a, b) => scoreDiscardCandidate(hand, a) - scoreDiscardCandidate(hand, b)).slice(0, 3);
}

export function getWinningTiles(hand: Tile[], ruleMode: RuleMode): string[] {
  const results = new Set<string>();
  for (const cand of hand) {
    const test = [...hand.filter((t) => t.id !== cand.id), cand];
    if (analyzeWin(test, ruleMode).canWin) results.add(tileKey(cand));
  }
  return [...results];
}

export function getTenpaiInfo(hand: Tile[], ruleMode: RuleMode): { shanten: number; winningTiles: string[] } {
  if (analyzeWin(hand, ruleMode).canWin) return { shanten: 0, winningTiles: [] };
  const winningTiles = getWinningTiles(hand, ruleMode);
  return { shanten: winningTiles.length > 0 ? 1 : 2, winningTiles };
}
