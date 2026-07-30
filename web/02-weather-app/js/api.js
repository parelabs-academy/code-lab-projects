/**
 * WeatherNow — API Module
 * Handles all external data fetching.
 * APIs used:
 *   - Nominatim (OpenStreetMap) for geocoding — free, no key required
 *   - Open-Meteo for weather data — free, no key required
 */

'use strict';

// ============================================================
// WMO WEATHER CODE MAPPINGS
// Reference: https://open-meteo.com/en/docs#weathervariables
// ============================================================

/** @type {Record<number, { label: string, emoji: string }>} */
const WMO_CODES = {
  0:  { label: 'Clear Sky',                  emoji: '☀️' },
  1:  { label: 'Mainly Clear',               emoji: '🌤️' },
  2:  { label: 'Partly Cloudy',              emoji: '⛅' },
  3:  { label: 'Overcast',                   emoji: '☁️' },
  45: { label: 'Foggy',                      emoji: '🌫️' },
  48: { label: 'Icy Fog',                    emoji: '🌫️' },
  51: { label: 'Light Drizzle',              emoji: '🌦️' },
  53: { label: 'Moderate Drizzle',           emoji: '🌦️' },
  55: { label: 'Dense Drizzle',              emoji: '🌧️' },
  56: { label: 'Freezing Drizzle (Light)',   emoji: '🌨️' },
  57: { label: 'Freezing Drizzle (Heavy)',   emoji: '🌨️' },
  61: { label: 'Slight Rain',                emoji: '🌧️' },
  63: { label: 'Moderate Rain',              emoji: '🌧️' },
  65: { label: 'Heavy Rain',                 emoji: '🌧️' },
  66: { label: 'Freezing Rain (Light)',      emoji: '🌨️' },
  67: { label: 'Freezing Rain (Heavy)',      emoji: '🌨️' },
  71: { label: 'Slight Snowfall',            emoji: '🌨️' },
  73: { label: 'Moderate Snowfall',          emoji: '❄️' },
  75: { label: 'Heavy Snowfall',             emoji: '❄️' },
  77: { label: 'Snow Grains',                emoji: '🌨️' },
  80: { label: 'Slight Rain Showers',        emoji: '🌦️' },
  81: { label: 'Moderate Rain Showers',      emoji: '🌧️' },
  82: { label: 'Violent Rain Showers',       emoji: '⛈️' },
  85: { label: 'Slight Snow Showers',        emoji: '🌨️' },
  86: { label: 'Heavy Snow Showers',         emoji: '❄️' },
  95: { label: 'Thunderstorm',               emoji: '⛈️' },
  96: { label: 'Thunderstorm with Hail',     emoji: '⛈️' },
  99: { label: 'Thunderstorm with Heavy Hail', emoji: '⛈️' },
};

// ============================================================
// EXPORTS
// ============================================================

/**
 * Interprets a WMO weather code and returns a human-readable label + emoji.
 * Falls back gracefully for unknown codes.
 *
 * @param {number} code — WMO weather code
 * @returns {{ label: string, emoji: string }}
 */
export function interpretWeatherCode(code) {
  return WMO_CODES[code] ?? { label: 'Unknown Condition', emoji: '🌡️' };
}

// ============================================================
// GEOCODING — Nominatim / OpenStreetMap
// ============================================================

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

/**
 * Geocodes a city name to coordinates using Nominatim.
 * Returns an array of matching location objects, sorted by relevance.
 *
 * @param {string} cityName — user-supplied search string
 * @returns {Promise<Array<{
 *   name: string,
 *   displayName: string,
 *   country: string,
 *   countryCode: string,
 *   state: string,
 *   lat: number,
 *   lon: number
 * }>>}
 * @throws {Error} on network failure or empty results
 */
export async function getCoordinates(cityName) {
  if (!cityName || typeof cityName !== 'string') {
    throw new Error('City name is required.');
  }

  const trimmed = cityName.trim();
  if (trimmed.length < 2) {
    throw new Error('Please enter at least 2 characters.');
  }

  const url = new URL(`${NOMINATIM_BASE}/search`);
  url.searchParams.set('q', trimmed);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '5');
  url.searchParams.set('addressdetails', '1');

  let response;
  try {
    response = await fetch(url.toString(), {
      headers: {
        // Nominatim ToS requires a descriptive User-Agent
        'User-Agent': 'WeatherNow-App/1.0 (educational project)',
        'Accept-Language': 'en',
      },
    });
  } catch {
    throw new Error('Network error. Please check your internet connection.');
  }

  if (!response.ok) {
    throw new Error(`Geocoding service error (${response.status}). Please try again.`);
  }

  /** @type {any[]} */
  const results = await response.json();

  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`City "${trimmed}" not found. Try a different spelling or add the country name.`);
  }

  return results.map((r) => ({
    name:        r.address?.city || r.address?.town || r.address?.village || r.name || trimmed,
    displayName: r.display_name,
    country:     r.address?.country     ?? '',
    countryCode: r.address?.country_code?.toUpperCase() ?? '',
    state:       r.address?.state       ?? '',
    lat:         parseFloat(r.lat),
    lon:         parseFloat(r.lon),
  }));
}

