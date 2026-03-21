import { motion } from 'framer-motion'
import { formatTime } from '../../utils/formatters'
import './SunCycle.css'

export default function SunCycle({ sunrise, sunset, index = 0 }) {
  const sunriseStr = formatTime(sunrise)
  const sunsetStr = formatTime(sunset)

  // Calculate sun position based on current time
  const now = new Date()
  const totalDayMinutes = 24 * 60
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const progress = currentMinutes / totalDayMinutes

  const pathRadius = 80
  const cx = 120
  const cy = 100
  const startAngle = Math.PI
  const endAngle = 2 * Math.PI
  const angle = startAngle + progress * (endAngle - startAngle)
  const sunX = cx + pathRadius * Math.cos(angle)
  const sunY = cy + pathRadius * Math.sin(angle)

  return (
    <motion.div
      className="sun-cycle glass-card"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
    >
      <div className="sun-title">
        <span>☀️</span> Sun Cycle
      </div>

      <div className="sun-arc-wrapper">
        <svg viewBox="0 0 240 120" className="sun-arc-svg">
          {/* Sky gradient */}
          <defs>
            <linearGradient id="skyG" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff6b35" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#00d4ff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.4" />
            </linearGradient>
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd700" stopOpacity="1" />
              <stop offset="60%" stopColor="#ffaa00" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ff6600" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Dashed arc path */}
          <path
            d={`M ${cx - pathRadius} ${cy} A ${pathRadius} ${pathRadius} 0 0 1 ${cx + pathRadius} ${cy}`}
            fill="none"
            stroke="url(#skyG)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Horizon line */}
          <line x1="20" y1={cy} x2="220" y2={cy} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

          {/* Sun glow */}
          <circle cx={sunX} cy={sunY} r="14" fill="url(#sunGlow)" opacity="0.4" />
          {/* Sun */}
          <circle cx={sunX} cy={sunY} r="7" fill="#ffd700" />
          <circle cx={sunX} cy={sunY} r="5" fill="#ffee44" />
        </svg>
      </div>

      <div className="sun-times">
        <div className="sun-time sunrise">
          <span className="sun-icon">🌅</span>
          <div>
            <div className="sun-label">Sunrise</div>
            <div className="sun-value">{sunriseStr}</div>
          </div>
        </div>
        <div className="sun-divider" />
        <div className="sun-time sunset">
          <span className="sun-icon">🌇</span>
          <div>
            <div className="sun-label">Sunset</div>
            <div className="sun-value">{sunsetStr}</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
