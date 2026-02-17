/* ========================================
   OiãoClima — Configuration
   ======================================== */

const CONFIG = {
    // OpenWeatherMap API Key
    // Obtenha sua chave gratuita em: https://openweathermap.org/api
    API_KEY: 'e35133d7eea1630d27bd42468ce5c45b',

    // Base URLs
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    GEO_URL: 'https://api.openweathermap.org/geo/1.0',
    AIR_URL: 'https://api.openweathermap.org/data/2.5/air_pollution',

    // Default settings
    DEFAULT_CITY: 'São Paulo',
    DEFAULT_UNIT: 'metric', // metric = °C, imperial = °F
    DEFAULT_LANG: 'pt_br',

    // Cache duration (minutes)
    CACHE_DURATION: 10,

    // Limits
    FORECAST_DAYS: 7,
    HOURLY_HOURS: 24,
    MAX_SUGGESTIONS: 5,

    // Country code mapping (for display)
    COUNTRY_NAMES: {
        'BR': 'Brasil', 'US': 'EUA', 'GB': 'Reino Unido',
        'FR': 'França', 'DE': 'Alemanha', 'JP': 'Japão',
        'PT': 'Portugal', 'ES': 'Espanha', 'IT': 'Itália',
        'AR': 'Argentina', 'MX': 'México', 'CA': 'Canadá',
        'AU': 'Austrália', 'CN': 'China', 'IN': 'Índia',
        'RU': 'Rússia', 'KR': 'Coreia do Sul',
    },

    // Weather condition backgrounds
    WEATHER_THEMES: {
        'Clear': {
            gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            particle: '#fbbf24',
            lightGradient: 'linear-gradient(135deg, #87CEEB 0%, #4DA6FF 100%)'
        },
        'Clouds': {
            gradient: 'linear-gradient(135deg, #1a1a2e 0%, #2d3436 50%, #1a1a2e 100%)',
            particle: '#94a3b8',
            lightGradient: 'linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%)'
        },
        'Rain': {
            gradient: 'linear-gradient(135deg, #0c1445 0%, #1a237e 50%, #0c1445 100%)',
            particle: '#38bdf8',
            lightGradient: 'linear-gradient(135deg, #6c7a89 0%, #5c6bc0 100%)'
        },
        'Drizzle': {
            gradient: 'linear-gradient(135deg, #0c1445 0%, #1a237e 50%, #0c1445 100%)',
            particle: '#38bdf8',
            lightGradient: 'linear-gradient(135deg, #8e9eab 0%, #7f8c8d 100%)'
        },
        'Thunderstorm': {
            gradient: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a0a1a 100%)',
            particle: '#a855f7',
            lightGradient: 'linear-gradient(135deg, #4a4a5a 0%, #3d3d5c 100%)'
        },
        'Snow': {
            gradient: 'linear-gradient(135deg, #1a1a2e 0%, #2c3e50 50%, #1a1a2e 100%)',
            particle: '#e2e8f0',
            lightGradient: 'linear-gradient(135deg, #e8eaf6 0%, #c5cae9 100%)'
        },
        'Mist': {
            gradient: 'linear-gradient(135deg, #1a1a2e 0%, #2d3436 50%, #1a1a2e 100%)',
            particle: '#94a3b8',
            lightGradient: 'linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%)'
        },
        'Fog': {
            gradient: 'linear-gradient(135deg, #1a1a2e 0%, #2d3436 50%, #1a1a2e 100%)',
            particle: '#94a3b8',
            lightGradient: 'linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%)'
        },
        'Haze': {
            gradient: 'linear-gradient(135deg, #1a1a2e 0%, #2d3436 50%, #1a1a2e 100%)',
            particle: '#94a3b8',
            lightGradient: 'linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%)'
        }
    },

    // AQI levels
    AQI_LEVELS: [
        { max: 50, label: 'Bom', color: '#34d399' },
        { max: 100, label: 'Moderado', color: '#fbbf24' },
        { max: 150, label: 'Ruim (Sensível)', color: '#fb923c' },
        { max: 200, label: 'Ruim', color: '#f43f5e' },
        { max: 300, label: 'Muito Ruim', color: '#a855f7' },
        { max: 500, label: 'Perigoso', color: '#7c2d12' }
    ],

    // UV Index levels
    UV_LEVELS: [
        { max: 2, label: 'Baixo', color: '#34d399' },
        { max: 5, label: 'Moderado', color: '#fbbf24' },
        { max: 7, label: 'Alto', color: '#fb923c' },
        { max: 10, label: 'Muito Alto', color: '#f43f5e' },
        { max: 15, label: 'Extremo', color: '#a855f7' }
    ],

    // Day names PT-BR
    DAYS: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
    DAYS_SHORT: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    MONTHS: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
};
