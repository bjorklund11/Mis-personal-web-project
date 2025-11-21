class MemoryGame {
    constructor() {
        this.cards = [];
        this.moves = 0;
        this.matches = 0;
        this.timeElapsed = 0;
        this.timer = null;
        this.flippedCards = [];
        this.isLocked = false;
        
        // Christmas-themed emojis for card faces
        this.cardSymbols = [
            '🎄', // Christmas Tree
            '🎅', // Santa
            '🎁', // Gift
            '❄️', // Snowflake
            '🦌', // Reindeer
            '🔔', // Bell
            '⛄', // Snowman
            '🕯️', // Candle
        ];

        this.init();
    }

    init() {
        this.gameBoard = document.querySelector('.game-board');
        this.moveCounter = document.getElementById('moveCount');
        this.timeCounter = document.getElementById('timeCount');
        this.bestTimeDisplay = document.getElementById('bestTime');
        this.modal = document.getElementById('winModal');
        
        // Initialize buttons
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('resetButton').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainButton').addEventListener('click', () => {
            this.modal.classList.add('hidden');
            this.resetGame();
            this.startGame();
        });

        // Load best time from localStorage
        this.bestTime = localStorage.getItem('christmasMemoryBestTime');
        if (this.bestTime) {
            this.bestTimeDisplay.textContent = this.formatTime(parseInt(this.bestTime));
        }

        this.createCards();
    }

    createCards() {
        // Create pairs of cards
        const cardPairs = [...this.cardSymbols, ...this.cardSymbols];
        this.shuffleArray(cardPairs);

        // Clear existing cards
        this.gameBoard.innerHTML = '';

        // Create card elements
        cardPairs.forEach((symbol, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = index;
            card.dataset.symbol = symbol;

            card.innerHTML = `
                <div class="card-face card-front">
                    ${symbol}
                </div>
                <div class="card-face card-back"></div>
            `;

            card.addEventListener('click', () => this.flipCard(card));
            this.gameBoard.appendChild(card);
        });

        this.cards = Array.from(document.querySelectorAll('.card'));
    }

    startGame() {
        this.resetGame();
        this.startTimer();
        document.getElementById('startButton').style.display = 'none';
    }

    resetGame() {
        // Reset game state
        this.moves = 0;
        this.matches = 0;
        this.timeElapsed = 0;
        this.flippedCards = [];
        this.isLocked = false;
        
        // Reset UI
        this.moveCounter.textContent = '0';
        this.timeCounter.textContent = '0:00';
        clearInterval(this.timer);
        
        // Reset cards
        this.cards.forEach(card => {
            card.classList.remove('flipped', 'matched');
        });
        
        // Shuffle cards
        const symbols = this.cards.map(card => card.dataset.symbol);
        this.shuffleArray(symbols);
        this.cards.forEach((card, index) => {
            card.dataset.symbol = symbols[index];
            card.querySelector('.card-front').textContent = symbols[index];
        });
    }

    flipCard(card) {
        if (this.isLocked || 
            this.flippedCards.length === 2 || 
            card.classList.contains('flipped') || 
            card.classList.contains('matched')) {
            return;
        }

        // Play jingle sound when card is clicked
        if (typeof christmasSounds !== 'undefined' && christmasSounds) {
            christmasSounds.initAudioContext(); // Ensure audio context is initialized
            
            // Auto-start background music on first card click if not already started
            if (!christmasSounds.musicStarted) {
                christmasSounds.musicStarted = true;
                christmasSounds.startBackgroundMusic();
            }
            
            christmasSounds.playJingle('click');
        }

        // Start timer on first card flip
        if (!this.timer) {
            this.startTimer();
        }

        card.classList.add('flipped');
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.moveCounter.textContent = this.moves;
            this.checkMatch();
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        const match = card1.dataset.symbol === card2.dataset.symbol;

        this.isLocked = true;
        setTimeout(() => {
            if (match) {
                this.handleMatch(card1, card2);
            } else {
                this.handleMismatch(card1, card2);
            }
            this.isLocked = false;
        }, 1000);
    }

    handleMatch(card1, card2) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        this.matches++;

        // Play match jingle
        if (typeof christmasSounds !== 'undefined' && christmasSounds) {
            christmasSounds.playJingle('match');
        }

        if (this.matches === this.cardSymbols.length) {
            this.handleWin();
        }
        this.flippedCards = [];
    }

    handleMismatch(card1, card2) {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        this.flippedCards = [];
    }

    handleWin() {
        clearInterval(this.timer);
        
        // Play victory fanfare
        if (typeof christmasSounds !== 'undefined' && christmasSounds) {
            christmasSounds.playJingle('win');
        }
        
        // Update best time
        if (!this.bestTime || this.timeElapsed < this.bestTime) {
            this.bestTime = this.timeElapsed;
            localStorage.setItem('christmasMemoryBestTime', this.timeElapsed);
            this.bestTimeDisplay.textContent = this.formatTime(this.timeElapsed);
        }

        // Show win modal
        document.getElementById('finalTime').textContent = this.formatTime(this.timeElapsed);
        document.getElementById('finalMoves').textContent = this.moves;
        this.modal.classList.remove('hidden');
    }

    startTimer() {
        clearInterval(this.timer);
        const startTime = Date.now() - (this.timeElapsed * 1000);
        this.timer = setInterval(() => {
            this.timeElapsed = Math.floor((Date.now() - startTime) / 1000);
            this.timeCounter.textContent = this.formatTime(this.timeElapsed);
        }, 1000);
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// Initialize game when the page loads
window.addEventListener('load', () => {
    const game = new MemoryGame();
});