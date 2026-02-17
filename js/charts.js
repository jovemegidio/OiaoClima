/* ========================================
   OiãoClima — Chart.js Visualizations
   Beautiful, interactive weather charts
   ======================================== */

class WeatherCharts {
    constructor() {
        this.charts = {};
        this.isDark = !document.documentElement.hasAttribute('data-theme') || 
                       document.documentElement.getAttribute('data-theme') !== 'light';

        // Chart.js global defaults
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.color = this.isDark ? '#94a3b8' : '#475569';
        Chart.defaults.plugins.legend.display = false;
        Chart.defaults.animation.duration = 1000;
        Chart.defaults.animation.easing = 'easeOutQuart';
        Chart.defaults.responsive = true;
        Chart.defaults.maintainAspectRatio = false;
    }

    /**
     * Update theme colors
     */
    updateTheme(isDark) {
        this.isDark = isDark;
        Chart.defaults.color = isDark ? '#94a3b8' : '#475569';

        // Recreate all charts with new theme
        Object.keys(this.charts).forEach(key => {
            if (this.charts[key]) {
                this.charts[key].update();
            }
        });
    }

    /**
     * Get gradient
     */
    createGradient(ctx, colors, height = 200) {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        colors.forEach((color, i) => {
            gradient.addColorStop(i / (colors.length - 1), color);
        });
        return gradient;
    }

    /**
     * Hourly Temperature Chart
     */
    createHourlyChart(hourlyData, type = 'temp') {
        const ctx = document.getElementById('hourlyChart');
        if (!ctx) return;

        // Destroy existing
        if (this.charts.hourly) {
            this.charts.hourly.destroy();
        }

        const labels = hourlyData.map(h => {
            return h.time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        });

        let data, label, color1, color2, unit, suggestedMin, suggestedMax;

        switch (type) {
            case 'rain':
                data = hourlyData.map(h => h.rain_chance);
                label = 'Chance de Chuva';
                color1 = '#38bdf8';
                color2 = 'rgba(56, 189, 248, 0.05)';
                unit = '%';
                suggestedMin = 0;
                suggestedMax = 100;
                break;
            case 'wind':
                data = hourlyData.map(h => h.wind);
                label = 'Vento';
                color1 = '#818cf8';
                color2 = 'rgba(129, 140, 248, 0.05)';
                unit = ' km/h';
                suggestedMin = 0;
                suggestedMax = undefined;
                break;
            default: // temp
                data = hourlyData.map(h => h.temp);
                label = 'Temperatura';
                color1 = '#fb923c';
                color2 = 'rgba(251, 146, 60, 0.05)';
                unit = '°';
                suggestedMin = undefined;
                suggestedMax = undefined;
        }

        const context = ctx.getContext('2d');
        const gradient = context.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, color1 + '40');
        gradient.addColorStop(1, color2);

