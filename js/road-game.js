class Game {
    constructor() {
        this.player = document.getElementById('player');
        this.gameArea = document.querySelector('.game-area');
        this.score = 0;
        this.lives = 3;
        this.isPlaying = false;
        this.obstacles = [];
        this.playerSpeed = 5;
        this.obstacleSpeed = 3;
        this.spawnRate = 1500;
        this.lastSpawnTime = 0;
        this.animationFrame = null;
        this.playerPos = {
            x: this.gameArea.offsetWidth / 2,
            y: this.gameArea.offsetHeight - 60
        };
        
        // Initialize game
        this.init();
    }

    init() {
        // Set up event listeners
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('restartButton').addEventListener('click', () => this.startGame());
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Set initial high score
        this.highScore = localStorage.getItem('roadDashHighScore') || 0;
        document.getElementById('highScore').textContent = this.highScore;
        
        // Position player
        this.updatePlayerPosition();
    }

    startGame() {
        // Reset game state
        this.score = 0;
        this.lives = 3;
        this.isPlaying = true;
        this.obstacles.forEach(obstacle => obstacle.remove());
        this.obstacles = [];
        this.updateScore();
        this.updateLives();
        
        // Hide menus
        document.querySelector('.game-over').classList.add('hidden');
        document.getElementById('startButton').style.display = 'none';
        
        // Start game loop
        this.gameLoop();
    }

    gameLoop() {
        if (!this.isPlaying) return;

        const currentTime = Date.now();
        
        // Spawn new obstacles
        if (currentTime - this.lastSpawnTime > this.spawnRate) {
            this.spawnObstacle();
            this.lastSpawnTime = currentTime;
        }

        // Update obstacles
        this.updateObstacles();

        // Check collisions
        this.checkCollisions();

        // Continue game loop
        this.animationFrame = requestAnimationFrame(() => this.gameLoop());
    }

    spawnObstacle() {
        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';
        
        // Random size and position
        const width = Math.random() * 60 + 40;
        const height = Math.random() * 20 + 20;
        const x = Math.random() * (this.gameArea.offsetWidth - width);
        
        obstacle.style.width = width + 'px';
        obstacle.style.height = height + 'px';
        obstacle.style.left = x + 'px';
        obstacle.style.top = '-50px';
        
        this.gameArea.appendChild(obstacle);
        this.obstacles.push(obstacle);

        // Increase difficulty over time
        this.spawnRate = Math.max(500, 1500 - this.score * 10);
        this.obstacleSpeed = Math.min(8, 3 + this.score / 100);
    }

    updateObstacles() {
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            const top = obstacle.offsetTop;
            
            if (top > this.gameArea.offsetHeight) {
                obstacle.remove();
                this.obstacles.splice(i, 1);
                this.increaseScore();
            } else {
                obstacle.style.top = (top + this.obstacleSpeed) + 'px';
            }
        }
    }

    handleKeyPress(e) {
        if (!this.isPlaying) return;

        const key = e.key.toLowerCase();
        const moveAmount = this.playerSpeed;

        switch (key) {
            case 'arrowleft':
            case 'a':
                this.playerPos.x = Math.max(0, this.playerPos.x - moveAmount);
                break;
            case 'arrowright':
            case 'd':
                this.playerPos.x = Math.min(
                    this.gameArea.offsetWidth - this.player.offsetWidth,
                    this.playerPos.x + moveAmount
                );
                break;
            case 'arrowup':
            case 'w':
                this.playerPos.y = Math.max(0, this.playerPos.y - moveAmount);
                break;
            case 'arrowdown':
            case 's':
                this.playerPos.y = Math.min(
                    this.gameArea.offsetHeight - this.player.offsetHeight,
                    this.playerPos.y + moveAmount
                );
                break;
        }

        this.updatePlayerPosition();
    }

    updatePlayerPosition() {
        this.player.style.transform = `translate(${this.playerPos.x}px, ${this.playerPos.y}px)`;
    }

    checkCollisions() {
        const playerRect = this.player.getBoundingClientRect();

        for (const obstacle of this.obstacles) {
            const obstacleRect = obstacle.getBoundingClientRect();

            if (this.isColliding(playerRect, obstacleRect)) {
                this.handleCollision();
                break;
            }
        }

        // Check if player reached top
        if (this.playerPos.y <= 0) {
            this.increaseScore(10); // Bonus points for reaching top
            this.playerPos.y = this.gameArea.offsetHeight - 60;
            this.updatePlayerPosition();
        }
    }

    isColliding(rect1, rect2) {
        return !(rect1.right < rect2.left || 
                rect1.left > rect2.right || 
                rect1.bottom < rect2.top || 
                rect1.top > rect2.bottom);
    }

    handleCollision() {
        this.lives--;
        this.updateLives();
        
        // Visual feedback
        this.player.style.backgroundColor = '#e74c3c';
        setTimeout(() => {
            this.player.style.backgroundColor = '#3498db';
        }, 200);

        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    increaseScore(amount = 1) {
        this.score += amount;
        this.updateScore();
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('finalScore').textContent = this.score;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('roadDashHighScore', this.highScore);
            document.getElementById('highScore').textContent = this.highScore;
        }
    }

    updateLives() {
        document.getElementById('lives').textContent = this.lives;
    }

    gameOver() {
        this.isPlaying = false;
        cancelAnimationFrame(this.animationFrame);
        document.querySelector('.game-over').classList.remove('hidden');
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    const game = new Game();
});