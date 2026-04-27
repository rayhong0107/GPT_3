import { describe, expect, it } from 'vitest';
import { RoomManager } from '../src/rooms/roomManager.js';

describe('room manager', () => {
  it('建立房間與加入', () => {
    const rm = new RoomManager();
    const room = rm.createRoom({ socketId: 's1', playerId: 'p1', nickname: 'A', avatar: '😀' }, 'riichi');
    expect(room.players).toHaveLength(1);
    rm.joinRoom(room.roomId, { socketId: 's2', playerId: 'p2', nickname: 'B', avatar: '😎' });
    expect(rm.rooms.get(room.roomId)?.players).toHaveLength(2);
  });
});
