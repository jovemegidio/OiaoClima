<div align="center">

# 🌤️ OiãoClima — Dashboard Meteorológico

### Dashboard interativo de clima com visualizações em tempo real, gráficos dinâmicos e design glassmorphism

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![OpenWeatherMap](https://img.shields.io/badge/OpenWeatherMap_API-orange?style=for-the-badge&logo=openweathermap&logoColor=white)

[🚀 Demo ao Vivo](#) · [📋 Features](#-features) · [🛠️ Instalação](#️-instalação) · [📖 Documentação](#-documentação)

</div>

---

## 📸 Preview

> ⚡ Dashboard responsivo com glassmorphism, efeitos climáticos animados e gráficos interativos

<div align="center">

| Dark Mode | Light Mode |
|:---------:|:----------:|
| ![Dark](https://via.placeholder.com/400x250/0f172a/38bdf8?text=Dark+Mode) | ![Light](https://via.placeholder.com/400x250/f0f4ff/0284c7?text=Light+Mode) |

</div>

---

## ✨ Features

### 🎨 Design & UX
- **Glassmorphism** — Cards com backdrop blur e transparência
- **Tema Dark/Light** — Alternância suave com persistência
- **Background Dinâmico** — Muda conforme a condição climática
- **Efeitos Climáticos** — Chuva, neve, raios e nuvens animadas
- **Partículas Flutuantes** — Background particles interativas
- **Animações Staggered** — Cards aparecem em sequência
- **100% Responsivo** — Mobile-first, funciona em qualquer tela

### 📊 Gráficos & Visualizações (Chart.js)
- **Gráfico de Temperatura Horária** — Linha com gradiente fill
- **Previsão 7 Dias** — Bar chart com máx/mín + linha de precipitação
- **Umidade & Precipitação** — Gráfico combo com dual datasets
- **Arco Solar** — Canvas animado mostrando posição do sol
- **Medidor AQI** — Gauge semicircular de qualidade do ar
- **Bússola do Vento** — Compass animada com direção em tempo real

### 🔧 Funcionalidades
- **Busca de Cidades** — Com autocomplete e sugestões
- **Geolocalização** — Detecta automaticamente sua posição
- **Troca de Unidades** — °C / °F com um clique
- **Cache Inteligente** — Reduz chamadas à API
- **UV Index** — Estimativa baseada na hora e cobertura de nuvens
- **Qualidade do Ar** — PM2.5, PM10, O₃, NO₂
- **Nascer/Pôr do Sol** — Com duração do dia calculada

---

## 🛠️ Instalação

### Pré-requisitos
- Navegador moderno (Chrome, Firefox, Edge, Safari)
- Chave de API gratuita do [OpenWeatherMap](https://openweathermap.org/api)

### Passo a passo

1️⃣ **Clone o repositório**
```bash
git clone https://github.com/SEU_USUARIO/OiaoClima.git
cd OiaoClima
```

2️⃣ **Configure a API Key**

Abra o arquivo `js/config.js` e substitua:
```javascript
API_KEY: 'SUA_API_KEY_AQUI'
```

> 💡 **Como obter a API Key:**
> 1. Acesse [openweathermap.org](https://openweathermap.org/api)
> 2. Crie uma conta gratuita
> 3. Vá em "API Keys" no seu perfil
> 4. Copie a chave gerada

3️⃣ **Abra o projeto**
```bash
# Simplesmente abra o index.html no navegador
# Ou use um servidor local:
npx serve .
# Ou com Python:
python -m http.server 8000
```

4️⃣ **Pronto!** 🎉

---

## 📁 Estrutura do Projeto

```
OiaoClima/
├── index.html              # Estrutura principal
├── css/
│   ├── style.css           # Estilos principais (glassmorphism, layout)
│   ├── animations.css      # Animações e efeitos
│   └── responsive.css      # Media queries e responsividade
├── js/
│   ├── config.js           # Configurações e constantes
│   ├── api.js              # Serviço de API com cache
│   ├── charts.js           # Gráficos Chart.js
│   ├── ui.js               # Gerenciamento de UI e temas
│   └── app.js              # Lógica principal da aplicação
└── README.md               # Documentação
```

---

## 📖 Documentação

### Arquitetura

O projeto segue uma arquitetura **modular orientada a objetos**:

| Módulo | Classe | Responsabilidade |
|--------|--------|-----------------|
| `config.js` | `CONFIG` | Tokens de design, constantes, temas |
| `api.js` | `WeatherAPI` | Fetch com cache, processamento de dados |
| `charts.js` | `WeatherCharts` | Todos os gráficos Chart.js e canvas |
| `ui.js` | `UIManager` | Temas, partículas, efeitos, toasts |
| `app.js` | `OiaoClimaApp` | Orquestração, eventos, estado |

### APIs Consumidas

| Endpoint | Dados |
|----------|-------|
| `/weather` | Clima atual (temp, umidade, vento, etc.) |
| `/forecast` | Previsão 5 dias / 3 horas |
| `/air_pollution` | Qualidade do ar (PM2.5, O₃, NO₂) |
| `/geo/1.0/direct` | Geocoding (busca de cidades) |
| `/geo/1.0/reverse` | Geocoding reverso |

### Personalização

Altere os tokens de design em `css/style.css`:
```css
:root {
    --accent-primary: #38bdf8;    /* Cor principal */
    --accent-secondary: #818cf8;  /* Cor secundária */
    --radius-lg: 16px;            /* Border radius dos cards */
    --blur-card: 20px;            /* Blur do glassmorphism */
}
```

---

## 🧠 Conceitos & Tecnologias

| Conceito | Implementação |
|----------|--------------|
| **Glassmorphism** | `backdrop-filter: blur()` + transparência |
| **CSS Custom Properties** | Design tokens para temas |
| **CSS Grid + Flexbox** | Layout responsivo avançado |
| **Canvas API** | Arco solar e gauge AQI |
| **Chart.js** | 4 tipos de gráficos interativos |
| **Geolocation API** | Detecção automática de localização |
| **LocalStorage** | Persistência de preferências |
| **Fetch API + Cache** | Chamadas HTTP otimizadas |
| **ES6+ Classes** | Arquitetura OOP modular |
| **CSS Animations** | Efeitos climáticos (rain, snow, lightning) |
| **Responsive Design** | Mobile-first com breakpoints |

---

## 🚀 Deploy

### GitHub Pages
```bash
# Faça push para o GitHub e ative Pages nas settings
git add .
git commit -m "feat: weather dashboard"
git push origin main
```

### Vercel / Netlify
Simplesmente conecte o repositório — deploy automático!

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<div align="center">

Feito com ❤️ e ☕ por **Seu Nome**

⭐ Se este projeto te ajudou, deixe uma estrela!

</div>
