# WeatherNow

A real-time weather application built with vanilla JavaScript (ES6 modules). No frameworks, no build tools, no API keys required.

## Features

- **City search** with autocomplete suggestions (Nominatim geocoding)
- **Use My Location** via the browser Geolocation API
- **Current weather** — temperature, feels like, humidity, wind speed/direction, pressure, visibility
- **7-day forecast** cards with daily high/low and conditions
- **Today's Highlights** — UV index, rain chance, sunrise/sunset, and more
- **Temperature toggle** — switch between Celsius (°C) and Fahrenheit (°F)
- **Loading skeleton** while data is being fetched
- **Error handling** — city not found, network issues, geolocation denied, and more
- **Last city persistence** — automatically reloads your last searched city on next visit (localStorage)
- **Responsive layout** — stacked on mobile, side-by-side on desktop
- **Accessible** — ARIA roles, live regions, keyboard navigation throughout

## Tech Stack

| Concern     | Technology                                             |
|-------------|--------------------------------------------------------|
| Language    | Vanilla JavaScript (ES6 modules, async/await)          |
| Styling     | CSS custom properties, Flexbox/Grid, glassmorphism     |
| Geocoding   | [Nominatim / OpenStreetMap](https://nominatim.org) — free, no key |
| Weather API | [Open-Meteo](https://open-meteo.com) — free, no key   |
| Fonts       | Google Fonts — Inter                                   |

## Project Structure

```
02-weather-app/
├── index.html       # Semantic HTML5, ARIA attributes
├── css/
│   └── style.css    # Dark theme, glassmorphism, responsive
├── js/
│   ├── api.js       # All API calls & data utilities (ES module)
│   ├── ui.js        # All DOM manipulation (ES module)
│   └── app.js       # Entry point, state, event orchestration (ES module)
└── README.md
```

## File Responsibilities

### `js/api.js`
- `getCoordinates(cityName)` — Nominatim geocoding, returns array of location matches
- `getWeatherData(lat, lon)` — Open-Meteo forecast (current + hourly + daily)
- `interpretWeatherCode(wmo)` — Maps WMO codes to `{ label, emoji }`
- `formatTemp(tempC, unit)` — Celsius ↔ Fahrenheit conversion
- `formatDay(isoDate)` — date formatting for forecast cards
- `formatTime(isoString)` — time formatting for sunrise/sunset
- `windDirectionLabel(degrees)` — converts degrees to compass label (N, NE, etc.)

### `js/ui.js`
- `renderCurrentWeather(data)` — sidebar weather card
- `renderForecast(data)` — 7-day forecast grid
- `renderHighlights(data)` — today's detail cards
- `showLoading()` / `hideLoading()` — full overlay spinner
- `showSkeleton()` / `hideSkeleton()` — placeholder skeleton in sidebar
- `showError(message)` / `hideError()` — error banner
- `renderSuggestions(locations, onSelect)` — search dropdown
- `showForecastSection()` / `hideForecastSection()` — panel visibility

### `js/app.js`
- App state management (unit preference, last location, loading flag)
- Event listeners for search, geolocation, unit toggle
- Debounced search input (420ms)
- localStorage persistence for last searched city
- Orchestrates api.js + ui.js with clean separation of concerns

## How to Run

Since this app uses ES6 modules (`type="module"`), it must be served over HTTP — not opened directly as a `file://` URL.

### Option 1 — VS Code Live Server (recommended for beginners)
1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **Open with Live Server**

### Option 2 — Python (no install needed on macOS/Linux)
```bash
cd 02-weather-app
python3 -m http.server 8080
# Open http://localhost:8080 in your browser
```

### Option 3 — Node.js `serve`
```bash
npx serve 02-weather-app
```

### Option 4 — PHP built-in server
```bash
cd 02-weather-app
php -S localhost:8080
```

## WMO Weather Code Reference

Open-Meteo uses [WMO weather codes](https://open-meteo.com/en/docs#weathervariables). This app handles:

| Code | Condition                  | Emoji |
|------|---------------------------|-------|
| 0    | Clear Sky                  | ☀️    |
| 1    | Mainly Clear               | 🌤️   |
| 2    | Partly Cloudy              | ⛅    |
| 3    | Overcast                   | ☁️    |
| 45   | Foggy                      | 🌫️   |
| 48   | Icy Fog                    | 🌫️   |
| 51   | Light Drizzle              | 🌦️   |
| 53   | Moderate Drizzle           | 🌦️   |
| 55   | Dense Drizzle              | 🌧️   |
| 61   | Slight Rain                | 🌧️   |
| 63   | Moderate Rain              | 🌧️   |
| 65   | Heavy Rain                 | 🌧️   |
| 71   | Slight Snowfall            | 🌨️   |
| 73   | Moderate Snowfall          | ❄️    |
| 75   | Heavy Snowfall             | ❄️    |
| 80   | Slight Rain Showers        | 🌦️   |
| 81   | Moderate Rain Showers      | 🌧️   |
| 82   | Violent Rain Showers       | ⛈️    |
| 85   | Slight Snow Showers        | 🌨️   |
| 86   | Heavy Snow Showers         | ❄️    |
| 95   | Thunderstorm               | ⛈️    |
| 96   | Thunderstorm with Hail     | ⛈️    |
| 99   | Thunderstorm, Heavy Hail   | ⛈️    |

## API Details

### Open-Meteo
- **Base URL:** `https://api.open-meteo.com/v1/forecast`
- **Free:** Unlimited requests, no API key
- **Rate limits:** Fair use (no hard limit for reasonable usage)
- **Docs:** https://open-meteo.com/en/docs

### Nominatim (OpenStreetMap)
- **Base URL:** `https://nominatim.openstreetmap.org`
- **Free:** No API key required
- **Rate limits:** Max 1 request/second per IP — the app's debounce (420ms) respects this
- **Usage policy:** Must include a descriptive `User-Agent` header (handled in api.js)
- **Docs:** https://nominatim.org/release-docs/latest/api/Search/

## Bootcamp Learning Objectives

Students working through this project will learn:

1. **ES6 Modules** — `import`/`export`, module graph, why `type="module"` matters
2. **Async/Await** — fetching data, error handling with try/catch, Promise chaining
3. **Fetch API** — `URL` + `URLSearchParams` for clean URL construction, response handling
4. **DOM Manipulation** — `createElement`, `innerHTML` (with escaping), `DocumentFragment`
5. **CSS Architecture** — custom properties, BEM-like naming, glassmorphism
6. **Responsive Design** — mobile-first, CSS Grid/Flexbox, `overflow-x: auto` for horizontal scroll
7. **Accessibility** — ARIA roles/attributes, `aria-live`, keyboard navigation
8. **Separation of Concerns** — api.js (data), ui.js (view), app.js (controller)
9. **Error Handling** — user-friendly messages for every failure mode
10. **Browser APIs** — Geolocation API, localStorage, `IntersectionObserver`
