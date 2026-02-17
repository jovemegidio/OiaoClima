/* ========================================
   OiãoClima — Main Application
   Orchestrates all modules
   ======================================== */

class OiaoClimaApp {
    constructor() {
        this.currentCity = null;
        this.currentLat = null;
        this.currentLon = null;
        this.currentUnit = localStorage.getItem('oiaoUnit') || CONFIG.DEFAULT_UNIT;
        this.hourlyData = [];
        this.currentTab = 'temp';

        this.init();
    }

    /**
     * Initialize the app
     */
    async init() {
        // Init theme
        uiManager.initTheme();
        uiManager.createParticles();

        // Bind events
        this.bindEvents();

        // Load data
        await this.loadInitialData();
    }

    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Search
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.searchCity(searchInput.value.trim());
            }
        });

        searchInput.addEventListener('input', UIManager.debounce((e) => {
            this.handleSearchInput(e.target.value.trim());
        }, 400));

        searchInput.addEventListener('focus', () => {
            if (searchInput.value.trim().length >= 2) {
                this.handleSearchInput(searchInput.value.trim());
            }
        });

        // Close suggestions on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                document.getElementById('searchSuggestions').classList.remove('active');
            }
        });

        searchBtn.addEventListener('click', () => {
            this.searchCity(searchInput.value.trim());
        });

        // Location
        document.getElementById('btnLocation').addEventListener('click', () => {
            this.useGeolocation();
        });

        // Unit toggle
        document.getElementById('btnUnit').addEventListener('click', () => {
            this.toggleUnit();
        });

        // Theme
        document.getElementById('btnTheme').addEventListener('click', () => {
            uiManager.toggleTheme();
        });

        // Alert close
        document.getElementById('alertClose').addEventListener('click', () => {
            document.getElementById('alertBanner').classList.add('hidden');
        });

        // Hourly chart tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTab = e.target.dataset.tab;
                if (this.hourlyData.length > 0) {
                    weatherCharts.createHourlyChart(this.hourlyData, this.currentTab);
                }
            });
        });

        // Handle resize for canvas redraws
        window.addEventListener('resize', UIManager.debounce(() => {
            this.redrawCanvases();
        }, 300));
    }

    /**
     * Load initial data
     */
    async loadInitialData() {
        const savedCity = localStorage.getItem('oiaoCity');

        if (savedCity) {
            try {
                const cityData = JSON.parse(savedCity);
                await this.fetchWeatherByCoords(cityData.lat, cityData.lon, cityData.name);
                return;
            } catch (e) {
                // fallback
            }
        }

        // Try geolocation
        if (navigator.geolocation) {
            try {
                const pos = await this.getPosition();
                await this.fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
                return;
            } catch (e) {
                // fallback to default city
            }
        }

        // Default city
        await this.searchCity(CONFIG.DEFAULT_CITY);
    }

    /**
     * Get position promise wrapper
     */
    getPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000
            });
        });
    }

    /**
     * Use geolocation
     */
    async useGeolocation() {
        const btn = document.getElementById('btnLocation');
        btn.innerHTML = '<i class="fas fa-spinner icon-spin"></i>';

        try {
            const pos = await this.getPosition();
            await this.fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
            uiManager.showToast('Localização encontrada!', 'success');
        } catch (error) {
            uiManager.showToast('Não foi possível obter sua localização. Verifique as permissões.', 'error');
        } finally {
            btn.innerHTML = '<i class="fas fa-crosshairs"></i>';
        }
    }

    /**
     * Search city
     */
    async searchCity(query) {
        if (!query) return;

        document.getElementById('searchSuggestions').classList.remove('active');

        try {
            uiManager.showLoading();

            const cities = await weatherAPI.searchCities(query);
            if (cities && cities.length > 0) {
                const city = cities[0];
                await this.fetchWeatherByCoords(city.lat, city.lon, city.name);
            } else {
                uiManager.showToast('Cidade não encontrada. Tente novamente.', 'error');
                uiManager.hideLoading();
            }
        } catch (error) {
            uiManager.showToast('Erro ao buscar cidade. Verifique sua API key.', 'error');
            uiManager.hideLoading();
        }
    }

    /**
     * Handle search input for suggestions
     */
    async handleSearchInput(query) {
        const suggestionsEl = document.getElementById('searchSuggestions');

        if (query.length < 2) {
            suggestionsEl.classList.remove('active');
            return;
        }

        try {
            const cities = await weatherAPI.searchCities(query);

            if (cities && cities.length > 0) {
                suggestionsEl.innerHTML = cities.map(city => {
                    const country = CONFIG.COUNTRY_NAMES[city.country] || city.country;
                    const state = city.state ? `, ${city.state}` : '';
                    return `
                        <div class="suggestion-item" data-lat="${city.lat}" data-lon="${city.lon}" data-name="${city.name}">
                            <i class="fas fa-location-dot"></i>
                            <span>${city.name}${state}</span>
                            <span class="suggestion-country">${country}</span>
                        </div>
                    `;
                }).join('');

                // Bind clicks
                suggestionsEl.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const lat = parseFloat(item.dataset.lat);
                        const lon = parseFloat(item.dataset.lon);
                        const name = item.dataset.name;
                        document.getElementById('searchInput').value = name;
                        suggestionsEl.classList.remove('active');
                        this.fetchWeatherByCoords(lat, lon, name);
                    });
                });

                suggestionsEl.classList.add('active');
            } else {
                suggestionsEl.classList.remove('active');
            }
        } catch (error) {
            // Silent fail for suggestions
        }
    }

    /**
     * Fetch all weather data by coordinates
     */
    async fetchWeatherByCoords(lat, lon, cityName) {
        try {
            uiManager.showLoading();

            const data = await weatherAPI.getAllData(lat, lon);
            
            this.currentLat = lat;
            this.currentLon = lon;
            this.currentCity = cityName || data.current.name;

            // Save to localStorage
            localStorage.setItem('oiaoCity', JSON.stringify({
                name: this.currentCity,
                lat, lon
            }));

            // Update all UI
            this.updateCurrentWeather(data.current);
            this.updateForecast(data.forecast);
            this.updateAirQuality(data.airPollution);
            this.updateSunMoon(data.current);
            this.updateWindCompass(data.current);

            // Update background
            const weatherMain = data.current.weather[0].main;
            uiManager.updateBackground(weatherMain);

            // Update last updated time
            document.getElementById('lastUpdate').textContent = 
                new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

            uiManager.hideLoading();

        } catch (error) {
            console.error('Error fetching weather:', error);
            uiManager.showToast('Erro ao carregar dados. Verifique sua API key e tente novamente.', 'error');
            uiManager.hideLoading();
        }
    }

    /**
     * Update current weather display
     */
    updateCurrentWeather(data) {
        // City name
        document.getElementById('cityName').textContent = this.currentCity || data.name;
        
        // Date
        document.getElementById('currentDate').textContent = UIManager.formatDate(new Date());
        
        // Coordinates
        document.getElementById('currentCoords').textContent = 
            `${data.coord.lat.toFixed(2)}°N, ${data.coord.lon.toFixed(2)}°W`;

        // Weather badge
        const condition = data.weather[0].description;
        document.getElementById('weatherCondition').textContent = 
            condition.charAt(0).toUpperCase() + condition.slice(1);

        // Weather icon
        const img = document.getElementById('weatherImg');
        img.src = WeatherAPI.getIconUrl(data.weather[0].icon, '4x');
        img.alt = condition;

        // Temperature
        document.getElementById('tempValue').textContent = Math.round(data.main.temp);
        document.getElementById('tempUnit').textContent = this.currentUnit === 'metric' ? '°C' : '°F';

        // Feels like
        document.getElementById('feelsLike').textContent = 
            Math.round(data.main.feels_like) + '°';

        // Temp range
        document.getElementById('tempRange').textContent = 
            `${Math.round(data.main.temp_max)}° / ${Math.round(data.main.temp_min)}°`;

        // Humidity
        document.getElementById('humidity').textContent = data.main.humidity + '%';

        // Wind
        const windSpeed = this.currentUnit === 'metric' 
            ? Math.round(data.wind.speed * 3.6) + ' km/h'
            : Math.round(data.wind.speed) + ' mph';
        document.getElementById('windSpeed').textContent = windSpeed;

        // Visibility
        const visibility = data.visibility ? (data.visibility / 1000).toFixed(1) + ' km' : '-- km';
        document.getElementById('visibility').textContent = visibility;

        // Pressure
        document.getElementById('pressure').textContent = data.main.pressure + ' hPa';

        // Rain chance (from current data - approximate)
        const rainChance = data.clouds ? data.clouds.all + '%' : '0%';
        document.getElementById('rainChance').textContent = rainChance;
    }

    /**
     * Update forecast
     */
    updateForecast(forecastData) {
        // Process hourly
        this.hourlyData = WeatherAPI.processHourlyForecast(forecastData);
        
        // Create hourly chart
        weatherCharts.createHourlyChart(this.hourlyData, this.currentTab);

        // Hourly scroll items
        const hourlyScroll = document.getElementById('hourlyScroll');
        hourlyScroll.innerHTML = this.hourlyData.map((h, i) => `
            <div class="hourly-item ${i === 0 ? 'now' : ''}">
                <span class="hourly-time">${i === 0 ? 'Agora' : h.time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                <div class="hourly-icon">
                    <img src="${WeatherAPI.getIconUrl(h.icon, '2x')}" alt="${h.description}" loading="lazy">
                </div>
                <span class="hourly-temp">${h.temp}°</span>
                <span class="hourly-rain"><i class="fas fa-droplet"></i> ${h.rain_chance}%</span>
            </div>
        `).join('');

        // Process daily
        const dailyData = WeatherAPI.processDailyForecast(forecastData);

        // Create forecast chart
        weatherCharts.createForecastChart(dailyData);

        // Forecast list
        const forecastList = document.getElementById('forecastList');
        
        // Find global min/max for bar scaling
        const allTemps = dailyData.flatMap(d => [d.temp_min, d.temp_max]);
        const globalMin = Math.min(...allTemps);
        const globalMax = Math.max(...allTemps);
        const range = globalMax - globalMin || 1;

        forecastList.innerHTML = dailyData.map((d, i) => {
            const day = i === 0 ? 'Hoje' : CONFIG.DAYS_SHORT[d.date.getDay()];
            const dateStr = `${d.date.getDate()} ${CONFIG.MONTHS[d.date.getMonth()]}`;
            
            // Bar positioning
            const left = ((d.temp_min - globalMin) / range) * 100;
            const width = ((d.temp_max - d.temp_min) / range) * 100;

            return `
                <div class="forecast-item">
                    <div class="forecast-day">
                        ${day}
                        <small>${dateStr}</small>
                    </div>
                    <div class="forecast-icon">
                        <img src="${WeatherAPI.getIconUrl(d.icon, '2x')}" alt="${d.description}" loading="lazy">
                    </div>
                    <div class="forecast-bar-container">
                        <span class="forecast-temp-min">${d.temp_min}°</span>
                        <div class="forecast-bar">
                            <div class="forecast-bar-fill" style="left:${left}%; width:${Math.max(width, 5)}%"></div>
                        </div>
                        <span class="forecast-temp-max">${d.temp_max}°</span>
                    </div>
                    <div class="forecast-rain-chance">
                        <i class="fas fa-droplet"></i> ${d.rain_chance}%
                    </div>
                </div>
            `;
        }).join('');

        // Create humidity chart
        weatherCharts.createHumidityChart(this.hourlyData);
    }

    /**
     * Update air quality
     */
    updateAirQuality(airData) {
        if (!airData || !airData.list || airData.list.length === 0) return;

        const data = airData.list[0];
        const aqiIndex = data.main.aqi;
        const aqiValue = WeatherAPI.convertAQI(aqiIndex);

        // Get AQI level
        let aqiLevel = CONFIG.AQI_LEVELS[0];
        for (const level of CONFIG.AQI_LEVELS) {
            if (aqiValue <= level.max) {
                aqiLevel = level;
                break;
            }
        }

        // Update display
        document.getElementById('aqiNumber').textContent = aqiValue;
        document.getElementById('aqiNumber').style.color = aqiLevel.color;
        document.getElementById('aqiLabel').textContent = aqiLevel.label;

        // Draw gauge
        weatherCharts.drawAQIGauge(aqiValue);

        // Update component bars
        const components = data.components;
        const maxValues = { pm2_5: 75, pm10: 150, o3: 180, no2: 200 };

        this.updateAQIBar('pm25', components.pm2_5, maxValues.pm2_5);
        this.updateAQIBar('pm10', components.pm10, maxValues.pm10);
        this.updateAQIBar('o3', components.o3, maxValues.o3);
        this.updateAQIBar('no2', components.no2, maxValues.no2);
    }

    updateAQIBar(id, value, max) {
        const bar = document.getElementById(id + 'Bar');
        const val = document.getElementById(id + 'Val');
        if (bar) {
            const percent = Math.min((value / max) * 100, 100);
            bar.style.width = percent + '%';

            // Color based on percentage
            if (percent < 33) bar.style.background = '#34d399';
            else if (percent < 66) bar.style.background = '#fbbf24';
            else bar.style.background = '#f43f5e';
        }
        if (val) {
            val.textContent = value ? value.toFixed(1) : '--';
        }
    }

    /**
     * Update sun & moon section
     */
    updateSunMoon(data) {
        const sunrise = data.sys.sunrise;
        const sunset = data.sys.sunset;
        const now = Math.floor(Date.now() / 1000);

        // Times
        document.getElementById('sunriseTime').textContent = UIManager.formatTime(sunrise);
        document.getElementById('sunsetTime').textContent = UIManager.formatTime(sunset);

        // Day duration
        document.getElementById('dayDuration').textContent = UIManager.getDayDuration(sunrise, sunset);

        // Draw sun arc
        weatherCharts.drawSunArc(sunrise, sunset, now);

        // UV Index (approximate based on time and cloud cover)
        const uvEstimate = this.estimateUV(sunrise, sunset, now, data.clouds.all);
        this.updateUVIndex(uvEstimate);
    }

    /**
     * Estimate UV index (simplified)
     */
    estimateUV(sunrise, sunset, now, cloudCover) {
        if (now < sunrise || now > sunset) return 0;
        
        const midday = (sunrise + sunset) / 2;
        const halfDay = (sunset - sunrise) / 2;
        const timeFactor = 1 - Math.abs(now - midday) / halfDay;
        const cloudFactor = 1 - (cloudCover / 100) * 0.7;
        
        return Math.round(timeFactor * cloudFactor * 10);
    }

    /**
     * Update UV Index display
     */
    updateUVIndex(uvValue) {
        const indicator = document.getElementById('uvIndicator');
        const valueEl = document.getElementById('uvValue');

        if (indicator && valueEl) {
            const percent = Math.min((uvValue / 12) * 100, 100);
            indicator.style.left = percent + '%';
            valueEl.textContent = uvValue;

            // Color
            let color = '#34d399';
            for (const level of CONFIG.UV_LEVELS) {
                if (uvValue <= level.max) {
                    color = level.color;
                    break;
                }
            }
            valueEl.style.color = color;
        }
    }

    /**
     * Update wind compass
     */
    updateWindCompass(data) {
        const deg = data.wind.deg || 0;
        const speed = this.currentUnit === 'metric' 
            ? Math.round(data.wind.speed * 3.6)
            : Math.round(data.wind.speed);
        const gust = data.wind.gust 
            ? (this.currentUnit === 'metric' 
                ? Math.round(data.wind.gust * 3.6)
                : Math.round(data.wind.gust))
            : '--';
        const unit = this.currentUnit === 'metric' ? 'km/h' : 'mph';

        // Rotate needle
        const needle = document.getElementById('compassNeedle');
        if (needle) {
            needle.style.transform = `translate(-50%, -50%) rotate(${deg}deg)`;
        }

        document.getElementById('windDeg').textContent = deg + '°';
        document.getElementById('windSpeedDetail').textContent = speed + ' ' + unit;
        document.getElementById('windGust').textContent = gust + ' ' + unit;
    }

    /**
     * Toggle temperature unit
     */
    async toggleUnit() {
        this.currentUnit = this.currentUnit === 'metric' ? 'imperial' : 'metric';
        weatherAPI.setUnit(this.currentUnit);

        // Update button
        const btn = document.getElementById('btnUnit');
        btn.querySelector('.unit-label').textContent = this.currentUnit === 'metric' ? '°C' : '°F';

        // Reload data
        if (this.currentLat && this.currentLon) {
            await this.fetchWeatherByCoords(this.currentLat, this.currentLon, this.currentCity);
        }

        uiManager.showToast(
            `Unidade alterada para ${this.currentUnit === 'metric' ? '°C' : '°F'}`,
            'info',
            2000
        );
    }

    /**
     * Redraw canvases on resize
     */
    redrawCanvases() {
        if (this.currentLat && this.currentLon) {
            // Redraw sun arc and AQI gauge
            weatherAPI.getCurrentByCoords(this.currentLat, this.currentLon).then(data => {
                const now = Math.floor(Date.now() / 1000);
                weatherCharts.drawSunArc(data.sys.sunrise, data.sys.sunset, now);
            }).catch(() => {});

            weatherAPI.getAirPollution(this.currentLat, this.currentLon).then(airData => {
                if (airData && airData.list && airData.list.length > 0) {
                    const aqiValue = WeatherAPI.convertAQI(airData.list[0].main.aqi);
                    weatherCharts.drawAQIGauge(aqiValue);
                }
            }).catch(() => {});
        }
    }
}

// ---- Start the app ----
document.addEventListener('DOMContentLoaded', () => {
    window.oiaoClima = new OiaoClimaApp();
});
