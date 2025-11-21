// Christmas Sound Effects
class ChristmasSounds {
    constructor() {
        this.audioContext = null;
        this.backgroundMusic = document.getElementById('backgroundMusic');
        this.musicPlaying = false;
        this.ambientMusicInterval = null;
        this.musicStarted = false;
        this.init();
    }

    init() {
        // Initialize Web Audio API (will be created on first user interaction)
        this.audioContext = null;

        // Setup music toggle button
        const musicToggle = document.getElementById('musicToggle');
        const musicToggleText = document.getElementById('musicToggleText');
        
        if (musicToggle) {
            musicToggle.addEventListener('click', () => {
                this.initAudioContext(); // Initialize on first click
                this.toggleMusic(musicToggleText);
            });
        }

        // Try to load background music if available
        if (this.backgroundMusic) {
            this.backgroundMusic.volume = 0.3; // Lower volume for background music
            this.backgroundMusic.addEventListener('ended', () => {
                this.backgroundMusic.currentTime = 0;
                this.backgroundMusic.play();
            });
        }

        // Auto-start music on first user interaction
        const startMusicOnInteraction = () => {
            if (!this.musicStarted) {
                this.musicStarted = true;
                this.initAudioContext();
                this.startBackgroundMusic();
                // Remove listeners after first interaction
                document.removeEventListener('click', startMusicOnInteraction);
                document.removeEventListener('touchstart', startMusicOnInteraction);
            }
        };

        // Listen for first user interaction to start music
        document.addEventListener('click', startMusicOnInteraction, { once: true });
        document.addEventListener('touchstart', startMusicOnInteraction, { once: true });
    }

    initAudioContext() {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.log('Web Audio API not supported');
            }
        }
    }

    startBackgroundMusic() {
        if (this.musicPlaying) return;

        // Try to play audio file first
        if (this.backgroundMusic && this.backgroundMusic.src) {
            this.backgroundMusic.play().then(() => {
                this.musicPlaying = true;
                const toggleText = document.getElementById('musicToggleText');
                if (toggleText) toggleText.textContent = 'Pause Music';
            }).catch(() => {
                // If audio file fails, use generated music
                this.playAmbientMusic();
            });
        } else {
            // No audio file, use generated music
            this.playAmbientMusic();
        }
    }

    toggleMusic(toggleText) {
        if (this.musicPlaying) {
            this.stopBackgroundMusic();
            if (toggleText) toggleText.textContent = 'Play Music';
        } else {
            this.startBackgroundMusic();
            if (toggleText) toggleText.textContent = 'Pause Music';
        }
    }

    stopBackgroundMusic() {
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
        }
        if (this.ambientMusicInterval) {
            clearInterval(this.ambientMusicInterval);
            this.ambientMusicInterval = null;
        }
        this.musicPlaying = false;
    }

    // Generate a simple Christmas jingle using Web Audio API
    playJingle(type = 'click') {
        this.initAudioContext();
        
        if (!this.audioContext) {
            return;
        }

        // Resume audio context if suspended (browser autoplay policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // Different jingle patterns for different events
        if (type === 'click') {
            // Simple bell-like jingle for card clicks
            oscillator.frequency.setValueAtTime(523.25, now); // C5
            oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            
            oscillator.start(now);
            oscillator.stop(now + 0.3);
        } else if (type === 'match') {
            // Success jingle for matches
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C
            notes.forEach((freq, index) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.frequency.value = freq;
                osc.type = 'sine';
                
                gain.gain.setValueAtTime(0.2, now + index * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.1 + 0.2);
                
                osc.start(now + index * 0.1);
                osc.stop(now + index * 0.1 + 0.2);
            });
        } else if (type === 'win') {
            // Victory fanfare
            const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C, E, G, C, E
            notes.forEach((freq, index) => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.frequency.value = freq;
                osc.type = 'sine';
                
                gain.gain.setValueAtTime(0.25, now + index * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.08 + 0.3);
                
                osc.start(now + index * 0.08);
                osc.stop(now + index * 0.08 + 0.3);
            });
        }
    }

    // Generate ambient Christmas music using Web Audio API
    playAmbientMusic() {
        if (!this.audioContext) {
            this.initAudioContext();
        }
        
        if (!this.audioContext) return;

        // Resume audio context if suspended
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        this.musicPlaying = true;
        const toggleText = document.getElementById('musicToggleText');
        if (toggleText) toggleText.textContent = 'Pause Music';

        // Clear any existing interval
        if (this.ambientMusicInterval) {
            clearInterval(this.ambientMusicInterval);
        }

        // Create a continuous Christmas melody loop
        const playMelody = () => {
            if (!this.musicPlaying) return;

            const now = this.audioContext.currentTime;
            
            // "Jingle Bells" melody (simplified, continuous loop)
            const melody = [
                { freq: 523.25, time: 0, duration: 0.3 },      // C
                { freq: 523.25, time: 0.3, duration: 0.3 },   // C
                { freq: 523.25, time: 0.6, duration: 0.6 },   // C (longer)
                { freq: 523.25, time: 1.2, duration: 0.3 },   // C
                { freq: 523.25, time: 1.5, duration: 0.3 },   // C
                { freq: 523.25, time: 1.8, duration: 0.6 },   // C (longer)
                { freq: 659.25, time: 2.4, duration: 0.3 },   // E
                { freq: 523.25, time: 2.7, duration: 0.3 },   // C
                { freq: 587.33, time: 3.0, duration: 0.3 },  // D
                { freq: 493.88, time: 3.3, duration: 0.6 },  // B (longer)
            ];

            melody.forEach(note => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.frequency.value = note.freq;
                osc.type = 'sine';
                
                gain.gain.setValueAtTime(0.08, now + note.time);
                gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration);
                
                osc.start(now + note.time);
                osc.stop(now + note.time + note.duration);
            });
        };

        // Play melody immediately
        playMelody();

        // Loop the melody every 4 seconds
        this.ambientMusicInterval = setInterval(() => {
            if (this.musicPlaying) {
                playMelody();
            }
        }, 4000);
    }
}

// Initialize Christmas sounds when DOM is ready
let christmasSounds;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        christmasSounds = new ChristmasSounds();
    });
} else {
    christmasSounds = new ChristmasSounds();
}