// ============================================================
// WEATHER DATA — Open-Meteo
// ============================================================

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';

/**
 * Fetches weather data from Open-Meteo for given coordinates.
 *
 * Returns:
 *   - current: temperature_2m, apparent_temperature, relative_humidity_2m,
 *              wind_speed_10m, precipitation, weather_code, is_day
 *   - hourly:  temperature_2m, precipitation_probability, wind_speed_10m (first 24h)
 *   - daily:   weather_code, temperature_2m_max/min, precipitation_sum,
 *              sunrise, sunset, wind_speed_10m_max (7 days)
 *
 * @param {number} lat
 * @param {number} lon
 * @param {string} [timezone='auto'] — IANA timezone string or 'auto'
 * @returns {Promise<object>} — raw Open-Meteo response
 * @throws {Error} on network/API failure
 */
export async function getWeatherData(lat, lon, timezone = 'auto') {
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    throw new Error('Invalid coordinates.');
  }

  const url = new URL(OPEN_METEO_BASE);

  url.searchParams.set('latitude',  lat.toString());
  url.searchParams.set('longitude', lon.toString());
  url.searchParams.set('timezone',  timezone);

  // Current conditions
  url.searchParams.set('current', [
    'temperature_2m',
    'apparent_temperature',
    'relative_humidity_2m',
    'precipitation',
    'weather_code',
    'wind_speed_10m',
    'wind_direction_10m',
    'surface_pressure',
    'visibility',
    'is_day',
  ].join(','));

  // Hourly (24h) — for today's highlights
  url.searchParams.set('hourly', [
    'temperature_2m',
    'precipitation_probability',
    'wind_speed_10m',
    'visibility',
  ].join(','));

  // Daily (7 days) — for forecast
  url.searchParams.set('daily', [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_sum',
    'precipitation_probability_max',
    'sunrise',
    'sunset',
    'wind_speed_10m_max',
    'uv_index_max',
  ].join(','));

  url.searchParams.set('forecast_days', '7');
  url.searchParams.set('wind_speed_unit', 'kmh');

  let response;
  try {
    response = await fetch(url.toString());
  } catch {
    throw new Error('Network error. Please check your internet connection.');
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Weather API error (${response.status}): ${body || 'Unknown error.'}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.reason || 'Failed to fetch weather data.');
  }

  return data;
}

/**
 * Converts Celsius to Fahrenheit.
 * @param {number} celsius
 * @returns {number}
 */
export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}

/**
 * Formats a temperature value to one decimal place.
 * @param {number} tempC — temperature in Celsius
 * @param {string} unit — 'C' or 'F'
 * @returns {string} — formatted temperature string, e.g. "27.4"
 */
export function formatTemp(tempC, unit = 'C') {
  const value = unit === 'F' ? celsiusToFahrenheit(tempC) : tempC;
  return Math.round(value).toString();
}

/**
 * Converts a wind direction in degrees to a compass bearing label.
 * @param {number} degrees
 * @returns {string}
 */
export function windDirectionLabel(degrees) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(degrees / 45) % 8] ?? '—';
}

/**
 * Formats an ISO datetime string to a short time, e.g. "6:30 AM".
 * @param {string} isoString
 * @returns {string}
 */
export function formatTime(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return isoString;
  }
}

/**
 * Formats an ISO date string to a short day name + date, e.g. "Mon 28".
 * @param {string} isoDate — format: "YYYY-MM-DD"
 * @param {boolean} [short=true]
 * @returns {string}
 */
export function formatDay(isoDate, short = true) {
  if (!isoDate) return '—';
  try {
    const d = new Date(isoDate + 'T12:00:00'); // noon to avoid timezone edge cases
    return d.toLocaleDateString('en-US', {
      weekday: short ? 'short' : 'long',
      day:     'numeric',
    });
  } catch {
    return isoDate;
  }
}
