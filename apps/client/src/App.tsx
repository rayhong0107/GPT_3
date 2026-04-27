import { useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { GamePage } from './pages/GamePage';
import { LobbyPage } from './pages/LobbyPage';
import { RoomPage } from './pages/RoomPage';

export type Page = 'lobby' | 'room' | 'game';

export default function App() {
  const [page, setPage] = useState<Page>('lobby');
  const [roomState, setRoomState] = useState<any>();
  const [gameState, setGameState] = useState<any>();
  const [privateHand, setPrivateHand] = useState<any>();
  const [me, setMe] = useState({ playerId: `p-${Math.random().toString(36).slice(2, 6)}`, nickname: '', avatar: '🀄' });

  const serverUrl = useMemo(() => (localStorage.getItem('serverUrl') || `${location.protocol}//${location.hostname}:3001`), []);
  const socket: Socket = useMemo(() => io(serverUrl), [serverUrl]);

  useMemo(() => {
    socket.on('roomState', (room) => {
      setRoomState(room);
      setPage(room.game ? 'game' : 'room');
    });
    socket.on('gameState', setGameState);
    socket.on('privateHand', setPrivateHand);
    socket.on('errorMessage', (m) => alert(m));
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  if (page === 'lobby') return <LobbyPage socket={socket} me={me} setMe={setMe} setPage={setPage} />;
  if (page === 'room') return <RoomPage socket={socket} room={roomState} me={me} />;
  return <GamePage socket={socket} room={roomState} game={gameState} privateHand={privateHand} me={me} />;
}
