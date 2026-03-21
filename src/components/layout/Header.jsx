import { useState, useEffect, useRef, useCallback } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { searchCities } from '../../api/geocodingApi'
import './Header.css'

export default function Header({ locationName, onCitySelect, onResetToGPS, isSearchOverride }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)

  const inputRef = useRef()
  const debounceRef = useRef()
  const dropdownRef = useRef()

  // Debounced search
  const handleInputChange = (e) => {
    const val = e.target.value
    setQuery(val)
    setActiveIdx(-1)

    clearTimeout(debounceRef.current)
    if (val.trim().length < 2) {
      setResults([])
      setShowDropdown(false)
      return
    }

    setSearching(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const cities = await searchCities(val)
        setResults(cities)
        setShowDropdown(true)
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 350)
  }

  // Keyboard navigation in dropdown
  const handleKeyDown = (e) => {
    if (!showDropdown || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      selectCity(results[activeIdx])
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
      inputRef.current?.blur()
    }
  }

  const selectCity = (city) => {
    setQuery('')
    setResults([])
    setShowDropdown(false)
    onCitySelect(city)
    inputRef.current?.blur()
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!dropdownRef.current?.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="header">
      <div className="header-inner">
        {/* Logo */}
        <motion.div
          className="header-logo"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <defs>
                <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00d4ff" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <circle cx="16" cy="16" r="14" stroke="url(#lg)" strokeWidth="2" fill="none" />
              <ellipse cx="16" cy="16" rx="6" ry="14" stroke="url(#lg)" strokeWidth="1.5" fill="none" />
              <line x1="2" y1="16" x2="30" y2="16" stroke="url(#lg)" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="logo-text">Atmosphere</span>
        </motion.div>

        {/* ── Search Bar ── */}
        <motion.div
          className="search-wrap"
          ref={dropdownRef}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className={`search-box ${showDropdown && results.length > 0 ? 'open' : ''}`}>
            {/* Search icon */}
            <span className="search-icon">
              {searching ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeDasharray="40" strokeDashoffset="10" strokeLinecap="round">
                    <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
                  </circle>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="17" y1="17" x2="22" y2="22" />
                </svg>
              )}
            </span>

            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search city..."
              value={query}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => results.length > 0 && setShowDropdown(true)}
              autoComplete="off"
              spellCheck="false"
              id="city-search-input"
            />

            {/* Clear button */}
            {query && (
              <button
                className="search-clear"
                onClick={() => { setQuery(''); setResults([]); setShowDropdown(false); inputRef.current?.focus() }}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Dropdown results */}
          <AnimatePresence>
            {showDropdown && results.length > 0 && (
              <motion.ul
                className="search-dropdown"
                initial={{ opacity: 0, y: -6, scaleY: 0.95 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{ opacity: 0, y: -6, scaleY: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                {results.map((city, i) => (
                  <li
                    key={city.id}
                    className={`search-result ${i === activeIdx ? 'active' : ''}`}
                    onMouseDown={() => selectCity(city)}
                    onMouseEnter={() => setActiveIdx(i)}
                  >
                    <span className="result-pin">📍</span>
                    <div className="result-info">
                      <span className="result-city">{city.name}</span>
                      <span className="result-region">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </span>
                    </div>
                    <span className="result-coords">
                      {city.lat}°, {city.lon}°
                    </span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Location pill with GPS-reset button */}
        <motion.div
          className="location-pill"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <span className={`location-dot ${isSearchOverride ? 'dot-search' : ''}`} />
          <span className="location-name">{locationName || 'Detecting...'}</span>
          {isSearchOverride && (
            <button
              className="gps-reset-btn"
              onClick={onResetToGPS}
              title="Switch back to your GPS location"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/>
              </svg>
              GPS
            </button>
          )}
        </motion.div>

        {/* Nav */}
        <nav className={`header-nav ${menuOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fillRule="nonzero" />
            </svg>
            Current
          </NavLink>
          <NavLink
            to="/historical"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/>
              <path d="M13 7h-2v5.414l3.293 3.293 1.414-1.414L13 11.586z"/>
            </svg>
            Historical
          </NavLink>
        </nav>

        {/* Hamburger */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
