import { useState, useEffect } from 'react'
import { fetchCurrentAndHourly } from '../api/weatherApi'
import { format } from 'date-fns'

export function useWeather(location, date) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location) return

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const dateStr = format(date || new Date(), 'yyyy-MM-dd')

    fetchCurrentAndHourly(location.lat, location.lon, dateStr)
      .then((d) => {
        setData(d)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') {
          setError(err.message)
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [location, date])

  return { data, loading, error }
}
