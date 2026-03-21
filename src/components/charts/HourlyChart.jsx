import { useState, useRef } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts'
import { motion } from 'framer-motion'
import './HourlyChart.css'

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-time">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: <strong>{entry.value}</strong> {unit}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function HourlyChart({
  title, data, dataKey, color = '#00d4ff', unit = '',
  type = 'line', index = 0, extraKey, extraColor,
  rightUnit, toggleLabel, onToggle, toggled,
}) {
  const scrollRef = useRef()

  const chartWidth = Math.max(data.length * 60, 700)

  const renderChart = () => {
    const props = {
      data,
      margin: { top: 10, right: 20, left: 0, bottom: 0 },
    }

    const xAxis = (
      <XAxis
        dataKey="time"
        tick={{ fill: 'rgba(240,244,255,0.4)', fontSize: 11 }}
        axisLine={false}
        tickLine={false}
        interval={2}
      />
    )
    const yAxis = (
      <YAxis
        tick={{ fill: 'rgba(240,244,255,0.4)', fontSize: 11 }}
        axisLine={false}
        tickLine={false}
        width={40}
        tickFormatter={(v) => `${v}${unit}`}
      />
    )
    const grid = <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" vertical={false} />
    const tooltip = <Tooltip content={<CustomTooltip unit={unit} />} cursor={{ stroke: 'rgba(0,212,255,0.2)', strokeWidth: 1 }} />

    if (type === 'bar') {
      return (
        <BarChart {...props}>
          {grid}{xAxis}{yAxis}{tooltip}
          <Bar dataKey={dataKey} name={title} fill={color} radius={[3, 3, 0, 0]} maxBarSize={20}>
          </Bar>
        </BarChart>
      )
    }

    if (type === 'area') {
      return (
        <AreaChart {...props}>
          <defs>
            <linearGradient id={`ag-${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="10%" stopColor={color} stopOpacity={0.3} />
              <stop offset="90%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {grid}{xAxis}{yAxis}{tooltip}
          <Area type="monotone" dataKey={dataKey} name={title} stroke={color} fill={`url(#ag-${index})`} strokeWidth={2} dot={false} />
        </AreaChart>
      )
    }

    // Line (default) — with optional second line
    return (
      <LineChart {...props}>
        <defs>
          <linearGradient id={`lg-${index}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={extraColor || color} />
          </linearGradient>
        </defs>
        {grid}{xAxis}{yAxis}{tooltip}
        {extraKey && <Legend wrapperStyle={{ color: 'rgba(240,244,255,0.5)', fontSize: '12px' }} />}
        <Line
          type="monotone"
          dataKey={dataKey}
          name={title}
          stroke={color}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, fill: color, stroke: 'white', strokeWidth: 2 }}
        />
        {extraKey && (
          <Line
            type="monotone"
            dataKey={extraKey}
            name={extraKey}
            stroke={extraColor || '#ff8c00'}
            strokeWidth={2.5}
            strokeDasharray="5 3"
            dot={false}
            activeDot={{ r: 5, fill: extraColor, stroke: 'white', strokeWidth: 2 }}
          />
        )}
      </LineChart>
    )
  }

  return (
    <motion.div
      className="hourly-chart glass-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
    >
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
        {toggleLabel && (
          <button className={`toggle-btn ${toggled ? 'active' : ''}`} onClick={onToggle}>
            {toggleLabel}
          </button>
        )}
      </div>

      <div className="chart-scroll" ref={scrollRef}>
        <div style={{ width: chartWidth, height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}
