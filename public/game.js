const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const socket = io();

let myId = null;
let players = {};
let food = {};

const CELL_SIZE = 20;

socket.on('init', (data) => {
    myId = data.id;
    players = data.players;
    food = data.food;
});

socket.on('gameState', (state) => {
    players = state;
    draw();
});

socket.on('playerJoined', (player) => {
    players[player.id] = player;
});

socket.on('playerLeft', (id) => {
    delete players[id];
});

socket.on('foodEaten', (newFood) => {
    food = newFood;
});

socket.on('playerDied', (id) => {
    if (players[id]) {
        players[id].alive = false;
    }
});

document.addEventListener('keydown', (e) => {
    let direction = null;
    switch(e.key) {
        case 'ArrowUp': direction = 'up'; break;
        case 'ArrowDown': direction = 'down'; break;
        case 'ArrowLeft': direction = 'left'; break;
        case 'ArrowRight': direction = 'right'; break;
    }
    if (direction) {
        e.preventDefault();
        socket.emit('changeDirection', direction);
    }
});

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    
    for (let id in players) {
        let player = players[id];
        if (!player.alive) continue;
        
        ctx.fillStyle = player.color;
        player.snake.forEach(segment => {
            ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        });
    }
    
    updateScoreboard();
}

function updateScoreboard() {
    const scoreboard = document.getElementById('scoreboard');
    scoreboard.innerHTML = '<h2>Placar</h2>';
    Object.values(players).forEach(player => {
        scoreboard.innerHTML += `<div>Jogador ${player.id.slice(0,5)}: ${player.score} pontos</div>`;
    });
}
