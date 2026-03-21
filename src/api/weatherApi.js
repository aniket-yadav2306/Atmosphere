import axios from 'axios'

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast'

export async function fetchCurrentAndHourly(lat, lon, date) {
  const params = {
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_direction_10m_dominant',
      'uv_index_max',
      'sunrise',
      'sunset',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation',
      'visibility',
      'wind_speed_10m',
      'apparent_temperature',
      'precipitation_probability',
      'weathercode',
    ].join(','),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'wind_speed_10m',
      'wind_direction_10m',
      'weathercode',
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
    wind_speed_unit: 'kmh',
  }

  const res = await axios.get(FORECAST_BASE, { params })
  return res.data
}

export function getWeatherDescription(code) {
  const codes = {
    0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Icy Fog', 51: 'Light Drizzle', 53: 'Drizzle',
    55: 'Heavy Drizzle', 61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
    71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow', 77: 'Snow Grains',
    80: 'Light Showers', 81: 'Showers', 82: 'Heavy Showers',
    85: 'Snow Showers', 86: 'Heavy Snow Showers', 95: 'Thunderstorm',
    96: 'Thunderstorm w/ Hail', 99: 'Thunderstorm w/ Heavy Hail',
  }
  return codes[code] || 'Unknown'
}

export function getWeatherIcon(code) {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌦️'
  if (code <= 65) return '🌧️'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌩️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}
