import { useState } from 'react';
import type { Socket } from 'socket.io-client';

export function LobbyPage({ socket, me }: { socket: Socket; me: any; setMe: any; setPage: any }) {
  const [nickname, setNickname] = useState(me.nickname || '雀士');
  const [avatar, setAvatar] = useState(me.avatar || '🀄');
  const [ruleMode, setRuleMode] = useState<'riichi' | 'taiwanese'>('riichi');
  const [roomId, setRoomId] = useState('');

  return (
    <div className="screen neon-bg">
      <div className="glass panel">
        <h1>🌙 二次元 LAN 麻將對戰</h1>
        <p>同一 Wi-Fi 連線，主機開房全員可加入。</p>
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="暱稱" />
        <div className="avatar-row">
          {['😀', '🧠', '😼', '🌸'].map((a) => (
            <button key={a} className={avatar === a ? 'active' : ''} onClick={() => setAvatar(a)}>{a}</button>
          ))}
        </div>
        <div className="rule-cards">
          <button className={ruleMode === 'taiwanese' ? 'active' : ''} onClick={() => setRuleMode('taiwanese')}>台麻 16 張・花牌</button>
          <button className={ruleMode === 'riichi' ? 'active' : ''} onClick={() => setRuleMode('riichi')}>日麻 13 張・立直</button>
        </div>
        <button onClick={() => socket.emit('createRoom', { ...me, nickname, avatar, ruleMode })}>建立房間</button>
        <div className="row">
          <input value={roomId} onChange={(e) => setRoomId(e.target.value.toUpperCase())} placeholder="輸入房號" />
          <button onClick={() => socket.emit('joinRoom', { roomId, ...me, nickname, avatar })}>加入房間</button>
        </div>
      </div>
    </div>
  );
}
