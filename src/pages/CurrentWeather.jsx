import { useState, Suspense, lazy } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { format } from 'date-fns'
import { motion } from 'framer-motion'

import { useWeather } from '../hooks/useWeather'
import { useAirQuality } from '../hooks/useAirQuality'
import { getHourlyForDate, cToF, formatDate } from '../utils/formatters'
import { getWeatherDescription, getWeatherIcon } from '../api/weatherApi'

import WeatherCard from '../components/weather/WeatherCard'
import SunCycle from '../components/weather/SunCycle'
import AirQualityPanel from '../components/weather/AirQualityPanel'
import HourlyChart from '../components/charts/HourlyChart'
import { LoadingSpinner, SkeletonCard, SkeletonChart } from '../components/ui/LoadingSkeleton'
import Globe3D from '../components/3d/Globe3D'

import './CurrentWeather.css'

export default function CurrentWeather({ location }) {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [tempInF, setTempInF] = useState(false)

  const { data, loading, error } = useWeather(location, selectedDate)
  const { data: aqData, loading: aqLoading } = useAirQuality(location, selectedDate)

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

  // ── Derived data ──────────────────────────────────────────
  const daily = data?.daily
  const hourly = data?.hourly
  const current = data?.current

  const currentHour = new Date().getHours()

  const tempMax = daily?.temperature_2m_max?.[0]
  const tempMin = daily?.temperature_2m_min?.[0]
  const tempCurrent = isToday ? current?.temperature_2m : hourly?.temperature_2m?.[12]
  const feelsLike = isToday ? current?.apparent_temperature : null
  const precip = daily?.precipitation_sum?.[0]
  const precipProbMax = daily?.precipitation_probability_max?.[0]
  const uvIndex = daily?.uv_index_max?.[0]
  const windMax = daily?.wind_speed_10m_max?.[0]
  const weatherCode = isToday ? current?.weathercode : hourly?.weathercode?.[12]

  const sunrise = daily?.sunrise?.[0]
  const sunset = daily?.sunset?.[0]
  const currentHumidity = isToday
    ? hourly?.relative_humidity_2m?.[currentHour]
    : hourly?.relative_humidity_2m?.[12]

  // ── Chart data builders ──────────────────────────────────
  const buildHourlyData = (key, convertFn) => {
    if (!hourly) return []
    return getHourlyForDate(hourly.time, hourly[key], selectedDate).map((d) => ({
      time: d.time,
      value: convertFn ? convertFn(d.value) : (d.value ?? 0),
    }))
  }

  const tempChartData = buildHourlyData('temperature_2m', tempInF ? cToF : null)
  const humidityData = buildHourlyData('relative_humidity_2m')
  const precipData = buildHourlyData('precipitation')
  const visibilityData = buildHourlyData('visibility').map((d) => ({
    ...d, value: d.value != null ? +(d.value / 1000).toFixed(2) : 0,
  }))
  const windData = buildHourlyData('wind_speed_10m')

  // AQ hourly
  const buildAQHourly = (key) => {
    if (!aqData?.hourly) return []
    const arr = aqData.hourly[key] || []
    const times = aqData.hourly.time || []
    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    return times.reduce((acc, t, i) => {
      if (t.startsWith(dateStr)) {
        acc.push({ time: t.slice(11, 16), pm10: null, pm2_5: null, value: arr[i] ?? 0 })
      }
      return acc
    }, [])
  }

  const pmCombinedData = (() => {
    if (!aqData?.hourly) return []
    const times = aqData.hourly.time || []
    const pm10arr = aqData.hourly.pm10 || []
    const pm25arr = aqData.hourly.pm2_5 || []
    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    return times.reduce((acc, t, i) => {
      if (t.startsWith(dateStr)) {
        acc.push({ time: t.slice(11, 16), pm10: +(pm10arr[i]?.toFixed(1) ?? 0), 'pm2.5': +(pm25arr[i]?.toFixed(1) ?? 0) })
      }
      return acc
    }, [])
  })()

  // ── Render ────────────────────────────────────────────────
  if (!location) {
    return (
      <div className="cw-detecting">
        <div className="detect-spinner" />
        <p>Detecting your location...</p>
      </div>
    )
  }

  return (
    <div className="cw-page">
      {/* Animated background */}
      <div className="bg-animated" />

      {/* 3D Globe (hero only on large screens) */}
      <div className="globe-container">
        <Globe3D />
      </div>

      {/* Hero section */}
      <div className="cw-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Big weather display */}
          <div className="hero-weather">
            <span className="hero-icon">{getWeatherIcon(weatherCode)}</span>
            <div className="hero-temp">
              <span className="hero-temp-value">
                {tempCurrent != null
                  ? (tempInF ? cToF(tempCurrent) : Math.round(tempCurrent))
                  : '--'}
              </span>
              <span className="hero-temp-unit">{tempInF ? '°F' : '°C'}</span>
            </div>
          </div>

          <div className="hero-info">
            <p className="hero-condition">{getWeatherDescription(weatherCode)}</p>
            <p className="hero-date">{formatDate(selectedDate)}</p>
            {feelsLike != null && (
              <p className="hero-feels">Feels like {tempInF ? cToF(feelsLike) : Math.round(feelsLike)}{tempInF ? '°F' : '°C'}</p>
            )}
          </div>
        </motion.div>

        {/* Date picker */}
        <motion.div
          className="date-picker-wrap"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <label className="dp-label">Select date</label>
          <DatePicker
            selected={selectedDate}
            onChange={setSelectedDate}
            maxDate={new Date()}
            dateFormat="MMM dd, yyyy"
            className="dp-input"
            calendarClassName="dp-calendar"
            wrapperClassName="dp-wrapper"
            popperProps={{ strategy: 'fixed' }}
            popperModifiers={[
              { name: 'preventOverflow', options: { boundary: 'viewport' } },
              { name: 'offset', options: { offset: [0, 8] } },
            ]}
          />
        </motion.div>
      </div>

      {/* Main content */}
      <div className="cw-content">
        {/* Loading state */}
        {loading && (
          <div className="cw-loading">
            <div className="cards-skeleton">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
            <LoadingSpinner />
          </div>
        )}

        {error && (
          <div className="cw-error">
            <span>⚠️</span> Failed to load weather data: {error}
          </div>
        )}

        {data && !loading && (
          <>
            {/* Weather cards grid */}
            <section className="cw-section">
              <h2 className="section-label">Current Conditions</h2>
              <div className="cards-grid">
                <WeatherCard title="Temperature" value={tempCurrent != null ? (tempInF ? cToF(tempCurrent) : Math.round(tempCurrent)) : null} unit={tempInF ? '°F' : '°C'} icon="🌡️" color="#ff6b6b" index={0} subtitle={feelsLike != null ? `Feels like ${tempInF ? cToF(feelsLike) : Math.round(feelsLike)}°` : null} />
                <WeatherCard title="Max Temperature" value={tempMax != null ? (tempInF ? cToF(tempMax) : Math.round(tempMax)) : null} unit={tempInF ? '°F' : '°C'} icon="🔥" color="#ff9800" index={1} />
                <WeatherCard title="Min Temperature" value={tempMin != null ? (tempInF ? cToF(tempMin) : Math.round(tempMin)) : null} unit={tempInF ? '°F' : '°C'} icon="❄️" color="#00d4ff" index={2} />
                <WeatherCard title="Humidity" value={currentHumidity} unit="%" icon="💧" color="#2196f3" index={3} />
                <WeatherCard title="Precipitation" value={precip} unit="mm" icon="🌧️" color="#1e88e5" index={4} />
                <WeatherCard title="UV Index" value={uvIndex != null ? uvIndex.toFixed(1) : null} unit="" icon="☀️" color="#ffd700" index={5}
                  badge={uvIndex != null ? {
                    text: uvIndex <= 2 ? 'Low' : uvIndex <= 5 ? 'Moderate' : uvIndex <= 7 ? 'High' : 'Very High',
                    bg: uvIndex <= 2 ? '#00e67622' : uvIndex <= 5 ? '#ffd70022' : uvIndex <= 7 ? '#ff980022' : '#ff444422',
                    color: uvIndex <= 2 ? '#00e676' : uvIndex <= 5 ? '#ffd700' : uvIndex <= 7 ? '#ff9800' : '#ff4444',
                  } : null}
                />
                <WeatherCard title="Max Wind Speed" value={windMax != null ? Math.round(windMax) : null} unit="km/h" icon="💨" color="#4fc3f7" index={6} />
                <WeatherCard title="Precip. Probability" value={precipProbMax} unit="%" icon="🌂" color="#9c27b0" index={7} />
              </div>
            </section>

            {/* Sun Cycle */}
            <section className="cw-section">
              <h2 className="section-label">Sun Cycle</h2>
              <SunCycle sunrise={sunrise} sunset={sunset} index={0} />
            </section>

            {/* Air Quality */}
            {aqData && (
              <section className="cw-section">
                <h2 className="section-label">Air Quality</h2>
                <AirQualityPanel data={aqData} index={0} />
              </section>
            )}

            {/* Hourly charts */}
            <section className="cw-section">
              <h2 className="section-label">Hourly Forecast</h2>
              <div className="charts-grid">
                <HourlyChart
                  title={`Temperature (${tempInF ? '°F' : '°C'})`}
                  data={tempChartData}
                  dataKey="value"
                  color="#ff6b6b"
                  unit={tempInF ? '°F' : '°C'}
                  type="line"
                  index={0}
                  toggleLabel={tempInF ? '°C' : '°F'}
                  onToggle={() => setTempInF((v) => !v)}
                  toggled={tempInF}
                />
                <HourlyChart title="Relative Humidity" data={humidityData} dataKey="value" color="#2196f3" unit="%" type="line" index={1} />
                <HourlyChart title="Precipitation" data={precipData} dataKey="value" color="#1e88e5" unit="mm" type="bar" index={2} />
                <HourlyChart title="Visibility" data={visibilityData} dataKey="value" color="#00bcd4" unit="km" type="area" index={3} />
                <HourlyChart title="Wind Speed (10m)" data={windData} dataKey="value" color="#4fc3f7" unit="km/h" type="line" index={4} />
                {pmCombinedData.length > 0 && (
                  <HourlyChart
                    title="PM10 & PM2.5"
                    data={pmCombinedData}
                    dataKey="pm10"
                    color="#ff9800"
                    unit="μg/m³"
                    type="line"
                    index={5}
                    extraKey="pm2.5"
                    extraColor="#f44336"
                  />
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
