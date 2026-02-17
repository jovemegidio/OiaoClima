/* ========================================
   OiãoClima — API Service
   Weather data fetching & caching
   ======================================== */

class WeatherAPI {
    constructor() {
        this.cache = new Map();
        this.unit = localStorage.getItem('oiaoUnit') || CONFIG.DEFAULT_UNIT;
    }

    /**
     * Generic fetch with cache
     */
    async fetchWithCache(url, cacheKey) {
        // Check cache
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CONFIG.CACHE_DURATION * 60 * 1000) {
            return cached.data;
        }

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();

            // Save to cache
            this.cache.set(cacheKey, { data, timestamp: Date.now() });

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    /**
     * Get current weather by city name
     */
    async getCurrentByCity(city) {
        const url = `${CONFIG.BASE_URL}/weather?q=${encodeURIComponent(city)}&units=${this.unit}&lang=${CONFIG.DEFAULT_LANG}&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `current_${city}_${this.unit}`);
    }

    /**
     * Get current weather by coordinates
     */
    async getCurrentByCoords(lat, lon) {
        const url = `${CONFIG.BASE_URL}/weather?lat=${lat}&lon=${lon}&units=${this.unit}&lang=${CONFIG.DEFAULT_LANG}&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `current_${lat}_${lon}_${this.unit}`);
    }

    /**
     * Get 5-day / 3-hour forecast
     */
    async getForecast(lat, lon) {
        const url = `${CONFIG.BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=${this.unit}&lang=${CONFIG.DEFAULT_LANG}&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `forecast_${lat}_${lon}_${this.unit}`);
    }

    /**
     * Get air pollution data
     */
    async getAirPollution(lat, lon) {
        const url = `${CONFIG.AIR_URL}?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `air_${lat}_${lon}`);
    }

    /**
     * Geocoding — search cities
     */
    async searchCities(query) {
        const url = `${CONFIG.GEO_URL}/direct?q=${encodeURIComponent(query)}&limit=${CONFIG.MAX_SUGGESTIONS}&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `geo_${query}`);
    }

    /**
     * Reverse geocoding
     */
    async reverseGeocode(lat, lon) {
        const url = `${CONFIG.GEO_URL}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${CONFIG.API_KEY}`;
        return this.fetchWithCache(url, `reverse_${lat}_${lon}`);
    }

    /**
     * Fetch all data at once
     */
    async getAllData(lat, lon) {
        const [current, forecast, airPollution] = await Promise.all([
            this.getCurrentByCoords(lat, lon),
            this.getForecast(lat, lon),
            this.getAirPollution(lat, lon)
        ]);

        return { current, forecast, airPollution };
    }

    /**
     * Set unit and clear cache
     */
    setUnit(unit) {
        this.unit = unit;
        localStorage.setItem('oiaoUnit', unit);
        this.cache.clear();
    }

    /**
     * Get weather icon URL (high quality)
     */
    static getIconUrl(code, size = '4x') {
        return `https://openweathermap.org/img/wn/${code}@${size}.png`;
    }

    /**
     * Process forecast data into daily summaries
     */
    static processDailyForecast(forecastData) {
        const dailyMap = new Map();

        forecastData.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const key = date.toISOString().split('T')[0];

            if (!dailyMap.has(key)) {
                dailyMap.set(key, {
                    date: date,
                    temps: [],
                    icons: [],
                    descriptions: [],
                    humidity: [],
                    wind: [],
                    rain: [],
                    pop: []
                });
            }

            const day = dailyMap.get(key);
            day.temps.push(item.main.temp);
            day.icons.push(item.weather[0].icon);
            day.descriptions.push(item.weather[0].description);
            day.humidity.push(item.main.humidity);
            day.wind.push(item.wind.speed);
            day.rain.push(item.pop || 0);
            day.pop.push(item.pop || 0);
        });

        const dailyArray = [];
        dailyMap.forEach((data, key) => {
            // Get most common icon (prefer daytime)
            const dayIcons = data.icons.filter(i => i.includes('d'));
            const mainIcon = dayIcons.length > 0 ? dayIcons[0] : data.icons[0];

            dailyArray.push({
                date: data.date,
                temp_max: Math.round(Math.max(...data.temps)),
                temp_min: Math.round(Math.min(...data.temps)),
                icon: mainIcon,
                description: data.descriptions[Math.floor(data.descriptions.length / 2)],
                humidity: Math.round(data.humidity.reduce((a, b) => a + b, 0) / data.humidity.length),
                wind: Math.round(data.wind.reduce((a, b) => a + b, 0) / data.wind.length),
                rain_chance: Math.round(Math.max(...data.pop) * 100)
            });
        });

        // Return only the next 7 days (skip today)
        return dailyArray.slice(0, CONFIG.FORECAST_DAYS);
    }

    /**
     * Process hourly data
     */
    static processHourlyForecast(forecastData) {
        return forecastData.list.slice(0, CONFIG.HOURLY_HOURS).map(item => ({
            time: new Date(item.dt * 1000),
            temp: Math.round(item.main.temp),
            feels_like: Math.round(item.main.feels_like),
            icon: item.weather[0].icon,
            description: item.weather[0].description,
            humidity: item.main.humidity,
            wind: Math.round(item.wind.speed * 3.6), // m/s to km/h
            rain_chance: Math.round((item.pop || 0) * 100),
            rain_volume: item.rain ? item.rain['3h'] || 0 : 0
        }));
    }

    /**
     * Convert AQI index (1-5) to a 0-500 scale
     */
    static convertAQI(aqiIndex) {
        const scales = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 300 };
        return scales[aqiIndex] || 0;
    }
}

// Global instance
const weatherAPI = new WeatherAPI();
