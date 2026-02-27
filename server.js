const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.get('/', (req, res) => {
    res.send('🔥 Сервер Нижегородска работает!');
});

// Хранилище игроков
const players = {};

io.on('connection', (socket) => {
    console.log('✅ Игрок зашёл:', socket.id);
    
    // Отправляем новому игроку список всех кто уже в игре
    socket.emit('currentPlayers', players);
    
    // Добавляем нового игрока в общий список
    players[socket.id] = {
        id: socket.id,
        x: 0,
        y: 0,
        z: 0,
        name: 'Игрок'
    };
    
    // Сообщаем всем остальным, что появился новый игрок
    socket.broadcast.emit('newPlayer', players[socket.id]);
    
    // Слушаем перемещения игрока
    socket.on('playerMove', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            players[socket.id].z = data.z;
            
            // Отправляем всем позицию этого игрока
            socket.broadcast.emit('playerMoved', {
                id: socket.id,
                x: data.x,
                y: data.y,
                z: data.z
            });
        }
    });
    
    // Когда игрок отключается
    socket.on('disconnect', () => {
        console.log('❌ Игрок ушёл:', socket.id);
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
});