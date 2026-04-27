import { useMemo, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { TileView } from '../components/TileView';

export function GamePage({ socket, room, game, privateHand, me }: { socket: Socket; room: any; game: any; privateHand: any; me: any }) {
  const [pick, setPick] = useState<string | null>(null);
  const isMyTurn = game?.currentTurnPlayerId === me.playerId;
  const suggested = useMemo(() => privateHand?.hand?.[0]?.id ? [privateHand.hand[0].id] : [], [privateHand]);

  if (!game) return null;
  return (
    <div className="game-screen neon-bg">
      <div className="table glass">
        <div className="center-status">{isMyTurn ? '輪到你了，請摸牌/出牌' : `等待 ${game.currentTurnPlayerId} 操作`}</div>
        <div>剩餘牌山：{game.wallCount}</div>
        <div>最近棄牌：{game.lastDiscard?.tile?.displayName ?? '無'}</div>
      </div>
      <aside className="sidebar glass">
        <h3>操作</h3>
        <button disabled={!isMyTurn} onClick={() => socket.emit('drawTile', { roomId: room.roomId, playerId: me.playerId })}>摸牌</button>
        <button disabled={!isMyTurn || !pick} onClick={() => socket.emit('discardTile', { roomId: room.roomId, playerId: me.playerId, tileId: pick })}>出牌</button>
        <button onClick={() => socket.emit('requestHint', { roomId: room.roomId, playerId: me.playerId })}>提示</button>
        <h4>玩家</h4>
        {game.players.map((p: any) => <div key={p.playerId}>{p.playerId} 手牌數：{p.handCount}</div>)}
        <h4>遊戲紀錄</h4>
        <div className="log">{game.logs?.map((l: any) => <p key={l.ts + l.playerId}>{l.detail}</p>)}</div>
      </aside>
      <div className="my-hand glass">
        {(privateHand?.hand ?? []).map((tile: any) => (
          <TileView key={tile.id} tile={tile} selected={pick === tile.id} suggested={suggested.includes(tile.id)} onClick={() => setPick(pick === tile.id ? null : tile.id)} />
        ))}
      </div>
    </div>
  );
}
