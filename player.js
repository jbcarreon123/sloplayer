class AdSystem {
    constructor() {
        this.adFiles = [
            'audio-1.mp3',
            'audio-2.mp3',
        ];
        this.isPremium = localStorage.getItem('isPremium') === 'true';
        this.adPlayer = null;
        this.adCount = 0;
        this.maxAdsPerSession = 500000;
        this.init();
    }

    init() {
        this.adPlayer = new Audio();
        this.adPlayer.addEventListener('ended', () => this.onAdEnded());
    }

    playAd() {
        if (this.isPremium || this.adCount >= this.maxAdsPerSession) {
            return Promise.resolve();
        }

        const randomAd = this.adFiles[Math.floor(Math.random() * this.adFiles.length)];
        this.adPlayer.src = randomAd;
        this.adCount++;

        // Show ad notification
        this.showAdNotification();

        return new Promise((resolve) => {
            this.adResolve = resolve;
            this.adPlayer.play().catch(err => {
                console.log('Ad playback error:', err);
                resolve();
            });
        });
    }

    onAdEnded() {
        if (this.adResolve) {
            this.adResolve();
        }
    }

    showAdNotification() {
        const notification = document.createElement('div');
        notification.className = 'ad-notification';
        notification.innerHTML = `
            <div class="ad-content">
                <span class="ad-icon">📢</span>
                <span class="ad-text">Advertisement - Upgrade to Premium to remove ads</span>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
}

const adSystem = new AdSystem();

class PremiumLock {
    constructor() {
        this.lockedButtons = this.getRandomLockedButtons();
        this.init();
    }

    getRandomLockedButtons() {
        const allButtons = [
            'prev-btn',
            'next-btn',
            'boost-btn',
            'clear-all-btn',
            'video-prev-btn',
            'video-next-btn',
            'video-fullscreen-btn',
            'video-clear-all-btn'
        ];

        // Randomly select 2-4 buttons to lock
        const lockCount = Math.floor(Math.random() * 3) + 2;
        const shuffled = allButtons.sort(() => Math.random() - 0.5);
        return shuffled.slice(0, lockCount);
    }

    init() {
        this.lockedButtons.forEach(buttonId => {
            this.lockButton(buttonId);
        });
    }

    lockButton(buttonId) {
        const button = document.getElementById(buttonId);
        if (!button) return;

        button.classList.add('premium-locked');
        button.disabled = true;

        const originalText = button.textContent;
        button.innerHTML = `🔒 ${originalText}`;

        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.showPremiumPrompt(buttonId);
        }, true);

        button.style.pointerEvents = 'auto';
    }

    showPremiumPrompt(buttonId) {
        // Remove existing modal if any
        const existingModal = document.querySelector('.premium-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.className = 'premium-modal';
        modal.innerHTML = `
            <div class="premium-content">
                <h2>🔒 Premium Feature</h2>
                <p>This feature is locked for free users.</p>
                <p class="feature-hint">Upgrade to Premium to unlock all features randomly!</p>
                <div class="premium-buttons">
                    <a href="upgrade.html" class="premium-btn upgrade-btn">Upgrade Now</a>
                    <button class="premium-btn close-btn">Maybe Later</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Add click handlers
        const closeBtn = modal.querySelector('.close-btn');
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }
        });

        setTimeout(() => modal.classList.add('show'), 10);
    }
}

const premiumLock = new PremiumLock();

class MusicPlayer {
    constructor() {
        this.currentIndex = 0;
        this.tracks = [];
        this.isPlaying = false;
        this.isBoosted = false;
        this.autoplayEnabled = false;
        this.baseVolume = 0.7;
        this.init();
    }

    async init() {
        await musicDB.init();
        this.checkAutoplayPrompt();
        this.setupEventListeners();
        await this.loadPlaylist();
    }

    checkAutoplayPrompt() {
        const autoplayPrompt = document.getElementById('autoplay-prompt');
        const autoplaySetting = localStorage.getItem('autoplayEnabled');

        if (autoplaySetting === null) {
            autoplayPrompt.classList.add('show');
            
            document.getElementById('autoplay-yes').addEventListener('click', () => {
                this.setAutoplay(true);
                autoplayPrompt.classList.remove('show');
            });

            document.getElementById('autoplay-no').addEventListener('click', () => {
                this.setAutoplay(false);
                autoplayPrompt.classList.remove('show');
            });
        } else {
            this.autoplayEnabled = autoplaySetting === 'true';
            this.updateAutoplayUI();
        }
    }

    setAutoplay(enabled) {
        this.autoplayEnabled = enabled;
        localStorage.setItem('autoplayEnabled', enabled);
        this.updateAutoplayUI();
        this.showNotification(
            enabled ? '🤖 Advanced AI Autoplay activated!' : '✓ AI mode disabled!',
            'success'
        );
    }

