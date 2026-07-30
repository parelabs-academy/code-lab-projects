/**
 * WeatherNow — UI Module
 * Pure DOM manipulation. No API calls here.
 * Imports utility functions from api.js for formatting.
 */

'use strict';

import {
  interpretWeatherCode,
  formatTemp,
  formatDay,
  formatTime,
  windDirectionLabel,
} from './api.js';

// ============================================================
// DOM REFERENCES (cached once)
// ============================================================

const DOM = {
  currentWeatherCard: () => document.getElementById('current-weather-card'),
  forecastGrid:       () => document.getElementById('forecast-grid'),
  forecastSection:    () => document.getElementById('forecast-section'),
  forecastLocation:   () => document.getElementById('forecast-location'),
  detailsGrid:        () => document.getElementById('details-grid'),
  emptyState:         () => document.getElementById('empty-state'),
  loadingOverlay:     () => document.getElementById('loading-overlay'),
  errorBox:           () => document.getElementById('error-box'),
  errorMessage:       () => document.getElementById('error-message'),
};

// ============================================================
// LOADING STATE
// ============================================================

/**
 * Shows the full-screen loading overlay on the main panel.
 */
export function showLoading() {
  const el = DOM.loadingOverlay();
  if (el) {
    el.hidden = false;
    el.removeAttribute('aria-hidden');
  }
}

/**
 * Hides the loading overlay.
 */
export function hideLoading() {
  const el = DOM.loadingOverlay();
  if (el) {
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
  }
}

// ============================================================
// SKELETON LOADING (current weather card)
// ============================================================

/**
 * Renders a skeleton placeholder inside the current weather card
 * while data is being fetched.
 */
export function showSkeleton() {
  const card = DOM.currentWeatherCard();
  if (!card) return;

  card.innerHTML = `
    <div class="skeleton-block" style="height:14px; width:60%; margin-bottom:0.75rem;"></div>
    <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
      <div class="skeleton-block" style="width:56px; height:56px; border-radius:50%;"></div>
      <div class="skeleton-block" style="width:90px; height:56px; border-radius:8px;"></div>
    </div>
    <div class="skeleton-block" style="height:12px; width:40%; margin-bottom:1.25rem;"></div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
      <div class="skeleton-block" style="height:60px; border-radius:8px;"></div>
      <div class="skeleton-block" style="height:60px; border-radius:8px;"></div>
      <div class="skeleton-block" style="height:60px; border-radius:8px;"></div>
      <div class="skeleton-block" style="height:60px; border-radius:8px;"></div>
    </div>
  `;
}

/**
 * Clears the skeleton (called after real content is rendered).
 */
export function hideSkeleton() {
  // Content will be overwritten by renderCurrentWeather — nothing to do
}

// ============================================================
// ERROR DISPLAY
// ============================================================

/**
 * Displays an error message to the user.
 * @param {string} message
 */
export function showError(message) {
  const box = DOM.errorBox();
  const msg = DOM.errorMessage();
  if (!box || !msg) return;

  msg.textContent = message;
  box.hidden = false;
}

/**
 * Hides any displayed error.
 */
export function hideError() {
  const box = DOM.errorBox();
  if (box) box.hidden = true;
}

// ============================================================
// CURRENT WEATHER CARD
// ============================================================

/**
 * Renders the current weather card in the sidebar.
 *
 * @param {{
 *   current: object,
 *   locationName: string,
 *   countryCode: string,
 *   unit: string
 * }} data
 */
export function renderCurrentWeather({ current, locationName, countryCode, unit }) {
  const card = DOM.currentWeatherCard();
  if (!card) return;

  const {
    temperature_2m:      tempC,
    apparent_temperature: feelsC,
    relative_humidity_2m: humidity,
    wind_speed_10m:       windSpeed,
    wind_direction_10m:   windDir,
    weather_code:         code,
    surface_pressure:     pressure,
    is_day:               isDay,
  } = current;

  const { label, emoji } = interpretWeatherCode(code);
  const temp       = formatTemp(tempC, unit);
  const feelsLike  = formatTemp(feelsC, unit);
  const windBearing = windDirectionLabel(windDir ?? 0);
  const flag = countryCode
    ? String.fromCodePoint(...[...countryCode.toUpperCase()].map(c => 127397 + c.charCodeAt(0)))
    : '';

  card.innerHTML = `
    <div class="cw-city">${escapeHtml(locationName)} ${flag}</div>
    <div class="cw-condition">${emoji} ${escapeHtml(label)}</div>

    <div class="cw-temp-row">
      <span class="cw-emoji" aria-hidden="true">${isDay ? '☀️' : '🌙'}</span>
      <span class="cw-temp">${temp}</span>
      <span class="cw-unit">°${unit}</span>
    </div>

    <div class="cw-feels">Feels like ${feelsLike}°${unit}</div>

    <div class="cw-meta">
      <div class="cw-meta-item">
        <div class="cw-meta-label">Humidity</div>
        <div class="cw-meta-value">${humidity ?? '—'}%</div>
      </div>
      <div class="cw-meta-item">
        <div class="cw-meta-label">Wind</div>
        <div class="cw-meta-value">${windSpeed ?? '—'} <small style="font-weight:400;font-size:0.7em;">km/h ${windBearing}</small></div>
      </div>
      <div class="cw-meta-item">
        <div class="cw-meta-label">Pressure</div>
        <div class="cw-meta-value">${pressure ? Math.round(pressure) : '—'} <small style="font-weight:400;font-size:0.7em;">hPa</small></div>
      </div>
      <div class="cw-meta-item">
        <div class="cw-meta-label">Condition</div>
        <div class="cw-meta-value" style="font-size:0.75rem;">${escapeHtml(label)}</div>
      </div>
    </div>
  `;
}

