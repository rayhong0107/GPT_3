import { getLegalActions, discardTile, drawTile } from '@mahjong/core';
import type { Server } from 'socket.io';
import { RoomManager } from './rooms/roomManager.js';

const manager = new RoomManager();

export function setupSocket(io: Server) {
  io.on('connection', (socket) => {
    socket.on('createRoom', ({ nickname, avatar, playerId, ruleMode = 'riichi' }) => {
      const room = manager.createRoom({ socketId: socket.id, nickname, avatar, playerId }, ruleMode);
      socket.join(room.roomId);
      io.to(room.roomId).emit('roomState', room);
    });

    socket.on('joinRoom', ({ roomId, nickname, avatar, playerId }) => {
      const room = manager.joinRoom(roomId, { socketId: socket.id, nickname, avatar, playerId });
      if (!room) return socket.emit('errorMessage', '房間不存在或已滿');
      socket.join(roomId);
      io.to(roomId).emit('roomState', room);
    });

    socket.on('toggleReady', ({ roomId, playerId }) => {
      const room = manager.rooms.get(roomId);
      const p = room?.players.find((x) => x.playerId === playerId);
      if (!room || !p) return;
      p.ready = !p.ready;
      io.to(roomId).emit('roomState', room);
    });

    socket.on('startGame', ({ roomId, playerId }) => {
      const room = manager.rooms.get(roomId);
      if (!room) return;
      if (room.hostPlayerId !== playerId) return socket.emit('errorMessage', '只有房主可開始');
      const started = manager.startGame(roomId);
      if (!started) return socket.emit('errorMessage', '需要 4 名玩家才可開始');
      broadcastGame(io, started.roomId);
    });

    socket.on('drawTile', ({ roomId, playerId }) => {
      const room = manager.rooms.get(roomId);
      if (!room?.game) return;
      const res = drawTile(room.game, playerId);
      if (!res.ok) return socket.emit('errorMessage', res.message);
      broadcastGame(io, roomId);
    });

    socket.on('discardTile', ({ roomId, playerId, tileId }) => {
      const room = manager.rooms.get(roomId);
      if (!room?.game) return;
      const res = discardTile(room.game, playerId, tileId);
      if (!res.ok) return socket.emit('errorMessage', res.message);
      broadcastGame(io, roomId);
    });

    socket.on('requestHint', ({ roomId, playerId }) => {
      const room = manager.rooms.get(roomId);
      if (!room?.game) return;
      socket.emit('legalActions', getLegalActions(room.game, playerId));
    });

    socket.on('sendChatMessage', ({ roomId, playerId, text }) => {
      const room = manager.rooms.get(roomId);
      if (!room) return;
      room.chat.push({ playerId, text, ts: Date.now() });
      io.to(roomId).emit('roomState', room);
    });
  });
}

function broadcastGame(io: Server, roomId: string) {
  const room = manager.rooms.get(roomId);
  if (!room?.game) return;
  const g = room.game;
  io.to(roomId).emit('gameState', {
    roomId: g.roomId,
    ruleMode: g.ruleMode,
    wallCount: g.wall.length,
    currentTurnPlayerId: g.players[g.currentTurn]?.playerId,
    players: g.players.map((p) => ({
      playerId: p.playerId,
      seat: p.seat,
      handCount: p.hand.length,
      discards: p.discards,
      melds: p.melds,
      score: p.score
    })),
    logs: g.logs.slice(-20),
    lastDiscard: g.lastDiscard
  });

  room.players.forEach((rp) => {
    const player = g.players.find((x) => x.playerId === rp.playerId);
    if (player) io.to(rp.socketId).emit('privateHand', { hand: player.hand, legalActions: getLegalActions(g, player.playerId) });
  });
}

export { manager };
