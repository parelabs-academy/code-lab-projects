/**
 * WeatherNow — App Entry Point
 * Orchestrates api.js + ui.js, manages state, event listeners.
 */

'use strict';

import { getCoordinates, getWeatherData } from './api.js';
import {
  renderCurrentWeather,
  renderForecast,
  renderHighlights,
  showForecastSection,
  hideForecastSection,
  renderSuggestions,
  hideSuggestions,
  showLoading,
  hideLoading,
  showSkeleton,
  hideSkeleton,
  showError,
  hideError,
} from './ui.js';

// ============================================================
// APP STATE
// ============================================================

/** @type {{ unit: 'C'|'F', lastLocation: object|null, isFetching: boolean }} */
const state = {
  unit:         'C',
  lastLocation: null,
  isFetching:   false,
};

// LocalStorage key
const LS_KEY = 'weathernow_last_location';

// ============================================================
// UTILITY
// ============================================================

/**
 * Creates a debounced version of a function.
 * @param {Function} fn
 * @param {number} delay — ms
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ============================================================
// CORE: FETCH + RENDER
// ============================================================

/**
 * Full pipeline: given a location object from Nominatim,
 * fetches weather data and renders everything.
 *
 * @param {{ name: string, countryCode: string, lat: number, lon: number }} location
 */
async function loadWeather(location) {
  if (state.isFetching) return;

  state.isFetching  = true;
  state.lastLocation = location;

  hideError();
  hideSuggestions();
  showSkeleton();
  showLoading();

  try {
    const data = await getWeatherData(location.lat, location.lon);

    hideLoading();
    hideSkeleton();

    // Render sidebar current weather
    renderCurrentWeather({
      current:      data.current,
      locationName: location.name,
      countryCode:  location.countryCode,
      unit:         state.unit,
    });

    // Render main forecast
    showForecastSection(location.name, location.countryCode);
    renderForecast({ daily: data.daily, unit: state.unit });
    renderHighlights({ current: data.current, daily: data.daily, unit: state.unit });

    // Persist to localStorage
    saveLastLocation(location);

  } catch (err) {
    hideLoading();
    hideSkeleton();
    hideForecastSection();
    showError(err.message || 'An unexpected error occurred.');
    console.error('[WeatherNow] loadWeather error:', err);
  } finally {
    state.isFetching = false;
  }
}

/**
 * Re-renders current data with the updated unit (no extra API call).
 * Called when user toggles °C / °F.
 */
function rerenderWithCurrentUnit() {
  if (!state.lastLocation) return;

  // We don't cache the raw API response in this simple version,
  // so we refetch. For a more sophisticated app, cache the response.
  loadWeather(state.lastLocation);
}

// ============================================================
// SEARCH FLOW
// ============================================================

/**
 * Handles a search query: calls geocoding API and shows suggestions.
 * @param {string} query
 */
async function handleSearch(query) {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    hideSuggestions();
    return;
  }

  try {
    const locations = await getCoordinates(trimmed);
    renderSuggestions(locations, (loc) => {
      setSearchInputValue(loc.name);
      loadWeather(loc);
    });
  } catch (err) {
    hideSuggestions();
    showError(err.message);
  }
}

const debouncedSearch = debounce(handleSearch, 420);

// ============================================================
// GEOLOCATION
// ============================================================

/**
 * Requests the user's GPS position and fetches weather for it.
 */
