import { createInitialGameState } from '@mahjong/core';
import type { MahjongGameState, RuleMode } from '@mahjong/core';

export interface RoomPlayer {
  socketId: string;
  playerId: string;
  nickname: string;
  avatar: string;
  ready: boolean;
  seat?: number;
  spectator?: boolean;
}

export interface RoomState {
  roomId: string;
  hostPlayerId: string;
  ruleMode: RuleMode;
  hintsEnabled: boolean;
  allowSpectator: boolean;
  allowBotFill: boolean;
  players: RoomPlayer[];
  spectators: RoomPlayer[];
  chat: Array<{ playerId: string; text: string; ts: number }>;
  game?: MahjongGameState;
}

const randomCode = () => Math.random().toString(36).slice(2, 7).toUpperCase();

export class RoomManager {
  rooms = new Map<string, RoomState>();

  createRoom(host: Omit<RoomPlayer, 'ready'>, ruleMode: RuleMode): RoomState {
    let code = randomCode();
    while (this.rooms.has(code)) code = randomCode();
    const room: RoomState = {
      roomId: code,
      hostPlayerId: host.playerId,
      ruleMode,
      hintsEnabled: true,
      allowSpectator: true,
      allowBotFill: false,
      players: [{ ...host, ready: false, seat: 0 }],
      spectators: [],
      chat: []
    };
    this.rooms.set(code, room);
    return room;
  }

  joinRoom(roomId: string, user: Omit<RoomPlayer, 'ready'>): RoomState | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    if (room.players.length < 4) room.players.push({ ...user, ready: false, seat: room.players.length });
    else if (room.allowSpectator) room.spectators.push({ ...user, ready: false, spectator: true });
    else return undefined;
    return room;
  }

  startGame(roomId: string): RoomState | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    const ids = room.players.slice(0, 4).map((p) => p.playerId);
    if (ids.length < 4) return undefined;
    room.game = createInitialGameState(roomId, ids, room.ruleMode);
    return room;
  }
}