    updateAutoplayUI() {
        const toggle = document.getElementById('autoplay-toggle');
        const label = toggle.querySelector('.autoplay-label');
        const icon = toggle.querySelector('.autoplay-icon');

        if (this.autoplayEnabled) {
            toggle.classList.add('active');
            label.textContent = 'AI: ON';
            icon.textContent = '🤖';
        } else {
            toggle.classList.remove('active');
            label.textContent = 'AI: OFF';
            icon.textContent = '🤖';
        }
    }

    setupEventListeners() {
        const fileInput = document.getElementById('file-input');
        const playBtn = document.getElementById('play-btn');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const audioPlayer = document.getElementById('audio-player');
        const progressBar = document.getElementById('progress-bar');
        const volumeSlider = document.getElementById('volume-slider');
        const boostBtn = document.getElementById('boost-btn');
        const clearAllBtn = document.getElementById('clear-all-btn');
        const autoplayToggle = document.getElementById('autoplay-toggle');

        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        playBtn.addEventListener('click', () => this.togglePlay());
        
        if (!prevBtn.classList.contains('premium-locked')) {
            prevBtn.addEventListener('click', () => this.previousTrack());
        }
        
        if (!nextBtn.classList.contains('premium-locked')) {
            nextBtn.addEventListener('click', () => this.nextTrack());
        }
        
        progressBar.addEventListener('change', (e) => this.seek(e.target.value));
        volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        
        if (!boostBtn.classList.contains('premium-locked')) {
            boostBtn.addEventListener('click', () => this.toggleBoost());
        }
        
        audioPlayer.addEventListener('timeupdate', () => this.updateProgress());
        audioPlayer.addEventListener('ended', () => this.handleTrackEnd());
        audioPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        
        if (!clearAllBtn.classList.contains('premium-locked')) {
            clearAllBtn.addEventListener('click', () => this.clearPlaylist());
        }
        
        autoplayToggle.addEventListener('click', () => this.setAutoplay(!this.autoplayEnabled));
    }

    handleTrackEnd() {
        if (this.autoplayEnabled) {
            this.nextTrack();
        } else {
            this.pause();
        }
    }

    async handleFileUpload(event) {
        const files = Array.from(event.target.files);
        const statusDiv = document.getElementById('upload-status');
        
        statusDiv.textContent = `Uploading ${files.length} file(s)...`;

        try {
            for (const file of files) {
                const trackData = {
                    name: file.name,
                    data: await file.arrayBuffer(),
                    type: file.type,
                    size: file.size,
                    dateAdded: new Date().toISOString()
                };
                
                const transaction = musicDB.db.transaction(['tracks'], 'readwrite');
                const store = transaction.objectStore('tracks');
                await new Promise((resolve, reject) => {
                    const request = store.add(trackData);
                    request.onerror = () => reject(request.error);
                    request.onsuccess = () => resolve(request.result);
                });
            }
            await this.loadPlaylist();
            statusDiv.textContent = `✓ ${files.length} file(s) uploaded successfully!`;
            setTimeout(() => { statusDiv.textContent = ''; }, 3000);
        } catch (error) {
            statusDiv.textContent = '✗ Error uploading files';
            console.error(error);
        }

        event.target.value = '';
    }

    async loadPlaylist() {
        try {
            const transaction = musicDB.db.transaction(['tracks'], 'readonly');
            const store = transaction.objectStore('tracks');
            
            this.tracks = await new Promise((resolve, reject) => {
                const request = store.getAll();
                request.onerror = () => reject(request.error);
                request.onsuccess = () => {
                    resolve(request.result.filter(item => !item.type || !item.type.startsWith('video/')));
                };
            });
        } catch (error) {
            console.log('No track store available');
            this.tracks = [];
        }
        
        this.renderPlaylist();
    }

    renderPlaylist() {
        const playlist = document.getElementById('playlist');
        playlist.innerHTML = '';

        this.tracks.forEach((track, index) => {
            const li = document.createElement('li');
            li.className = index === this.currentIndex ? 'active' : '';
            li.innerHTML = `
                <span class="playlist-item-text">${track.name}</span>
                <button class="playlist-delete">Delete</button>
            `;

            // Animate playlist item
            if (window.animationController) {
                window.animationController.animatePlaylistItem(li);
            }

            li.addEventListener('click', (e) => {
                if (e.target.classList.contains('playlist-delete')) {
                    this.deleteTrack(index);
                } else {
                    this.loadTrack(index);
                }
            });

            playlist.appendChild(li);
        });
    }

    async loadTrack(index) {
        if (index < 0 || index >= this.tracks.length) return;

        // Play ad before loading new track
        await adSystem.playAd();

        this.currentIndex = index;
        const track = this.tracks[index];
        const audioPlayer = document.getElementById('audio-player');
        
        const blob = new Blob([track.data], { type: track.type });
        const url = URL.createObjectURL(blob);
        
        audioPlayer.src = url;
        document.querySelector('.track-name').textContent = track.name;
        document.querySelector('.track-artist').textContent = 'Advanced AI Music Player';
        
        this.renderPlaylist();
        this.play();
    }

