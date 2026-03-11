class LocalAuth {
    constructor() {
        this.initAuth();
    }

    initAuth() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const passwordInput = document.getElementById('reg-password');
        const upgradeButtons = document.querySelectorAll('.upgrade-btn');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
            if (passwordInput) {
                passwordInput.addEventListener('input', (e) => this.updatePasswordStrength(e));
            }
        }

        upgradeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.handleUpgrade());
        });

        this.loadUserData();
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Store in localStorage
        localStorage.setItem('localUser', JSON.stringify({
            email,
            username: email.split('@')[0],
            loggedIn: true,
            plan: 'free',
            loginTime: new Date().toISOString()
        }));

        this.showSuccess('Login successful! 🎉');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (password !== confirmPassword) {
            this.showError('Passwords do not match!');
            return;
        }

        // Store in localStorage
        localStorage.setItem('localUser', JSON.stringify({
            username,
            email,
            loggedIn: true,
            plan: 'free',
            registeredTime: new Date().toISOString(),
            tracks: 0,
            playlists: 0,
            hoursListened: 0
        }));

        this.showSuccess('Account created! Welcome aboard! 🚀');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    updatePasswordStrength(e) {
        const password = e.target.value;
        const strengthBar = document.getElementById('strength-bar');
        const strengthText = document.getElementById('strength-text');

        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        const strengthLevels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
        strengthBar.style.width = (strength * 25) + '%';
        strengthBar.style.background = ['#ff6b6b', '#ffa500', '#fbbf24', '#a855f7', '#7c3aed'][strength - 1];
        strengthText.textContent = strengthLevels[strength - 1] || 'Weak';
    }

    handleUpgrade() {
        const userData = JSON.parse(localStorage.getItem('localUser') || '{}');
        
        if (!userData.loggedIn) {
            this.showError('Please login first');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
            return;
        }

        userData.plan = 'premium';
        userData.upgradeTime = new Date().toISOString();
        localStorage.setItem('localUser', JSON.stringify(userData));

        this.showSuccess('🎉 Welcome to Premium! All features unlocked!');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    }

    loadUserData() {
        const userData = JSON.parse(localStorage.getItem('localUser') || '{}');

        if (document.getElementById('profile-username')) {
            document.getElementById('profile-username').textContent = userData.username || 'Music Enthusiast';
            document.getElementById('profile-email').textContent = userData.email || 'user@example.com';
            document.getElementById('setting-username').value = userData.username || '';
            document.getElementById('setting-email').value = userData.email || '';
            
            const badge = document.querySelector('.profile-badge');
            if (badge) {
                badge.textContent = userData.plan === 'premium' ? 'PREMIUM MEMBER' : 'FREE MEMBER';
                if (userData.plan === 'premium') {
                    badge.classList.add('premium-badge');
                }
            }

            document.getElementById('total-tracks').textContent = userData.tracks || 0;
            document.getElementById('total-playlists').textContent = userData.playlists || 0;
            document.getElementById('total-hours').textContent = (userData.hoursListened || 0) + 'h';
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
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

const auth = new LocalAuth();
