import { useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { subYears, subDays, format } from 'date-fns'
import { motion } from 'framer-motion'

import { useHistorical } from '../hooks/useHistorical'
import { toIST, degToCompass } from '../utils/formatters'
import HistoricalChart from '../components/charts/HistoricalChart'
import { LoadingSpinner } from '../components/ui/LoadingSkeleton'

import './Historical.css'

export default function Historical({ location }) {
  const [startDate, setStartDate] = useState(subDays(new Date(), 90))
  const [endDate, setEndDate] = useState(subDays(new Date(), 1))

  const maxStart = subYears(new Date(), 2)

  const { weatherData, aqData, loading, error } = useHistorical(location, startDate, endDate)

  // ── Build chart data ─────────────────────────────────────
  const buildData = () => {
    if (!weatherData?.daily) return {}

    const d = weatherData.daily
    const dates = d.time

    const tempData = dates.map((date, i) => ({
      date: date.slice(5), // MM-DD
      max: d.temperature_2m_max?.[i] != null ? +d.temperature_2m_max[i].toFixed(1) : null,
      mean: d.temperature_2m_mean?.[i] != null ? +d.temperature_2m_mean[i].toFixed(1) : null,
      min: d.temperature_2m_min?.[i] != null ? +d.temperature_2m_min[i].toFixed(1) : null,
    }))

    const sunData = dates.map((date, i) => ({
      date: date.slice(5),
      sunrise: d.sunrise?.[i] ? toIST(d.sunrise[i]) : '--',
      sunset: d.sunset?.[i] ? toIST(d.sunset[i]) : '--',
      // Convert HH:mm to decimal hours for charting
      sunriseH: d.sunrise?.[i] ? parseInt(toIST(d.sunrise[i]).split(':')[0]) + parseInt(toIST(d.sunrise[i]).split(':')[1]) / 60 : null,
      sunsetH: d.sunset?.[i] ? parseInt(toIST(d.sunset[i]).split(':')[0]) + parseInt(toIST(d.sunset[i]).split(':')[1]) / 60 : null,
    }))

    const precipData = dates.map((date, i) => ({
      date: date.slice(5),
      precipitation: d.precipitation_sum?.[i] != null ? +d.precipitation_sum[i].toFixed(1) : null,
    }))

    const windData = dates.map((date, i) => ({
      date: date.slice(5),
      maxWindSpeed: d.wind_speed_10m_max?.[i] != null ? +d.wind_speed_10m_max[i].toFixed(1) : null,
      windDir: degToCompass(d.wind_direction_10m_dominant?.[i] || 0),
    }))

    const pmData = dates.map((date, i) => ({
      date: date.slice(5),
      pm10: aqData?.pm10Daily?.[i] ?? null,
      'pm2.5': aqData?.pm25Daily?.[i] ?? null,
    }))

    return { tempData, sunData, precipData, windData, pmData }
  }

  const { tempData, sunData, precipData, windData, pmData } = buildData()

  const handleDateChange = (dates) => {
    const [start, end] = dates
    setStartDate(start)
    setEndDate(end)
  }

  if (!location) {
    return (
      <div className="hist-wait">
        <div className="detect-spinner" />
        <p>Detecting your location...</p>
      </div>
    )
  }

  return (
    <div className="hist-page">
      <div className="bg-animated" />

      {/* Header */}
      <div className="hist-hero">
        <motion.div
          className="hist-title-block"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="hist-title">
            Historical <span className="glow-text">Analysis</span>
          </h1>
          <p className="hist-subtitle">Analyze up to 2 years of weather data for your location</p>
        </motion.div>

        {/* Date range picker */}
        <motion.div
          className="date-range-wrap"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="range-labels">
            <span>From</span>
            <span>To</span>
          </div>
          <DatePicker
            selected={startDate}
            onChange={handleDateChange}
            startDate={startDate}
            endDate={endDate}
            selectsRange
            minDate={maxStart}
            maxDate={subDays(new Date(), 1)}
            dateFormat="MMM dd, yyyy"
            className="dp-input"
            calendarClassName="dp-calendar"
            wrapperClassName="dp-wrapper"
            inline={false}
          />
          <div className="range-summary">
            <span className="range-chip">{format(startDate, 'MMM dd, yyyy')}</span>
            <span className="range-arrow">→</span>
            <span className="range-chip">{endDate ? format(endDate, 'MMM dd, yyyy') : '...'}</span>
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div className="hist-content">
        {!endDate && (
          <div className="hist-prompt glass-card">
            📅 Select an end date to load historical data
          </div>
        )}

        {loading && endDate && <LoadingSpinner />}

        {error && (
          <div className="hist-error">
            <span>⚠️</span> {error}
          </div>
        )}

        {weatherData && !loading && (
          <>
            <section className="hist-section">
              <h2 className="section-label">Temperature Trends (°C)</h2>
              <HistoricalChart
                title="Daily Temperature — Max, Mean, Min"
                data={tempData}
                index={0}
                series={[
                  { key: 'max', name: 'Max °C', color: '#ff6b6b' },
                  { key: 'mean', name: 'Mean °C', color: '#ffd700' },
                  { key: 'min', name: 'Min °C', color: '#00d4ff' },
                ]}
              />
            </section>

            <section className="hist-section">
              <h2 className="section-label">Sun Cycle (IST)</h2>
              <HistoricalChart
                title="Sunrise & Sunset Hours (IST, 24h decimal)"
                data={sunData}
                index={1}
                height={240}
                series={[
                  { key: 'sunriseH', name: 'Sunrise (h)', color: '#ff9800', type: 'area' },
                  { key: 'sunsetH', name: 'Sunset (h)', color: '#7c3aed', type: 'area' },
                ]}
              />
            </section>

            <section className="hist-section">
              <h2 className="section-label">Precipitation</h2>
              <HistoricalChart
                title="Daily Total Precipitation (mm)"
                data={precipData}
                index={2}
                chartType="bar"
                series={[
                  { key: 'precipitation', name: 'Precipitation mm', color: '#2196f3', type: 'bar' },
                ]}
              />
            </section>

            <section className="hist-section">
              <h2 className="section-label">Wind</h2>
              <HistoricalChart
                title="Max Wind Speed (km/h)"
                data={windData}
                index={3}
                series={[
                  { key: 'maxWindSpeed', name: 'Max Wind km/h', color: '#4fc3f7' },
                ]}
              />
            </section>

            {pmData && pmData.length > 0 && (
              <section className="hist-section">
                <h2 className="section-label">Air Quality Trends</h2>
                <HistoricalChart
                  title="PM10 & PM2.5 (μg/m³)"
                  data={pmData}
                  index={4}
                  series={[
                    { key: 'pm10', name: 'PM10 μg/m³', color: '#ff9800' },
                    { key: 'pm2.5', name: 'PM2.5 μg/m³', color: '#f44336' },
                  ]}
                />
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
