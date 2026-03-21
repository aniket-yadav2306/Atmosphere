import { motion } from 'framer-motion'
import './WeatherCard.css'

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.06, duration: 0.4, ease: 'easeOut' },
  }),
}

export default function WeatherCard({ title, value, unit, icon, color, index = 0, subtitle, badge }) {
  return (
    <motion.div
      className="weather-card glass-card"
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      style={{ '--card-accent': color || 'var(--accent-cyan)' }}
    >
      <div className="card-header">
        <span className="card-icon" style={{ color: color || 'var(--accent-cyan)' }}>
          {icon}
        </span>
        <span className="card-title">{title}</span>
        {badge && <span className="card-badge" style={{ background: badge.bg, color: badge.color }}>{badge.text}</span>}
      </div>

      <div className="card-value">
        <span className="value-number">{value ?? '--'}</span>
        {unit && <span className="value-unit">{unit}</span>}
      </div>

      {subtitle && <div className="card-subtitle">{subtitle}</div>}

      <div className="card-glow" />
    </motion.div>
  )
}
