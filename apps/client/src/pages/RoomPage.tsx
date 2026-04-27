import type { Socket } from 'socket.io-client';

export function RoomPage({ socket, room, me }: { socket: Socket; room: any; me: any }) {
  if (!room) return null;
  const self = room.players.find((p: any) => p.playerId === me.playerId);
  return (
    <div className="screen neon-bg">
      <div className="glass panel">
        <h2>房間碼：{room.roomId}</h2>
        <div className="seats">
          {[0, 1, 2, 3].map((seat) => {
            const p = room.players.find((x: any) => x.seat === seat);
            return <div key={seat} className="seat-card">{p ? `${p.avatar} ${p.nickname}` : '等待加入...'}</div>;
          })}
        </div>
        <p>規則：{room.ruleMode === 'riichi' ? '日麻' : '台麻'}</p>
        {self && <button onClick={() => socket.emit('toggleReady', { roomId: room.roomId, playerId: me.playerId })}>{self.ready ? '取消準備' : '準備'}</button>}
        {room.hostPlayerId === me.playerId && <button onClick={() => socket.emit('startGame', { roomId: room.roomId, playerId: me.playerId })}>開始遊戲</button>}
      </div>
    </div>
  );
}
