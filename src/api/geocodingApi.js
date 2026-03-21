import axios from 'axios'

const GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search'

/**
 * Search cities by name using Open-Meteo's geocoding API.
 * Returns up to 8 results with lat, lon, name, country, admin1.
 */
export async function searchCities(query) {
  if (!query || query.trim().length < 2) return []

  const res = await axios.get(GEO_BASE, {
    params: {
      name: query.trim(),
      count: 8,
      language: 'en',
      format: 'json',
    },
  })

  return (res.data.results || []).map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country,
    admin1: r.admin1,            // State/Province
    lat: parseFloat(r.latitude.toFixed(4)),
    lon: parseFloat(r.longitude.toFixed(4)),
    label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
  }))
}