// ============================================================
// 7-DAY FORECAST
// ============================================================

/**
 * Renders the 7-day forecast grid.
 *
 * @param {{
 *   daily: object,
 *   unit: string
 * }} data
 */
export function renderForecast({ daily, unit }) {
  const grid = DOM.forecastGrid();
  if (!grid || !daily) return;

  const {
    time,
    weather_code,
    temperature_2m_max,
    temperature_2m_min,
    precipitation_sum,
    precipitation_probability_max,
  } = daily;

  const today = new Date().toISOString().slice(0, 10);
  const fragment = document.createDocumentFragment();

  time.forEach((date, i) => {
    const { label, emoji } = interpretWeatherCode(weather_code[i]);
    const maxTemp = formatTemp(temperature_2m_max[i], unit);
    const minTemp = formatTemp(temperature_2m_min[i], unit);
    const dayStr  = formatDay(date);
    const isToday = date === today;

    const card = document.createElement('div');
    card.className = `forecast-card${isToday ? ' today' : ''}`;
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label',
      `${isToday ? 'Today' : dayStr}: ${label}, high ${maxTemp}°${unit}, low ${minTemp}°${unit}`
    );

    const precipText = precipitation_sum[i] > 0
      ? `<span style="color:var(--accent-blue);font-size:0.625rem;">💧 ${precipitation_sum[i].toFixed(1)}mm</span>`
      : '';

    card.innerHTML = `
      <div class="fc-day ${isToday ? 'today-label' : ''}">${isToday ? 'Today' : dayStr}</div>
      <div class="fc-emoji" aria-hidden="true">${emoji}</div>
      <div class="fc-temp-range">
        <span class="fc-temp-max">${maxTemp}°</span>
        <span class="fc-temp-min">${minTemp}°</span>
      </div>
      <div class="fc-condition">${escapeHtml(label)}</div>
      ${precipText}
    `;

    fragment.appendChild(card);
  });

  grid.innerHTML = '';
  grid.appendChild(fragment);
}

// ============================================================
// TODAY'S HIGHLIGHTS
// ============================================================

/**
 * Renders today's weather highlight cards.
 *
 * @param {{
 *   current: object,
 *   daily: object,
 *   unit: string
 * }} data
 */
