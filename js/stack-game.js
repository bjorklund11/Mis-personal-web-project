class Block {
    constructor(x, y, width, height, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.moving = false;
        this.speed = 3;
        this.direction = 1;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Add 3D effect
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(this.x, this.y, this.width, 5);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(this.x, this.y + this.height - 5, this.width, 5);
    }

    update(canvasWidth) {
        if (this.moving) {
            this.x += this.speed * this.direction;
            
            if (this.x + this.width > canvasWidth) {
                this.x = canvasWidth - this.width;
                this.direction = -1;
            } else if (this.x < 0) {
                this.x = 0;
                this.direction = 1;
            }
        }
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.score = 0;
        this.highScore = localStorage.getItem('stackHighScore') || 0;
        this.blocks = [];
        this.gameOver = false;
        this.animationId = null;
        this.blockColors = [
            '#FF3366',
            '#FF6633',
            '#FFCC33',
            '#33FF66',
            '#33FFCC',
            '#3366FF'
        ];

        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Event listeners
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') this.dropBlock();
        });
        this.canvas.addEventListener('click', () => this.dropBlock());
        document.getElementById('startButton').addEventListener('click', () => this.startGame());

        // Initialize the score display
        this.updateScore(0);
        document.getElementById('highScore').textContent = this.highScore;
    }

    resize() {
        this.canvas.width = Math.min(window.innerWidth * 0.8, 800);
        this.canvas.height = window.innerHeight * 0.7;
        if (this.blocks.length === 0) {
            this.initializeFirstBlock();
        }
    }

    initializeFirstBlock() {
        const blockWidth = this.canvas.width * 0.3;
        const blockHeight = 40;
        const y = this.canvas.height - blockHeight;
        const x = (this.canvas.width - blockWidth) / 2;
        
        this.blocks.push(new Block(x, y, blockWidth, blockHeight, this.blockColors[0]));
        this.currentBlockIndex = 0;
    }

    startGame() {
        // Reset game state
        this.blocks = [];
        this.score = 0;
        this.gameOver = false;
        this.updateScore(0);
        document.getElementById('startButton').style.display = 'none';
        
        // Initialize first block
        this.initializeFirstBlock();
        
        // Start game loop
        this.gameLoop();
    }

    createNewBlock() {
        const lastBlock = this.blocks[this.blocks.length - 1];
        const newY = lastBlock.y - lastBlock.height;
        const colorIndex = this.blocks.length % this.blockColors.length;
        
        const newBlock = new Block(
            0,
            newY,
            lastBlock.width,
            lastBlock.height,
            this.blockColors[colorIndex]
        );
        
        newBlock.moving = true;
        this.blocks.push(newBlock);
    }

    dropBlock() {
        if (this.gameOver) return;
        
        const currentBlock = this.blocks[this.blocks.length - 1];
        if (!currentBlock.moving) return;
        
        currentBlock.moving = false;
        
        // Check overlap with previous block
        const previousBlock = this.blocks[this.blocks.length - 2];
        const overlap = this.calculateOverlap(currentBlock, previousBlock);
        
        if (overlap <= 0) {
            this.gameOver = true;
            this.handleGameOver();
            return;
        }
        
        // Adjust current block size and position based on overlap
        const overhangLeft = currentBlock.x - previousBlock.x;
        const overhangRight = (currentBlock.x + currentBlock.width) - (previousBlock.x + previousBlock.width);
        
        if (overhangLeft > 0) {
            currentBlock.x = previousBlock.x;
        }
        
        currentBlock.width = overlap;
        
        // Update score
        this.updateScore(this.score + 1);
        
        // Create new block for next level
        this.createNewBlock();
    }

    calculateOverlap(currentBlock, previousBlock) {
        const overlapLeft = Math.max(currentBlock.x, previousBlock.x);
        const overlapRight = Math.min(
            currentBlock.x + currentBlock.width,
            previousBlock.x + previousBlock.width
        );
        return overlapRight - overlapLeft;
    }

    updateScore(newScore) {
        this.score = newScore;
        document.getElementById('score').textContent = this.score;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('stackHighScore', this.highScore);
            document.getElementById('highScore').textContent = this.highScore;
        }
    }

    handleGameOver() {
        cancelAnimationFrame(this.animationId);
        document.getElementById('startButton').style.display = 'block';
        document.getElementById('startButton').textContent = 'Play Again';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background grid
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        const gridSize = 30;
        
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
        
        // Draw blocks
        this.blocks.forEach(block => block.draw(this.ctx));
    }

    gameLoop() {
        if (!this.gameOver) {
            const currentBlock = this.blocks[this.blocks.length - 1];
            currentBlock.update(this.canvas.width);
            this.draw();
            this.animationId = requestAnimationFrame(() => this.gameLoop());
        }
    }
}

// Initialize game when window loads
window.addEventListener('load', () => {
    const game = new Game();
});