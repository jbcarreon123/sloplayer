class AnimationController {
    constructor() {
        this.isPlaying = false;
        this.initAnimations();
    }

    initAnimations() {
        this.setupMouseFollowGlow();
        this.setupButtonRipples();
        this.setupEqualizer();
        this.setupFloatingElements();
        this.setupProgressBarAnimation();
        this.setupHoverEffects();
    }

    setupMouseFollowGlow() {
        const playerWrapper = document.querySelector('.player-wrapper');
        const glowEffect = document.querySelector('.glow-effect');

        document.addEventListener('mousemove', (e) => {
            if (!playerWrapper) return;
            
            const rect = playerWrapper.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            glowEffect.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(168, 85, 247, 0.3) 0%, transparent 60%)`;
        });
    }

    setupButtonRipples() {
        document.querySelectorAll('.control-btn, .upload-btn, .autoplay-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.createRipple(e));
        });
    }

    createRipple(event) {
        const button = event.currentTarget;
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }

    setupEqualizer() {
        const equalizer = document.getElementById('equalizer');
        if (!equalizer) return;

        const bars = equalizer.querySelectorAll('.bar');
        setInterval(() => {
            bars.forEach((bar) => {
                const randomHeight = Math.random() * 30 + 10;
                bar.style.height = randomHeight + 'px';
                bar.style.filter = `drop-shadow(0 0 ${randomHeight / 2}px rgba(168, 85, 247, 0.6))`;
            });
        }, 150);
    }

    setupFloatingElements() {
        const elements = document.querySelectorAll('.album-art, .ai-badge, .tech-caption');
        
        elements.forEach((el, index) => {
            const duration = 4 + index * 0.5;
            el.style.animation = `float ${duration}s ease-in-out infinite`;
        });
    }

    setupProgressBarAnimation() {
        const progressBar = document.getElementById('progress-bar');
        if (!progressBar) return;

        progressBar.addEventListener('input', () => {
            const value = (progressBar.value - progressBar.min) / (progressBar.max - progressBar.min) * 100;
            const glow = document.querySelector('.progress-glow');
            if (glow) {
                glow.style.left = value + '%';
                glow.style.opacity = '1';
            }
        });

        progressBar.addEventListener('mouseover', () => {
            progressBar.style.filter = 'drop-shadow(0 0 10px rgba(168, 85, 247, 0.8))';
        });

        progressBar.addEventListener('mouseleave', () => {
            progressBar.style.filter = 'none';
        });
    }

    setupHoverEffects() {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('mouseenter', () => {
                link.style.transform = 'scale(1.05) translateY(-3px)';
                link.style.boxShadow = '0 8px 20px rgba(168, 85, 247, 0.4)';
            });

            link.addEventListener('mouseleave', () => {
                link.style.transform = 'scale(1) translateY(0)';
                link.style.boxShadow = 'none';
            });
        });
    }

    playTrackAnimation() {
        const albumArt = document.getElementById('album-art');
        if (!albumArt) return;

        albumArt.style.animation = 'none';
        setTimeout(() => {
            albumArt.style.animation = 'spinFast 1s ease-out';
        }, 10);
    }

    stopTrackAnimation() {
        const albumArt = document.getElementById('album-art');
        if (!albumArt) return;

        albumArt.style.animation = 'float 4s ease-in-out infinite';
    }

    pulseElement(element, times = 3) {
        if (!element) return;

        let count = 0;
        const pulse = () => {
            element.style.transform = 'scale(1.1)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
                count++;
                if (count < times) {
                    setTimeout(pulse, 200);
                }
            }, 100);
        };
        
        pulse();
    }

    createParticles(x, y, color = 'rgba(168, 85, 247, 0.8)') {
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.backgroundColor = color;
            
            const angle = (i / 8) * Math.PI * 2;
            const velocity = 3 + Math.random() * 3;
            const tx = Math.cos(angle) * velocity * 30;
            const ty = Math.sin(angle) * velocity * 30;
            
            document.body.appendChild(particle);

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
            ], {
                duration: 600,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });

            setTimeout(() => particle.remove(), 600);
        }
    }

    animatePlaylistItem(element) {
        element.style.animation = 'none';
        setTimeout(() => {
            element.style.animation = 'slideInUp 0.5s ease-out';
        }, 10);
    }
}

// Initialize animations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.animationController = new AnimationController();
});