    togglePlay() {
        const audioPlayer = document.getElementById('audio-player');
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        const audioPlayer = document.getElementById('audio-player');
        const playBtn = document.getElementById('play-btn');
        
        if (this.tracks.length === 0) return;

        audioPlayer.play();
        this.isPlaying = true;
        playBtn.textContent = '⏸ Pause';
        
        // Trigger animation
        if (window.animationController) {
            window.animationController.playTrackAnimation();
            window.animationController.pulseElement(playBtn);
        }
    }

    pause() {
        const audioPlayer = document.getElementById('audio-player');
        const playBtn = document.getElementById('play-btn');
        
        audioPlayer.pause();
        this.isPlaying = false;
        playBtn.textContent = '▶ Play';
        
        // Trigger animation
        if (window.animationController) {
            window.animationController.stopTrackAnimation();
        }
    }

    nextTrack() {
        if (this.tracks.length === 0) return;
        this.loadTrack((this.currentIndex + 1) % this.tracks.length);
    }

    previousTrack() {
        if (this.tracks.length === 0) return;
        this.loadTrack((this.currentIndex - 1 + this.tracks.length) % this.tracks.length);
    }

    seek(value) {
        const audioPlayer = document.getElementById('audio-player');
        const duration = audioPlayer.duration;
        audioPlayer.currentTime = (value / 100) * duration;
    }

    updateProgress() {
        const audioPlayer = document.getElementById('audio-player');
        const progressBar = document.getElementById('progress-bar');
        const currentTimeEl = document.getElementById('current-time');

        if (audioPlayer.duration) {
            const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            progressBar.value = progress;
            currentTimeEl.textContent = this.formatTime(audioPlayer.currentTime);
        }
    }

    updateDuration() {
        const audioPlayer = document.getElementById('audio-player');
        const durationEl = document.getElementById('duration');
        durationEl.textContent = this.formatTime(audioPlayer.duration);
    }

    toggleBoost() {
        const audioPlayer = document.getElementById('audio-player');
        const boostBtn = document.getElementById('boost-btn');
        const volumeSlider = document.getElementById('volume-slider');
        
        this.isBoosted = !this.isBoosted;
        
        if (this.isBoosted) {
            boostBtn.classList.add('boosted');
            boostBtn.style.filter = 'brightness(1.3)';
            const boostedVolume = Math.min(100, (parseFloat(volumeSlider.value) * 1.5));
            audioPlayer.volume = Math.min(1, boostedVolume / 100);
            this.showNotification('⚡ Cutting-edge volume boost enabled!', 'success');
        } else {
            boostBtn.classList.remove('boosted');
            boostBtn.style.filter = 'brightness(1)';
            audioPlayer.volume = parseFloat(volumeSlider.value) / 100;
            this.showNotification('✓ Advanced volume mode disabled', 'success');
        }
    }

    setVolume(value) {
        const audioPlayer = document.getElementById('audio-player');
        const volumeValue = document.getElementById('volume-value');
        
        this.baseVolume = value / 100;
        
        if (this.isBoosted) {
            audioPlayer.volume = Math.min(1, (value * 1.5) / 100);
        } else {
            audioPlayer.volume = this.baseVolume;
        }
        
        volumeValue.textContent = `${value}%`;
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    async deleteTrack(index) {
        const track = this.tracks[index];
        try {
            const transaction = musicDB.db.transaction(['tracks'], 'readwrite');
            const store = transaction.objectStore('tracks');
            await new Promise((resolve, reject) => {
                const request = store.delete(track.id);
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve();
            });
        } catch (error) {
            console.error('Error deleting track:', error);
        }
        
        await this.loadPlaylist();
        
        if (this.currentIndex === index) {
            this.currentIndex = Math.min(index, this.tracks.length - 1);
            if (this.tracks.length > 0) {
                await this.loadTrack(this.currentIndex);
            } else {
                document.getElementById('audio-player').src = '';
                document.querySelector('.track-name').textContent = 'No track loaded';
                this.pause();
            }
        }
    }

    async clearPlaylist() {
        if (confirm('Are you sure you want to delete all tracks?')) {
            for (const track of this.tracks) {
                try {
                    const transaction = musicDB.db.transaction(['tracks'], 'readwrite');
                    const store = transaction.objectStore('tracks');
                    await new Promise((resolve, reject) => {
                        const request = store.delete(track.id);
                        request.onerror = () => reject(request.error);
                        request.onsuccess = () => resolve();
                    });
                } catch (error) {
                    console.error('Error deleting track:', error);
                }
            }
            
            this.tracks = [];
            this.currentIndex = 0;
            this.renderPlaylist();
            document.getElementById('audio-player').src = '';
            document.querySelector('.track-name').textContent = 'No track loaded';
            this.pause();
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 10px;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            font-weight: 600;
            animation: slideInRight 0.3s ease-out;
            z-index: 1000;
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

const player = new MusicPlayer();