async function handleGeolocation() {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser.');
    return;
  }

  const geoBtn = document.getElementById('geo-btn');
  const originalText = geoBtn?.innerHTML ?? '';

  if (geoBtn) {
    geoBtn.classList.add('loading');
    geoBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style="animation:spin 0.8s linear infinite">
        <circle cx="9" cy="9" r="7" stroke="currentColor" stroke-width="1.8" stroke-dasharray="22" stroke-dashoffset="22"/>
      </svg>
      Locating...
    `;
  }

  hideError();

  const onSuccess = async (pos) => {
    const { latitude: lat, longitude: lon } = pos.coords;

    try {
      // Reverse geocode to get a city name
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
      const res  = await fetch(url, {
        headers: {
          'User-Agent': 'WeatherNow-App/1.0 (educational project)',
          'Accept-Language': 'en',
        },
      });

      if (!res.ok) throw new Error('Could not determine your location name.');

      const data = await res.json();
      const name =
        data.address?.city       ||
        data.address?.town       ||
        data.address?.village    ||
        data.address?.county     ||
        data.display_name.split(',')[0];

      const location = {
        name,
        countryCode: data.address?.country_code?.toUpperCase() ?? '',
        country:     data.address?.country ?? '',
        lat,
        lon,
      };

      setSearchInputValue(name);
      await loadWeather(location);

    } catch (err) {
      showError(err.message || 'Failed to get location name. Loading weather by coordinates...');
      // Fallback: load weather with coordinates only
      await loadWeather({ name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, countryCode: '', lat, lon });
    } finally {
      resetGeoBtn(geoBtn, originalText);
    }
  };

  const onError = (err) => {
    resetGeoBtn(geoBtn, originalText);
    switch (err.code) {
      case err.PERMISSION_DENIED:
        showError('Location access was denied. Please enable it in your browser settings and try again.');
        break;
      case err.POSITION_UNAVAILABLE:
        showError('Your location is currently unavailable. Try searching by city name.');
        break;
      case err.TIMEOUT:
        showError('Location request timed out. Please try again.');
        break;
      default:
        showError('An unknown error occurred while getting your location.');
    }
  };

  navigator.geolocation.getCurrentPosition(onSuccess, onError, {
    timeout:            10000,
    maximumAge:         60000,
    enableHighAccuracy: false,
  });
}

function resetGeoBtn(btn, originalHTML) {
  if (!btn) return;
  btn.classList.remove('loading');
  btn.innerHTML = originalHTML;
}

// ============================================================
// UNIT TOGGLE
// ============================================================

function initUnitToggle() {
  const btnC = document.getElementById('unit-celsius');
  const btnF = document.getElementById('unit-fahrenheit');

  if (!btnC || !btnF) return;

  function setUnit(unit) {
    state.unit = unit;
    btnC.classList.toggle('active', unit === 'C');
    btnF.classList.toggle('active', unit === 'F');
    btnC.setAttribute('aria-pressed', unit === 'C' ? 'true' : 'false');
    btnF.setAttribute('aria-pressed', unit === 'F' ? 'true' : 'false');
    if (state.lastLocation) rerenderWithCurrentUnit();
  }

  btnC.addEventListener('click', () => setUnit('C'));
  btnF.addEventListener('click', () => setUnit('F'));
}

// ============================================================
// SEARCH INPUT
// ============================================================

function initSearchInput() {
  const input   = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');
  if (!input) return;

  input.addEventListener('input', () => {
    const val = input.value;
    if (clearBtn) clearBtn.hidden = val.length === 0;
    debouncedSearch(val);
  });

  // Select first suggestion on Enter
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const first = document.querySelector('#search-suggestions .suggestion-item');
      first?.focus();
    }
    if (e.key === 'Escape') {
      hideSuggestions();
    }
    if (e.key === 'Enter') {
      // Immediately search on Enter without debounce
      handleSearch(input.value);
    }
  });

  // Clear button
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    clearBtn.hidden = true;
    hideSuggestions();
    input.focus();
  });

  // Close suggestions on outside click
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !document.getElementById('search-suggestions')?.contains(e.target)) {
      hideSuggestions();
    }
  });
}

// ============================================================
// LOCALSTORAGE PERSISTENCE
// ============================================================

/**
 * Saves the last searched location to localStorage.
 * @param {object} location
 */
function saveLastLocation(location) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(location));
  } catch {
    // localStorage may be unavailable (private browsing, quota, etc.)
  }
}

/**
 * Loads the last location from localStorage and auto-fetches weather.
 */
function loadLastLocation() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;

    const location = JSON.parse(raw);
    if (
      location &&
      typeof location.lat === 'number' &&
      typeof location.lon === 'number' &&
      typeof location.name === 'string'
    ) {
      setSearchInputValue(location.name);
      loadWeather(location);
    }
  } catch {
    // Corrupt data — ignore
    localStorage.removeItem(LS_KEY);
  }
}

// ============================================================
// HELPERS
// ============================================================

/**
 * Sets the search input value and toggles the clear button.
 * @param {string} value
 */
function setSearchInputValue(value) {
  const input    = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');
  if (input)    input.value = value;
  if (clearBtn) clearBtn.hidden = !value;
}

// ============================================================
// INIT
// ============================================================

function init() {
  initSearchInput();
  initUnitToggle();

  const geoBtn = document.getElementById('geo-btn');
  geoBtn?.addEventListener('click', handleGeolocation);

  // Auto-load last searched city
  loadLastLocation();
}

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
