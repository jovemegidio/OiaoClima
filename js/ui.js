/* ========================================
   OiãoClima — UI Helpers
   DOM manipulation, effects, theming
   ======================================== */

class UIManager {
    constructor() {
        this.theme = localStorage.getItem('oiaoTheme') || 'dark';
        this.particlesCreated = false;
    }

    /**
     * Initialize theme
     */
    initTheme() {
        if (this.theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            this.updateThemeButton(true);
        }
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        const isLight = this.theme === 'light';
        this.theme = isLight ? 'dark' : 'light';

        if (this.theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        localStorage.setItem('oiaoTheme', this.theme);
        this.updateThemeButton(!isLight);
        weatherCharts.updateTheme(this.theme === 'dark');
    }

    /**
     * Update theme button icon
     */
    updateThemeButton(isLight) {
        const btn = document.getElementById('btnTheme');
        if (btn) {
            btn.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        }
    }

    /**
     * Show loading screen
     */
    showLoading() {
        document.getElementById('loadingScreen').classList.remove('hidden');
        document.getElementById('app').classList.remove('visible');
    }

    /**
     * Hide loading screen
     */
    hideLoading() {
        document.getElementById('loadingScreen').classList.add('hidden');
        document.getElementById('app').classList.add('visible');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle'
        };

        toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Create background particles
     */
    createParticles(color = 'rgba(56, 189, 248, 0.3)') {
        const container = document.getElementById('particles');
        if (!container) return;

        // Clear existing
        container.innerHTML = '';

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.width = (Math.random() * 4 + 2) + 'px';
            particle.style.height = particle.style.width;
            particle.style.background = color;
            particle.style.animationDuration = (Math.random() * 15 + 10) + 's';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            container.appendChild(particle);
        }
    }

    /**
     * Create weather effects (rain, snow, clouds, etc.)
     */
    createWeatherEffect(weatherMain) {
        const container = document.getElementById('weatherEffect');
        if (!container) return;

        container.innerHTML = '';

        switch (weatherMain) {
            case 'Rain':
            case 'Drizzle':
                this.createRainEffect(container, weatherMain === 'Drizzle' ? 30 : 80);
                break;
            case 'Snow':
                this.createSnowEffect(container);
                break;
            case 'Thunderstorm':
                this.createRainEffect(container, 100);
                this.createLightningEffect(container);
                break;
            case 'Clouds':
            case 'Mist':
            case 'Fog':
            case 'Haze':
                this.createCloudEffect(container);
                break;
        }
    }

    createRainEffect(container, count) {
        for (let i = 0; i < count; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            drop.style.left = Math.random() * 100 + '%';
            drop.style.height = (Math.random() * 15 + 10) + 'px';
            drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
            drop.style.animationDelay = (Math.random() * 2) + 's';
            drop.style.opacity = Math.random() * 0.3 + 0.1;
            container.appendChild(drop);
        }
    }

    createSnowEffect(container) {
        for (let i = 0; i < 50; i++) {
            const flake = document.createElement('div');
            flake.className = 'snow-flake';
            flake.style.left = Math.random() * 100 + '%';
            const size = (Math.random() * 6 + 3) + 'px';
            flake.style.width = size;
            flake.style.height = size;
            flake.style.animationDuration = (Math.random() * 5 + 5) + 's';
            flake.style.animationDelay = (Math.random() * 5) + 's';
            container.appendChild(flake);
        }
    }

    createLightningEffect(container) {
        const lightning = document.createElement('div');
        lightning.className = 'lightning';
        container.appendChild(lightning);
    }

    createCloudEffect(container) {
        for (let i = 0; i < 5; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud';
            cloud.style.top = (Math.random() * 40) + '%';
            const size = (Math.random() * 200 + 100) + 'px';
            cloud.style.width = size;
            cloud.style.height = (parseInt(size) * 0.4) + 'px';
            cloud.style.animationDuration = (Math.random() * 40 + 30) + 's';
            cloud.style.animationDelay = (Math.random() * 20) + 's';
            container.appendChild(cloud);
        }
    }

    /**
     * Update background based on weather
     */
    updateBackground(weatherMain) {
        const theme = CONFIG.WEATHER_THEMES[weatherMain] || CONFIG.WEATHER_THEMES['Clear'];
        const bgGradient = document.querySelector('.bg-gradient');

        if (bgGradient) {
            if (this.theme === 'light') {
                bgGradient.style.background = theme.lightGradient || '';
                bgGradient.style.opacity = '0.3';
            } else {
                // Reset to default animated gradient
                bgGradient.style.background = '';
                bgGradient.style.opacity = '';
            }
        }

        this.createParticles(theme.particle + '40');
        this.createWeatherEffect(weatherMain);
    }

    /**
     * Format date
     */
    static formatDate(date) {
        const day = CONFIG.DAYS[date.getDay()];
        const d = date.getDate();
        const month = CONFIG.MONTHS[date.getMonth()];
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');

        return `${day}, ${d} ${month} ${year} • ${hours}:${minutes}`;
    }

    /**
     * Format time
     */
    static formatTime(timestamp) {
        const date = new Date(timestamp * 1000);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    /**
     * Calculate day duration
     */
    static getDayDuration(sunrise, sunset) {
        const diff = sunset - sunrise;
        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        return `${hours}h ${minutes}min`;
    }

    /**
     * Get wind direction name
     */
    static getWindDirection(deg) {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
        const index = Math.round(deg / 22.5) % 16;
        return directions[index];
    }

    /**
     * Animate number counter
     */
    static animateValue(element, start, end, duration = 800) {
        if (!element) return;

        const startTime = performance.now();
        const range = end - start;

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            const current = Math.round(start + range * eased);
            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    /**
     * Debounce utility
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Global instance
const uiManager = new UIManager();
