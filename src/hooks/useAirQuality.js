import { useState, useEffect } from 'react'
import { fetchAirQuality } from '../api/airQualityApi'
import { format } from 'date-fns'

export function useAirQuality(location, date) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return

    setLoading(true)
    setError(null)

    const dateStr = format(date || new Date(), 'yyyy-MM-dd')

    fetchAirQuality(location.lat, location.lon, dateStr)
      .then((d) => {
        setData(d)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [location, date])

  return { data, loading, error }
}
