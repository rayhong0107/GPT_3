export type Suit = 'man' | 'pin' | 'sou' | 'wind' | 'dragon' | 'flower' | 'season';
export type Honor = 'east' | 'south' | 'west' | 'north' | 'white' | 'green' | 'red';
export type RuleMode = 'taiwanese' | 'riichi';

export interface Tile {
  id: string;
  suit: Suit;
  rank?: number;
  honor?: Honor;
  copyIndex: 0 | 1 | 2 | 3;
  displayName: string;
}

export interface TileType {
  suit: Suit;
  rank?: number;
  honor?: Honor;
}

export interface Meld {
  type: 'chi' | 'pon' | 'kan' | 'pair';
  tiles: Tile[];
  open?: boolean;
}

export interface WinAnalysis {
  canWin: boolean;
  pattern?: string;
  groups?: Meld[];
  pair?: Tile[];
  waits?: TileType[];
  reasons: string[];
}

export interface PlayerState {
  playerId: string;
  seat: number;
  hand: Tile[];
  discards: Tile[];
  melds: Meld[];
  score: number;
  ready: boolean;
  isBot?: boolean;
  riichi?: boolean;
  furiten?: boolean;
}

export interface ActionLog {
  ts: number;
  playerId: string;
  action: string;
  detail: string;
}

export interface MahjongGameState {
  roomId: string;
  ruleMode: RuleMode;
  players: PlayerState[];
  wall: Tile[];
  dealerIndex: number;
  currentTurn: number;
  phase: 'waiting' | 'playing' | 'finished';
  lastDiscard?: { tile: Tile; by: string };
  winnerId?: string;
  logs: ActionLog[];
}

export interface RuleConfig {
  initialHand: number;
  dealerStartHand: number;
  meldCount: number;
  useFlowers: boolean;
}
