class VideoPlayer {
    constructor() {
        this.currentIndex = 0;
        this.videos = [];
        this.isPlaying = false;
        this.autoplayEnabled = false;
        this.init();
    }

    async init() {
        await musicDB.init();
        this.setupEventListeners();
        await this.loadVideoPlaylist();
    }

    setupEventListeners() {
        const videoInput = document.getElementById('video-input');
        const videoPlayer = document.getElementById('video-player');
        const playBtn = document.getElementById('video-play-main-btn');
        const prevBtn = document.getElementById('video-prev-btn');
        const nextBtn = document.getElementById('video-next-btn');
        const progressBar = document.getElementById('video-progress-bar');
        const volumeSlider = document.getElementById('video-volume-slider');
        const fullscreenBtn = document.getElementById('video-fullscreen-btn');
        const clearAllBtn = document.getElementById('video-clear-all-btn');
        const playOverlayBtn = document.getElementById('video-play-btn');

        videoInput.addEventListener('change', (e) => this.handleVideoUpload(e));
        playBtn.addEventListener('click', () => this.togglePlay());
        prevBtn.addEventListener('click', () => this.previousVideo());
        nextBtn.addEventListener('click', () => this.nextVideo());
        progressBar.addEventListener('change', (e) => this.seek(e.target.value));
        volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        clearAllBtn.addEventListener('click', () => this.clearPlaylist());
        videoPlayer.addEventListener('timeupdate', () => this.updateProgress());
        videoPlayer.addEventListener('ended', () => this.nextVideo());
        videoPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        playOverlayBtn.addEventListener('click', () => this.togglePlay());

        // Set initial volume
        videoPlayer.volume = 0.7;
    }

    async handleVideoUpload(event) {
        const files = Array.from(event.target.files);
        const statusDiv = document.getElementById('video-upload-status');
        
        statusDiv.textContent = `Uploading ${files.length} video(s)...`;

        try {
            for (const file of files) {
                const videoData = {
                    name: file.name,
                    data: await file.arrayBuffer(),
                    type: file.type,
                    size: file.size,
                    dateAdded: new Date().toISOString(),
                    isVideo: true
                };
                
                // Store in a separate video collection if possible
                const transaction = musicDB.db.transaction(['videos'], 'readwrite');
                const store = transaction.objectStore('videos') || transaction.objectStore('tracks');
                await new Promise((resolve, reject) => {
                    const request = store.add(videoData);
                    request.onerror = () => reject(request.error);
                    request.onsuccess = () => resolve(request.result);
                });
            }
            await this.loadVideoPlaylist();
            statusDiv.textContent = `✓ ${files.length} video(s) uploaded successfully!`;
            setTimeout(() => { statusDiv.textContent = ''; }, 3000);
        } catch (error) {
            statusDiv.textContent = '✗ Error uploading videos';
            console.error(error);
        }

        event.target.value = '';
    }

    async loadVideoPlaylist() {
        try {
            const transaction = musicDB.db.transaction(['tracks'], 'readonly');
            const store = transaction.objectStore('tracks');
            
            this.videos = await new Promise((resolve, reject) => {
                const request = store.getAll();
                request.onerror = () => reject(request.error);
                request.onsuccess = () => {
                    resolve(request.result.filter(item => item.type && item.type.startsWith('video/')));
                };
            });
        } catch (error) {
            console.log('No video store available, using alternative method');
            this.videos = [];
        }
        
        this.renderVideoPlaylist();
    }

    renderVideoPlaylist() {
        const playlist = document.getElementById('video-playlist');
        playlist.innerHTML = '';

        this.videos.forEach((video, index) => {
            const li = document.createElement('li');
            li.className = index === this.currentIndex ? 'active' : '';
            li.innerHTML = `
                <span class="playlist-item-text">${video.name}</span>
                <button class="playlist-delete">Delete</button>
            `;

            li.addEventListener('click', (e) => {
                if (e.target.classList.contains('playlist-delete')) {
                    this.deleteVideo(index);
                } else {
                    this.loadVideo(index);
                }
            });

            playlist.appendChild(li);
        });
    }

    async loadVideo(index) {
        if (index < 0 || index >= this.videos.length) return;

        this.currentIndex = index;
        const video = this.videos[index];
        const videoPlayer = document.getElementById('video-player');
        
        const blob = new Blob([video.data], { type: video.type });
        const url = URL.createObjectURL(blob);
        
        videoPlayer.src = url;
        this.renderVideoPlaylist();
        this.play();
    }

