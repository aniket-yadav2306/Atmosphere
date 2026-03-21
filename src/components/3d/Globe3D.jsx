import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import './Globe3D.css'

export default function Globe3D() {
  return (
    <div className="globe-wrap">
      {/* Outer glow rings */}
      <motion.div
        className="globe-ring ring-outer"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="globe-ring ring-mid"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="globe-ring ring-inner"
        animate={{ rotate: 360 }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      />

      {/* Pulsing atmosphere glow */}
      <motion.div
        className="globe-atmo"
        animate={{ scale: [1, 1.06, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Main globe */}
      <motion.div
        className="globe-sphere"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {/* Continent blobs */}
        <div className="continent c1" />
        <div className="continent c2" />
        <div className="continent c3" />
        <div className="continent c4" />
        <div className="continent c5" />

        {/* Grid lines */}
        <div className="grid-line gl-h1" />
        <div className="grid-line gl-h2" />
        <div className="grid-line gl-h3" />
        <div className="grid-line gl-v1" />
        <div className="grid-line gl-v2" />
      </motion.div>

      {/* Shine overlay */}
      <div className="globe-shine" />

      {/* Orbiting dot */}
      <motion.div
        className="orbit-track"
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      >
        <div className="orbit-dot" />
      </motion.div>

      {/* Stars */}
      <div className="stars">
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="star"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${1 + Math.random() * 2}px`,
              height: `${1 + Math.random() * 2}px`,
            }}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  )
}
