import axios from 'axios'

const ARCHIVE_BASE = 'https://archive-api.open-meteo.com/v1/archive'
const AQ_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality'

export async function fetchHistoricalWeather(lat, lon, startDate, endDate) {
  const params = {
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'temperature_2m_mean',
      'precipitation_sum',
      'wind_speed_10m_max',
      'wind_direction_10m_dominant',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
    wind_speed_unit: 'kmh',
  }

  const res = await axios.get(ARCHIVE_BASE, { params })
  return res.data
}

export async function fetchHistoricalAirQuality(lat, lon, startDate, endDate) {
  const params = {
    latitude: lat,
    longitude: lon,
    hourly: ['pm10', 'pm2_5'].join(','),
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  }

  const res = await axios.get(AQ_BASE, { params })
  return res.data
}

// Aggregate hourly AQ data into daily averages
export function aggregateDailyAQ(hourlyData, dates) {
  const pm10Daily = []
  const pm25Daily = []

  dates.forEach((date) => {
    const idxs = hourlyData.time
      .map((t, i) => (t.startsWith(date) ? i : -1))
      .filter((i) => i !== -1)

    const avgPm10 = idxs.length
      ? idxs.reduce((s, i) => s + (hourlyData.pm10[i] || 0), 0) / idxs.length
      : null
    const avgPm25 = idxs.length
      ? idxs.reduce((s, i) => s + (hourlyData.pm2_5[i] || 0), 0) / idxs.length
      : null

    pm10Daily.push(avgPm10 !== null ? parseFloat(avgPm10.toFixed(1)) : null)
    pm25Daily.push(avgPm25 !== null ? parseFloat(avgPm25.toFixed(1)) : null)
  })

  return { pm10Daily, pm25Daily }
}