        this.charts.hourly = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label,
                    data,
                    fill: true,
                    backgroundColor: gradient,
                    borderColor: color1,
                    borderWidth: 2.5,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: color1,
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2,
                }]
            },
            options: {
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    tooltip: {
                        backgroundColor: this.isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        titleColor: this.isDark ? '#f1f5f9' : '#0f172a',
                        bodyColor: this.isDark ? '#94a3b8' : '#475569',
                        borderColor: this.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: (context) => `${label}: ${context.parsed.y}${unit}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                        },
                        ticks: {
                            maxRotation: 0,
                            maxTicksLimit: 8,
                            font: { size: 10 }
                        },
                        border: { display: false }
                    },
                    y: {
                        grid: {
                            color: this.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
                        },
                        ticks: {
                            callback: (val) => val + unit,
                            font: { size: 10 },
                            maxTicksLimit: 5
                        },
                        border: { display: false },
                        suggestedMin,
                        suggestedMax
                    }
                }
            }
        });
    }

    /**
     * 7-Day Forecast Chart (Min/Max Temperature)
     */
    createForecastChart(dailyData) {
        const ctx = document.getElementById('forecastChart');
        if (!ctx) return;

        if (this.charts.forecast) {
            this.charts.forecast.destroy();
        }

        const labels = dailyData.map(d => {
            return CONFIG.DAYS_SHORT[d.date.getDay()];
        });

        const maxTemps = dailyData.map(d => d.temp_max);
        const minTemps = dailyData.map(d => d.temp_min);
        const rainChance = dailyData.map(d => d.rain_chance);

        const context = ctx.getContext('2d');

        const warmGrad = context.createLinearGradient(0, 0, 0, 220);
        warmGrad.addColorStop(0, 'rgba(251, 146, 60, 0.3)');
        warmGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');

        const coolGrad = context.createLinearGradient(0, 0, 0, 220);
        coolGrad.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
        coolGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        this.charts.forecast = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Máxima',
                        data: maxTemps,
                        backgroundColor: 'rgba(251, 146, 60, 0.7)',
                        borderColor: '#fb923c',
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        barPercentage: 0.5,
                        categoryPercentage: 0.7,
                        order: 2
                    },
                    {
                        label: 'Mínima',
                        data: minTemps,
                        backgroundColor: 'rgba(56, 189, 248, 0.5)',
                        borderColor: '#38bdf8',
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        barPercentage: 0.5,
                        categoryPercentage: 0.7,
                        order: 3
                    },
                    {
                        label: 'Chuva',
                        data: rainChance,
                        type: 'line',
                        borderColor: '#818cf8',
                        backgroundColor: 'rgba(129, 140, 248, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#818cf8',
                        pointBorderColor: this.isDark ? '#0f172a' : '#fff',
                        pointBorderWidth: 2,
                        fill: true,
                        yAxisID: 'y1',
                        order: 1
                    }
                ]
            },
            options: {
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        align: 'end',
                        labels: {
                            boxWidth: 8,
                            boxHeight: 8,
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 16,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        backgroundColor: this.isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        titleColor: this.isDark ? '#f1f5f9' : '#0f172a',
                        bodyColor: this.isDark ? '#94a3b8' : '#475569',
                        borderColor: this.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: (context) => {
                                if (context.dataset.label === 'Chuva') {
                                    return `Chuva: ${context.parsed.y}%`;
                                }
                                return `${context.dataset.label}: ${context.parsed.y}°`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 11, weight: 600 } },
                        border: { display: false }
                    },
                    y: {
                        grid: {
                            color: this.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
                        },
                        ticks: {
                            callback: val => val + '°',
                            font: { size: 10 },
                            maxTicksLimit: 5
                        },
                        border: { display: false }
                    },
                    y1: {
                        position: 'right',
                        grid: { display: false },
                        ticks: {
                            callback: val => val + '%',
                            font: { size: 10 },
                            maxTicksLimit: 5
                        },
                        border: { display: false },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    /**
     * Humidity & Precipitation Doughnut + Line Combo
     */
    createHumidityChart(hourlyData) {
        const ctx = document.getElementById('humidityChart');
        if (!ctx) return;

        if (this.charts.humidity) {
            this.charts.humidity.destroy();
        }

        const labels = hourlyData.slice(0, 12).map(h => {
            return h.time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        });

        const humidityData = hourlyData.slice(0, 12).map(h => h.humidity);
        const rainData = hourlyData.slice(0, 12).map(h => h.rain_chance);

        const context = ctx.getContext('2d');
        const humidGrad = context.createLinearGradient(0, 0, 0, 200);
        humidGrad.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
        humidGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        this.charts.humidity = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Umidade',
                        data: humidityData,
                        fill: true,
                        backgroundColor: humidGrad,
                        borderColor: '#38bdf8',
                        borderWidth: 2,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: '#38bdf8',
                        pointBorderWidth: 0,
                    },
                    {
                        label: 'Precipitação',
                        data: rainData,
                        fill: false,
                        borderColor: '#818cf8',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: '#818cf8',
                        pointBorderWidth: 0,
                    }
                ]
            },
            options: {
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        align: 'end',
                        labels: {
                            boxWidth: 8,
                            boxHeight: 8,
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 12,
                            font: { size: 10 }
                        }
                    },
                    tooltip: {
                        backgroundColor: this.isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        titleColor: this.isDark ? '#f1f5f9' : '#0f172a',
                        bodyColor: this.isDark ? '#94a3b8' : '#475569',
                        borderColor: this.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            maxRotation: 0,
                            maxTicksLimit: 6,
                            font: { size: 9 }
                        },
                        border: { display: false }
                    },
                    y: {
                        grid: {
                            color: this.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
                        },
                        ticks: {
                            callback: val => val + '%',
                            font: { size: 9 },
                            maxTicksLimit: 5
                        },
                        border: { display: false },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    /**
     * Draw Sun Arc Canvas
     */
    drawSunArc(sunrise, sunset, currentTime) {
        const canvas = document.getElementById('sunArcCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const w = rect.width;
        const h = rect.height;
        const centerX = w / 2;
        const centerY = h - 10;
        const radiusX = w / 2 - 30;
        const radiusY = h - 30;

        ctx.clearRect(0, 0, w, h);

        // Draw arc background
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = this.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, Math.PI, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        // Calculate sun position
        const totalDaylight = sunset - sunrise;
        const elapsed = Math.max(0, Math.min(currentTime - sunrise, totalDaylight));
        const progress = totalDaylight > 0 ? elapsed / totalDaylight : 0;

        // Draw lit arc
        if (progress > 0 && progress <= 1) {
            const startAngle = Math.PI;
            const endAngle = Math.PI + (progress * Math.PI);

            const gradient = ctx.createLinearGradient(0, 0, w, 0);
            gradient.addColorStop(0, '#fbbf24');
            gradient.addColorStop(0.5, '#fb923c');
            gradient.addColorStop(1, '#f43f5e');

            ctx.beginPath();
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 3;
            ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, startAngle, endAngle);
            ctx.stroke();

            // Sun position
            const sunAngle = startAngle + progress * Math.PI;
            const sunX = centerX + radiusX * Math.cos(sunAngle);
            const sunY = centerY + radiusY * Math.sin(sunAngle);

            // Sun glow
            const glow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 18);
            glow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
            glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(sunX - 20, sunY - 20, 40, 40);

            // Sun circle
            ctx.beginPath();
            ctx.fillStyle = '#fbbf24';
            ctx.arc(sunX, sunY, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Horizon line
        ctx.beginPath();
        ctx.strokeStyle = this.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.moveTo(10, centerY);
        ctx.lineTo(w - 10, centerY);
        ctx.stroke();
    }

    /**
     * Draw AQI Gauge
     */
    drawAQIGauge(aqiValue) {
        const canvas = document.getElementById('aqiGauge');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const w = rect.width;
        const h = rect.height;
        const centerX = w / 2;
        const centerY = h - 5;
        const radius = Math.min(w / 2 - 10, h - 15);

        ctx.clearRect(0, 0, w, h);

        // Colors for gauge segments
        const segments = [
            { color: '#34d399', start: 0, end: 0.2 },
            { color: '#fbbf24', start: 0.2, end: 0.4 },
            { color: '#fb923c', start: 0.4, end: 0.6 },
            { color: '#f43f5e', start: 0.6, end: 0.8 },
            { color: '#a855f7', start: 0.8, end: 1.0 }
        ];

        // Draw gauge background segments
        segments.forEach(seg => {
            const startAngle = Math.PI + (seg.start * Math.PI);
            const endAngle = Math.PI + (seg.end * Math.PI);

            ctx.beginPath();
            ctx.strokeStyle = seg.color + '30';
            ctx.lineWidth = 12;
            ctx.lineCap = 'butt';
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.stroke();
        });

        // Draw active portion
        const normalizedValue = Math.min(aqiValue / 500, 1);
        const activeEnd = Math.PI + (normalizedValue * Math.PI);

        // Find color for current value
        let activeColor = '#34d399';
        for (const seg of segments) {
            if (normalizedValue >= seg.start && normalizedValue <= seg.end) {
                activeColor = seg.color;
                break;
            }
        }

        ctx.beginPath();
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.arc(centerX, centerY, radius, Math.PI, activeEnd);
        ctx.stroke();

        // Needle
        const needleAngle = Math.PI + (normalizedValue * Math.PI);
        const needleX = centerX + (radius - 20) * Math.cos(needleAngle);
        const needleY = centerY + (radius - 20) * Math.sin(needleAngle);

        ctx.beginPath();
        ctx.strokeStyle = this.isDark ? '#f1f5f9' : '#0f172a';
        ctx.lineWidth = 2;
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(needleX, needleY);
        ctx.stroke();

        // Center dot
        ctx.beginPath();
        ctx.fillStyle = this.isDark ? '#f1f5f9' : '#0f172a';
        ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Destroy all charts
     */
    destroyAll() {
        Object.keys(this.charts).forEach(key => {
            if (this.charts[key]) {
                this.charts[key].destroy();
                this.charts[key] = null;
            }
        });
    }
}

// Global instance
const weatherCharts = new WeatherCharts();
