import { motion } from 'framer-motion'
import { getAQILabel } from '../../api/airQualityApi'
import './AirQualityPanel.css'

function AQMetric({ label, value, unit, color, index }) {
  return (
    <motion.div
      className="aq-metric"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="aq-metric-label">{label}</div>
      <div className="aq-metric-value" style={{ color }}>
        {value !== null && value !== undefined ? value.toFixed(1) : '--'}
        {' '}<span className="aq-unit">{unit}</span>
      </div>
    </motion.div>
  )
}

export default function AirQualityPanel({ data, index = 0 }) {
  if (!data) return null

  // Get current hour index
  const currentHour = new Date().getHours()
  const h = data.hourly

  const getVal = (arr) => {
    const v = arr?.[currentHour]
    return v ?? arr?.[0] ?? null
  }

  const aqi = getVal(h.european_aqi)
  const pm10 = getVal(h.pm10)
  const pm25 = getVal(h.pm2_5)
  const co = getVal(h.carbon_monoxide)
  const no2 = getVal(h.nitrogen_dioxide)
  const so2 = getVal(h.sulphur_dioxide)

  const aqiInfo = getAQILabel(aqi)

  return (
    <motion.div
      className="aq-panel glass-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
    >
      <div className="aq-header">
        <div className="aq-title">
          <span>🌬️</span> Air Quality
        </div>
        {aqi !== null && (
          <div className="aqi-badge" style={{ background: aqiInfo.color + '22', color: aqiInfo.color, borderColor: aqiInfo.color + '44' }}>
            <span className="aqi-number">{Math.round(aqi)}</span>
            <span className="aqi-label">{aqiInfo.label}</span>
          </div>
        )}
      </div>

      {/* AQI bar */}
      {aqi !== null && (
        <div className="aqi-bar-wrap">
          <div className="aqi-bar-track">
            <motion.div
              className="aqi-bar-fill"
              style={{ background: aqiInfo.color }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((aqi / 150) * 100, 100)}%` }}
              transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <div className="aqi-bar-labels">
            <span>Good</span><span>Moderate</span><span>Very Poor</span>
          </div>
        </div>
      )}

      <div className="aq-metrics-grid">
        <AQMetric label="PM10" value={pm10} unit="μg/m³" color="#ff9800" index={0} />
        <AQMetric label="PM2.5" value={pm25} unit="μg/m³" color="#ff5722" index={1} />
        <AQMetric label="CO" value={co !== null ? co / 1000 : null} unit="mg/m³" color="#9c27b0" index={2} />
        <AQMetric label="CO₂" value={422} unit="ppm" color="#607d8b" index={3} />
        <AQMetric label="NO₂" value={no2} unit="μg/m³" color="#f44336" index={4} />
        <AQMetric label="SO₂" value={so2} unit="μg/m³" color="#ffc107" index={5} />
      </div>

      <div className="aq-co2-note">* CO₂ shown as global atmospheric average (~422 ppm)</div>
    </motion.div>
  )
}