export function renderHighlights({ current, daily, unit }) {
  const grid = DOM.detailsGrid();
  if (!grid) return;

  const {
    relative_humidity_2m: humidity,
    wind_speed_10m:       windSpeed,
    wind_direction_10m:   windDir,
    visibility,
    surface_pressure:     pressure,
    precipitation,
  } = current;

  const todayIdx = 0;
  const sunrise  = daily.sunrise?.[todayIdx];
  const sunset   = daily.sunset?.[todayIdx];
  const uvIndex  = daily.uv_index_max?.[todayIdx];
  const precipProb = daily.precipitation_probability_max?.[todayIdx];

  const windBearing = windDirectionLabel(windDir ?? 0);
  const visKm = visibility != null ? (visibility / 1000).toFixed(1) : null;

  /** @type {Array<{label:string, icon:string, value:string, unit:string}>} */
  const items = [
    {
      label: 'Humidity',
      icon:  '💧',
      value: humidity != null ? `${humidity}` : '—',
      unit:  '%',
    },
    {
      label: 'Wind Speed',
      icon:  '💨',
      value: windSpeed != null ? `${Math.round(windSpeed)}` : '—',
      unit:  `km/h ${windBearing}`,
    },
    {
      label: 'Visibility',
      icon:  '👁️',
      value: visKm ?? '—',
      unit:  'km',
    },
    {
      label: 'Pressure',
      icon:  '🌡️',
      value: pressure != null ? `${Math.round(pressure)}` : '—',
      unit:  'hPa',
    },
    {
      label: 'UV Index',
      icon:  '🔆',
      value: uvIndex != null ? `${Math.round(uvIndex)}` : '—',
      unit:  uvIndexLabel(uvIndex),
    },
    {
      label: 'Rain Chance',
      icon:  '🌂',
      value: precipProb != null ? `${precipProb}` : '—',
      unit:  '%',
    },
    {
      label: 'Sunrise',
      icon:  '🌅',
      value: formatTime(sunrise),
      unit:  '',
    },
    {
      label: 'Sunset',
      icon:  '🌇',
      value: formatTime(sunset),
      unit:  '',
    },
  ];

  const fragment = document.createDocumentFragment();
  items.forEach(({ label, icon, value, unit: u }) => {
    const card = document.createElement('div');
    card.className = 'detail-card';
    card.innerHTML = `
      <div class="detail-label">${escapeHtml(label)}</div>
      <div class="detail-icon" aria-hidden="true">${icon}</div>
      <div class="detail-value">${escapeHtml(String(value))} <span class="detail-unit">${escapeHtml(u)}</span></div>
    `;
    fragment.appendChild(card);
  });

  grid.innerHTML = '';
  grid.appendChild(fragment);
}

// ============================================================
// SHOW / HIDE FORECAST SECTION
// ============================================================

/**
 * Shows the forecast section with a location label, hides the empty state.
 * @param {string} locationName
 * @param {string} countryCode
 */
export function showForecastSection(locationName, countryCode) {
  const section  = DOM.forecastSection();
  const empty    = DOM.emptyState();
  const locLabel = DOM.forecastLocation();

  const flag = countryCode
    ? String.fromCodePoint(...[...countryCode.toUpperCase()].map(c => 127397 + c.charCodeAt(0)))
    : '';

  if (locLabel) locLabel.textContent = `${locationName} ${flag}`;
  if (section)  section.hidden = false;
  if (empty)    empty.hidden   = true;
}

/**
 * Hides the forecast section and shows the empty state.
 */
export function hideForecastSection() {
  const section = DOM.forecastSection();
  const empty   = DOM.emptyState();

  if (section) section.hidden = true;
  if (empty)   empty.hidden   = false;
}

// ============================================================
// SEARCH SUGGESTIONS
// ============================================================

/**
 * Renders geocoding results as a dropdown list.
 * @param {Array<object>} locations
 * @param {function} onSelect — called with the selected location object
 */
export function renderSuggestions(locations, onSelect) {
  const list = document.getElementById('search-suggestions');
  if (!list) return;

  if (!locations || locations.length === 0) {
    list.hidden = true;
    list.innerHTML = '';
    return;
  }

  list.innerHTML = '';
  list.hidden = false;

  locations.forEach((loc, idx) => {
    const li = document.createElement('li');
    li.className = 'suggestion-item';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');
    li.setAttribute('tabindex', '0');

    const country = loc.countryCode ? ` (${loc.countryCode})` : '';
    const state   = loc.state ? `, ${loc.state}` : '';

    li.innerHTML = `
      <div class="suggestion-name">${escapeHtml(loc.name)}${country}</div>
      <div class="suggestion-country">${escapeHtml(loc.state || '')}${escapeHtml(loc.country ? (loc.state ? ', ' : '') + loc.country : '')}</div>
    `;

    const select = () => {
      hideSuggestions();
      onSelect(loc);
    };

    li.addEventListener('click', select);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
      // Arrow key navigation within suggestions
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = li.nextElementSibling;
        if (next) next.focus();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = li.previousElementSibling;
        if (prev) prev.focus();
        else document.getElementById('search-input')?.focus();
      }
    });

    list.appendChild(li);
  });
}

/**
 * Hides and clears the suggestions dropdown.
 */
export function hideSuggestions() {
  const list = document.getElementById('search-suggestions');
  if (list) {
    list.hidden = true;
    list.innerHTML = '';
  }
}

// ============================================================
// PRIVATE HELPERS
// ============================================================

/**
 * Escapes HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Returns a human-readable UV index risk label.
 * @param {number|null} uv
 * @returns {string}
 */
function uvIndexLabel(uv) {
  if (uv == null) return '';
  if (uv <= 2)  return '(Low)';
  if (uv <= 5)  return '(Moderate)';
  if (uv <= 7)  return '(High)';
  if (uv <= 10) return '(Very High)';
  return '(Extreme)';
}