    togglePlay() {
        const videoPlayer = document.getElementById('video-player');
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        const videoPlayer = document.getElementById('video-player');
        const playBtn = document.getElementById('video-play-main-btn');
        
        if (this.videos.length === 0) return;

        videoPlayer.play();
        this.isPlaying = true;
        playBtn.textContent = '⏸ Pause';
    }

    pause() {
        const videoPlayer = document.getElementById('video-player');
        const playBtn = document.getElementById('video-play-main-btn');
        
        videoPlayer.pause();
        this.isPlaying = false;
        playBtn.textContent = '▶ Play';
    }

    nextVideo() {
        if (this.videos.length === 0) return;
        this.loadVideo((this.currentIndex + 1) % this.videos.length);
    }

    previousVideo() {
        if (this.videos.length === 0) return;
        this.loadVideo((this.currentIndex - 1 + this.videos.length) % this.videos.length);
    }

    seek(value) {
        const videoPlayer = document.getElementById('video-player');
        const duration = videoPlayer.duration;
        videoPlayer.currentTime = (value / 100) * duration;
    }

    updateProgress() {
        const videoPlayer = document.getElementById('video-player');
        const progressBar = document.getElementById('video-progress-bar');
        const currentTimeEl = document.getElementById('video-current-time');

        if (videoPlayer.duration) {
            const progress = (videoPlayer.currentTime / videoPlayer.duration) * 100;
            progressBar.value = progress;
            currentTimeEl.textContent = this.formatTime(videoPlayer.currentTime);
        }
    }

    updateDuration() {
        const videoPlayer = document.getElementById('video-player');
        const durationEl = document.getElementById('video-duration');
        durationEl.textContent = this.formatTime(videoPlayer.duration);
    }

    setVolume(value) {
        const videoPlayer = document.getElementById('video-player');
        const volumeValue = document.getElementById('video-volume-value');
        videoPlayer.volume = value / 100;
        volumeValue.textContent = `${value}%`;
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    toggleFullscreen() {
        const videoContainer = document.querySelector('.video-container');
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            videoContainer.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable fullscreen: ${err.message}`);
            });
        }
    }

    async deleteVideo(index) {
        const video = this.videos[index];
        try {
            const transaction = musicDB.db.transaction(['tracks'], 'readwrite');
            const store = transaction.objectStore('tracks');
            await new Promise((resolve, reject) => {
                const request = store.delete(video.id);
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve();
            });
        } catch (error) {
            console.error('Error deleting video:', error);
        }
        
        await this.loadVideoPlaylist();
        
        if (this.currentIndex === index) {
            this.currentIndex = Math.min(index, this.videos.length - 1);
            if (this.videos.length > 0) {
                await this.loadVideo(this.currentIndex);
            } else {
                document.getElementById('video-player').src = '';
                this.pause();
            }
        }
    }

    async clearPlaylist() {
        if (confirm('Are you sure you want to delete all videos?')) {
            for (const video of this.videos) {
                try {
                    const transaction = musicDB.db.transaction(['tracks'], 'readwrite');
                    const store = transaction.objectStore('tracks');
                    await new Promise((resolve, reject) => {
                        const request = store.delete(video.id);
                        request.onerror = () => reject(request.error);
                        request.onsuccess = () => resolve();
                    });
                } catch (error) {
                    console.error('Error deleting video:', error);
                }
            }
            
            this.videos = [];
            this.currentIndex = 0;
            this.renderVideoPlaylist();
            document.getElementById('video-player').src = '';
            this.pause();
        }
    }
}

// Initialize video player
const videoPlayer = new VideoPlayer();

// Handle mode tab switching
document.getElementById('music-tab').addEventListener('click', () => {
    document.getElementById('music-section').style.display = 'block';
    document.getElementById('video-section').style.display = 'none';
    document.getElementById('music-tab').classList.add('active');
    document.getElementById('video-tab').classList.remove('active');
});

document.getElementById('video-tab').addEventListener('click', () => {
    document.getElementById('music-section').style.display = 'none';
    document.getElementById('video-section').style.display = 'block';
    document.getElementById('music-tab').classList.remove('active');
    document.getElementById('video-tab').classList.add('active');
});
