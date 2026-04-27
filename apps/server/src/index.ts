import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { setupSocket } from './socket.js';

const app = express();
app.use(cors());
app.get('/health', (_req, res) => res.json({ ok: true, service: 'mahjong-server' }));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });
setupSocket(io);

const port = Number(process.env.PORT || 3001);
httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Mahjong server running at http://localhost:${port}`);
});
