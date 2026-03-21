import axios from 'axios'

const AQ_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality'

export async function fetchAirQuality(lat, lon, date) {
  const params = {
    latitude: lat,
    longitude: lon,
    hourly: [
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'uv_index',
      'european_aqi',
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  }

  const res = await axios.get(AQ_BASE, { params })
  return res.data
}

export function getAQILabel(aqi) {
  if (aqi <= 20) return { label: 'Good', color: '#00e676' }
  if (aqi <= 40) return { label: 'Fair', color: '#a8d8a8' }
  if (aqi <= 60) return { label: 'Moderate', color: '#ffd700' }
  if (aqi <= 80) return { label: 'Poor', color: '#ff8c00' }
  if (aqi <= 100) return { label: 'Very Poor', color: '#ff4444' }
  return { label: 'Extremely Poor', color: '#8b0000' }
}
