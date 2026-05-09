const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

let players = {};
let food = { x: Math.floor(Math.random() * 40), y: Math.floor(Math.random() * 40) };

io.on('connection', (socket) => {
    console.log('Player connected:', socket.id);
    
    players[socket.id] = {
        id: socket.id,
        snake: [{ x: 20, y: 20 }],
        direction: 'right',
        score: 0,
        alive: true,
        color: '#' + Math.floor(Math.random()*16777215).toString(16)
    };
    
    socket.emit('init', { id: socket.id, players, food });
    socket.broadcast.emit('playerJoined', players[socket.id]);
    
    socket.on('changeDirection', (direction) => {
        if (players[socket.id]) {
            players[socket.id].direction = direction;
        }
    });
    
    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerLeft', socket.id);
    });
});

function gameLoop() {
    for (let id in players) {
        let player = players[id];
        if (!player.alive) continue;
        
        let head = { ...player.snake[0] };
        
        switch(player.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }
        
        if (head.x < 0 || head.x >= 40 || head.y < 0 || head.y >= 40) {
            player.alive = false;
            io.emit('playerDied', id);
            continue;
        }
        
        for (let otherId in players) {
            if (players[otherId].snake.some(segment => segment.x === head.x && segment.y === head.y)) {
                player.alive = false;
                io.emit('playerDied', id);
                break;
            }
        }
        
        if (player.alive) {
            player.snake.unshift(head);
            
            if (head.x === food.x && head.y === food.y) {
                player.score++;
                food = { x: Math.floor(Math.random() * 40), y: Math.floor(Math.random() * 40) };
                io.emit('foodEaten', food);
            } else {
                player.snake.pop();
            }
        }
    }
    
    io.emit('gameState', players);
}

setInterval(gameLoop, 100);

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server running on port ${PORT}`));
