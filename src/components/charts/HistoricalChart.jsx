import { useRef } from 'react'
import {
  ResponsiveContainer, ComposedChart, Line, Bar, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { motion } from 'framer-motion'
import './HistoricalChart.css'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-time">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: <strong>{entry.value ?? '--'}</strong>
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function HistoricalChart({ title, data, series, index = 0, chartType = 'line', height = 260 }) {
  const scrollRef = useRef()
  const chartWidth = Math.max(data.length * 8, 800)

  const renderSeries = () =>
    series.map((s, i) => {
      if (chartType === 'bar' || s.type === 'bar') {
        return (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color}
            radius={[2, 2, 0, 0]}
            maxBarSize={16}
            opacity={0.8}
          />
        )
      }
      if (s.type === 'area') {
        return (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            fill={s.color}
            fillOpacity={0.12}
            strokeWidth={2}
            dot={false}
          />
        )
      }
      return (
        <Line
          key={s.key}
          type="monotone"
          dataKey={s.key}
          name={s.name}
          stroke={s.color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: s.color, stroke: 'white', strokeWidth: 2 }}
        />
      )
    })


  return (
    <motion.div
      className="hist-chart glass-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
      </div>

      <div className="chart-scroll" ref={scrollRef}>
        <div style={{ width: chartWidth, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: 'rgba(240,244,255,0.35)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval={Math.floor(data.length / 10)}
              />
              <YAxis
                tick={{ fill: 'rgba(240,244,255,0.35)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(0,212,255,0.15)', strokeWidth: 1 }} />
              <Legend wrapperStyle={{ color: 'rgba(240,244,255,0.5)', fontSize: '11px', paddingTop: '8px' }} />
              {renderSeries()}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}
