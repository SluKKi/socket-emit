import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Раздача статических файлов из папки client
app.use(express.static(path.join(__dirname, '../client')));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
  }
});

const PORT = 3000;

io.on('connection', (socket) => {
  console.log(`[CONNECTION] User connected: ${socket.id}`);

  socket.emit('server-message', 'Добро пожаловать! Вы подключены к серверу.');

  socket.broadcast.emit('server-message', 'Пользователь подключился');

  socket.on('client-message', (message: string) => {
    console.log(`[MESSAGE] From ${socket.id}: ${message}`);

    socket.emit('server-message', message);

    socket.broadcast.emit('server-message', message);
  });

  socket.on('disconnect', () => {
    console.log(`[DISCONNECT] User disconnected: ${socket.id}`);
    socket.broadcast.emit('server-message', 'Пользователь отключился');
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
});

