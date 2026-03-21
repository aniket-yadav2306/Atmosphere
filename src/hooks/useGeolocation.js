import { useState, useEffect } from 'react'

export function useGeolocation() {
  const [location, setLocation] = useState(null)
  const [locationName, setLocationName] = useState('Fetching location...')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported')
      // Default to New Delhi
      setLocation({ lat: 28.6139, lon: 77.2090 })
      setLocationName('New Delhi, India')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(4))
        const lon = parseFloat(pos.coords.longitude.toFixed(4))
        setLocation({ lat, lon })

        // Reverse geocode using Open-Meteo's geocoding
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          )
          const data = await res.json()
          const city =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.county ||
            'Unknown Location'
          const country = data.address?.country || ''
          setLocationName(`${city}${country ? ', ' + country : ''}`)
        } catch {
          setLocationName(`${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`)
        }
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        // Default to New Delhi on error
        setLocation({ lat: 28.6139, lon: 77.2090 })
        setLocationName('New Delhi, India (Default)')
        setLoading(false)
      },
      { timeout: 10000, enableHighAccuracy: false }
    )
  }, [])

  return { location, locationName, error, loading }
}
