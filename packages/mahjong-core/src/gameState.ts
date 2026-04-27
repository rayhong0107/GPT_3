import { analyzeWin, hasKan, hasPon } from './handAnalyzer';
import { getRuleConfig } from './rules';
import { buildWall, shuffleTiles, sortTiles, tileKey } from './tiles';
import type { ActionLog, MahjongGameState, PlayerState, RuleMode, Tile } from './types';

export function createInitialGameState(roomId: string, playerIds: string[], ruleMode: RuleMode): MahjongGameState {
  const players: PlayerState[] = playerIds.map((playerId, seat) => ({
    playerId,
    seat,
    hand: [],
    discards: [],
    melds: [],
    score: 25000,
    ready: false,
    riichi: false,
    furiten: false
  }));
  const state: MahjongGameState = {
    roomId,
    ruleMode,
    players,
    wall: [],
    dealerIndex: 0,
    currentTurn: 0,
    phase: 'waiting',
    logs: []
  };
  return dealHands(state);
}

export function dealHands(state: MahjongGameState): MahjongGameState {
  const cfg = getRuleConfig(state.ruleMode);
  let wall = shuffleTiles(buildWall(state.ruleMode));
  state.players.forEach((p, idx) => {
    const count = idx === state.dealerIndex ? cfg.dealerStartHand : cfg.initialHand;
    p.hand = sortTiles(wall.slice(0, count));
    wall = wall.slice(count);
  });
  state.wall = wall;
  state.phase = 'playing';
  state.logs.push({ ts: Date.now(), playerId: 'system', action: 'deal', detail: '完成發牌' });
  return state;
}

export function drawTile(state: MahjongGameState, playerId: string): { ok: boolean; message?: string; tile?: Tile } {
  const current = state.players[state.currentTurn];
  if (current.playerId !== playerId) return { ok: false, message: '還沒輪到你' };
  const tile = state.wall.shift();
  if (!tile) return { ok: false, message: '牌山已空' };
  current.hand.push(tile);
  current.hand = sortTiles(current.hand);
  state.logs.push(log(playerId, 'draw', `摸牌 ${tile.displayName}`));
  return { ok: true, tile };
}

export function discardTile(state: MahjongGameState, playerId: string, tileId: string): { ok: boolean; message?: string; tile?: Tile } {
  const current = state.players[state.currentTurn];
  if (current.playerId !== playerId) return { ok: false, message: '還沒輪到你' };
  const idx = current.hand.findIndex((t) => t.id === tileId);
  if (idx === -1) return { ok: false, message: '這張牌不能打出' };
  const [tile] = current.hand.splice(idx, 1);
  current.discards.push(tile);
  state.lastDiscard = { tile, by: playerId };
  state.currentTurn = (state.currentTurn + 1) % state.players.length;
  state.logs.push(log(playerId, 'discard', `打出 ${tile.displayName}`));
  return { ok: true, tile };
}

export function checkCalls(state: MahjongGameState, playerId: string): string[] {
  if (!state.lastDiscard) return [];
  const target = state.lastDiscard.tile;
  const p = state.players.find((x) => x.playerId === playerId);
  if (!p) return [];
  const actions: string[] = [];
  if (hasPon(p.hand, target)) actions.push('pon');
  if (hasKan(p.hand, target)) actions.push('kan');
  const win = analyzeWin([...p.hand, target], state.ruleMode);
  if (win.canWin) actions.push('ron');
  return actions;
}

export function claimPon(state: MahjongGameState, playerId: string): { ok: boolean; message?: string } {
  if (!state.lastDiscard) return { ok: false, message: '目前不能碰' };
  const p = state.players.find((x) => x.playerId === playerId);
  if (!p) return { ok: false, message: '玩家不存在' };
  const key = tileKey(state.lastDiscard.tile);
  const same = p.hand.filter((t) => tileKey(t) === key);
  if (same.length < 2) return { ok: false, message: '目前不能碰' };
  p.hand = p.hand.filter((t, i) => !(tileKey(t) === key && i < p.hand.findIndex((x) => tileKey(x) === key) + 2));
  p.melds.push({ type: 'pon', tiles: [same[0], same[1], state.lastDiscard.tile], open: true });
  state.currentTurn = p.seat;
  state.logs.push(log(playerId, 'pon', `碰 ${state.lastDiscard.tile.displayName}`));
  return { ok: true };
}

function log(playerId: string, action: string, detail: string): ActionLog {
  return { ts: Date.now(), playerId, action, detail };
}
