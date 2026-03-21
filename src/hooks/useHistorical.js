import { useState, useEffect } from 'react'
import { fetchHistoricalWeather, fetchHistoricalAirQuality, aggregateDailyAQ } from '../api/historicalApi'
import { format, differenceInDays } from 'date-fns'

export function useHistorical(location, startDate, endDate) {
  const [weatherData, setWeatherData] = useState(null)
  const [aqData, setAqData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!location || !startDate || !endDate) return

    const start = format(startDate, 'yyyy-MM-dd')
    const end = format(endDate, 'yyyy-MM-dd')
    const days = differenceInDays(endDate, startDate)

    if (days > 730) {
      setError('Date range cannot exceed 2 years')
      return
    }
    if (days < 1) {
      setError('End date must be after start date')
      return
    }

    setLoading(true)
    setError(null)

    Promise.all([
      fetchHistoricalWeather(location.lat, location.lon, start, end),
      fetchHistoricalAirQuality(location.lat, location.lon, start, end),
    ])
      .then(([weather, aq]) => {
        setWeatherData(weather)
        const dates = weather.daily.time
        const aggregated = aggregateDailyAQ(aq.hourly, dates)
        setAqData(aggregated)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [location, startDate, endDate])

  return { weatherData, aqData, loading, error }
}
